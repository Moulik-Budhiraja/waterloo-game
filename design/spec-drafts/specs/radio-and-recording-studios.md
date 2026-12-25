# Radio and recording studios

## Summary

This item builds the campus radio studio, the community station in downtown Kitchener, library recording rooms, small commercial studios and podcast rooms. Each has thick walls, a heavy door, sound panels, microphones on arms, a mixing desk or computer and a red light that means a microphone is open. Radio rooms add record shelves and turntables. Radio and recording rooms have a window into the booth. The player can host a short live show, or play the parts of a song one at a time, mix them and carry the recording away.

## References

All pages were read on 24 December 2026. For entries marked (S), only a search summary was read. No footage was played or timed, because the computer used to write this cannot play video. Every hand and control timing below is therefore chosen.

### Local places

- [Radio Waterloo, contact page](https://radiowaterloo.ca/contact-us/), undated. Unit 114B, 283 Duke Street West, Kitchener, in the old Boehmer Box building. The studio is not always staffed.
- [Radio Waterloo, technical blog](https://radiowaterloo.ca/category/techblog/), ventilation request believed to be from July 2021. Take the reception and control room, both about 15 × 15 ft with no outside walls. The unit is given as about 400 square feet, so the figures are approximate.
- [Awesome Foundation, CKMS studio update](https://www.awesomefoundation.org/en/projects/88523-ckms-fm-community-radio-studio-update), February 2019. Take the unfinished floor and bare concrete walls, with panels hung on them.
- [CKMS-FM, Wikipedia](https://en.wikipedia.org/wiki/CKMS-FM), edited 25 November 2026. The station was on the University of Waterloo campus only from 1977 to 2009.
- [Radio Laurier, WLUSP](https://wlusp.com/publications/radio-laurier/), undated. Laurier's student station broadcasts online. Its publisher's mailing address is 75 University Avenue West. The page does not say where the studio is.
- [University of Waterloo media production services](https://uwaterloo.atlassian.net/wiki/spaces/ISTSERV/pages/42582442115/Media+Production+Services), undated: a studio with a sound booth. The [library space plan](https://uwaterloo.ca/lib/libraries-strategic-space-plan) names a Media Production Studio in Dana Porter Library. Neither gives a room number.
- [Heffner Studio recording rooms, Kitchener Public Library](https://www.kpl.org/technology/heffner-studio/recording-studios), undated. The Central Library has four rooms, for five, four, two and one person. The Southwest library has one for four people. It lists microphones, monitors, digital pianos, guitars and computers. Bookings run up to three hours in a day and two sessions in a week. Amplifiers are not allowed.
- [Studio A](http://studio-a-recording.com/home/), undated. Take the three-room plan of this Kitchener studio at 31 McBrine Drive: live room, isolation booth and control room.
- [Midtown Radio artist resources](https://www.midtownradio.ca/artist-resources), undated. It lists small studios across both cities. Whether each is still open was not checked.
- [Studios for rent in Kitchener, Peerspace](https://www.peerspace.com/ca/venues/ca/kitchener--on/recording-studio), (S). Take the average price near $85 an hour.

### Rooms and equipment

- [Building a control room window, muzines](https://www.muzines.co.uk/articles/building-a-control-room-window/2884), May 1984. Take 10 and 12 mm glass, a gap near 200 mm, a soft air-tight seal and a studio-side pane tilted slightly down to remove reflections. One pane gives about 25 dB and two give 40 dB.
- [BBC Engineering 81](https://www.worldradiohistory.com/UK/BBC/BBC-Technical/BBC-Engineering/bbc-engineering-81-OCR.pdf), January 1970 (S). Take a control room reverberation time of 0.4 s at low frequencies and 0.3 s at high ones, and windows about 3 ft high and 5 ft wide.
- [Shure SM7B sheet](https://content-files.shure.com/publications/specSheet/en/sm7b-spec-sheet.pdf) (S). Take the scale, 189.7 × 148 × 96 mm and 765.4 g, not the design.
- [Rode PSA1+ arm](https://www.bhphotovideo.com/c/product/1605031-REG/rode_psa_1_psa1_pro_studio_arm.html) (S). Take the reach, 940 mm sideways and 860 mm up.
- [D&R Airmate brochure](https://eurobroadcast.org/wp-content/uploads/2020/09/BROCHURE-AIRMATE-12-FADERS.pdf), 2020 (S). Take the 12-channel desk's size, 722 mm wide, 356 mm deep and 105 mm high.
- [Technics SL-1200MK7](https://www.technics.com/au/products/dj-equipment/sl-1200mk7.specs.html) (S). Take the size, 453 × 169 × 353 mm with a 332 mm platter, and the 0.7 s start to 33⅓ rpm.
- [On-air warning light](https://www.radiowebshop.com/contents/en-uk/p55493.html) (S). Take the size of one model, 265 × 135 × 45 mm.
- [Tally light, Wikipedia](https://en.wikipedia.org/wiki/Tally_light) (S). Take the desk link: opening a microphone lights the lamp and mutes the loudspeakers.

### This repository

The [direction](../direction.md) and [service shop interiors](service-shop-interiors.md) were read. The [audio system](audio-system.md) is built. The [layout generator](interior-layout-generator.md), [furniture contract](furniture-asset-contract.md), [radio system](radio-broadcast-system.md) and [interior runtime](enterable-interior-runtime.md) have specs but no code.

## Player experience

The player sees a red ON AIR light above a thick door. Through the window beside it, a host leans into a microphone. Almost nothing is heard through the glass, but a small loudspeaker in reception plays the show. When the light goes out, the player pulls the heavy door. At once, footsteps go dull and the corridor disappears. In a bad version, the glass blocks no sound.

**Hosting.** The player writes their name beside a free time on the reception clipboard, sits at the desk, puts on headphones and loads both turntables. The desk clock counts down. The player raises a fader, plays the first record, picks a talk card, opens the microphone and speaks. The loudspeakers fall silent and the red light comes on. At the end, a printed log lists what was played and said. If the desk falls silent, the station's own programme fades in until the player does something.

**Recording.** The player chooses one of three song sheets and takes a guitar from the wall. The click counts four beats and the player strums with left click. A late strum is heard as late. After bass, drums and keys, the player balances the four parts at the desk, prints the mix and leaves with a memory stick, which can be played on their own radio show.

The game never records the player's real voice or room.

## Behaviour and numbers

Lengths are in metres unless marked. In every room, `u` runs east from the west inside face, `v` runs north from the south inside face, and height is above the finished floor. The game clock runs at real speed.

### Keep, replace and delete

- Keep the audio system and add rooms to it. Do not write a second sound path.
- Keep `Stage.piano` in `src/sound.ts`, the note voice shared by `Stage.picnic` and the playable café piano in `src/health-cafe.ts`. Neither times nor records notes, and the studio instruments do not change them.
- No existing room is a studio, so nothing is replaced or deleted.

### Room recipes

The radio sizes come from Radio Waterloo. The others are chosen to hold the library's published numbers of people, with 0.90 m clear routes.

| Recipe | Inside rooms, width × depth | People | Needed equipment | Smallest allowed |
|---|---|---:|---|---|
|`radio`|Reception 4.57 × 4.57, control 4.57 × 4.57|4 in control|Window, desk, 3 microphones, 2 turntables, record shelves, 2 lights|Control 3.60 × 3.60, reception 1.80 × 1.80|
|`suite`|Control 4.20 × 4.80, live 6.00 × 4.80 with a booth in one corner|6|2 windows, desk, 4 microphones, 4 instruments, 2 lights|Control 3.00 × 3.60, live 3.60 × 3.60, booth 1.40 × 1.40 inside|
|`podcast-four`|4.20 × 3.60|4|Round table, 4 microphones, computer, 1 light|3.40 × 3.20|
|`duo`|3.20 × 2.80|2|Desk, 2 microphones, computer, piano, 1 light|2.80 × 2.40|
|`solo`|2.40 × 2.00|1|Desk, 1 microphone, computer, 1 light|1.80 × 1.60|

Rooms are 2.70 m high, or 2.40 m for `solo` (chosen). At the smallest size, the needed equipment must fit. Below it, report `studio-unmet` with the first missing piece and place nothing. If a site has only one room for a radio station, use `podcast-four` with two turntables and report `no-booth-window`. Never cut a window into an outside wall to satisfy the recipe.

### Radio plan

Reception is `u` 0–4.57. The studio wall is `u` 4.57–4.87. Control is `u` 4.87–9.44. Both rooms are `v` 0–4.57.

| Piece | Position | Size, width × depth × height |
|---|---|---|
|Corridor door, south wall of reception|Centre `u` 1.00|0.90 clear, 2.05 high|
|Studio door, in the shared wall|Centre `v` 0.75, opens into reception|0.90 clear, 2.05 high|
|Booth window, in the shared wall|Centre `v` 2.90|1.52 wide, 0.91 high, sill 0.95|
|Host desk|`u` 6.15–6.95, `v` 2.00–3.80|1.80 × 0.80 × 0.74|
|Host chair|Centre (7.45, 2.90), facing west|Seat 0.46 high|
|Two guest chairs|Centres (5.60, 2.35) and (5.60, 3.45), facing east|Seat 0.46 high|
|Turntable bench|`u` 6.60–8.20, `v` 4.07–4.57|1.60 × 0.50 × 0.80|
|Record shelves, east wall|`u` 9.09–9.44, `v` 0.90–3.90|3.00 × 0.35 × 1.90|
|Reception bench|`u` 0.10–0.65, `v` 2.20–4.00|1.80 × 0.55 × 0.45|
|Clipboard and reception loudspeaker|(0.05, 1.70) at 1.45 and (2.20, 4.50) at 2.10|0.23 × 0.32 and 0.18 × 0.16 × 0.27|

The host's seated eye is 1.20 m high (chosen). The guest chairs are 1.10 m apart, so shoulders 0.50 m wide leave a 0.60 m gap through which the host sees the window. The walking route from the door runs along `v` 0.30–1.20 and then north between the desk and shelves. The chair back reaches `u` 7.80, so that aisle is 9.09 − 7.80 = 1.29 m wide.

### Recording suite plan

Control is `u` 0–4.20. The studio wall is `u` 4.20–4.50. The live room is `u` 4.50–10.50. All are `v` 0–4.80. The booth takes `u` 8.30–10.50, `v` 2.80–4.80, including 0.20 m walls on its west and south sides, so it is 2.00 × 1.80 inside.

- The outer door is in the south wall of control at `u` 3.30. The studio door is in the shared wall at `v` 0.75 and opens into control. The booth door is in its south wall at `u` 9.40 and opens into the live room.
- The desk is `u` 3.00–3.80, `v` 2.00–3.80. The chair is at (2.60, 2.90) and faces east.
- The main window is centred at `v` 2.76. The booth window is 0.60 m wide, centred at `v` 3.65 in the booth's west wall. Both have the radio window's height and sill.
- A line from the chair to a singer at (9.30, 3.80) crosses the shared wall's centre at `v` 2.90 + 0.90 × 1.75 ÷ 6.70 = 3.14 and the booth's west face at `v` 3.67. Both are inside their windows.
- Drums stand at (6.40, 2.10) on a 1.80 × 1.60 rug, so they cover `v` 1.30–2.90. The sight line is at `v` 3.29–3.53 above that part of the room, so the drums stay 0.39 m clear of it. The digital piano is against the south wall at `u` 7.20, with two guitars and a bass hung at `u` 5.50–6.40. The walking route from the studio door goes north through `u` 4.50–5.50, east through `v` 2.90–4.80 and south through `u` 7.30–8.30 to the booth door. There are no amplifiers.

In `podcast-four`, `duo` and `solo`, the door is in the south wall, centred at `u` 0.60, and opens outward (chosen). `read()` reports every other piece's position.

### Walls, door and window

- A studio wall is 0.30 m thick, seen only at its openings. The game treats it as one solid. Walls on other sides keep their host thickness.
- The studio door has a 0.94 × 2.10 × 0.06 m leaf, mass 55 kg, a closer, a drop seal and no glass (all chosen). It opens 95° in 1.10 s and closes in 2.40 s. The seal touches in the last 0.10 s. A person in the doorway stops the leaf 20 mm away and it stays open.
- The window has two panes, 10 mm in reception and 12 mm in the control room, 200 mm apart at mid height. The control-room pane leans 6° so that its face points down. Across 0.91 m, that moves it 96 mm, so the gap runs from 152 to 248 mm. The deepest section is 10 + 248 + 12 = 270 mm, inside the 300 mm wall.
- Each wall panel is 600 × 1,200 × 50 mm, fabric over a wood frame, with its lower edge at 0.90 m. The radio control room has 12. A `solo` room has 6, `duo` 8, `podcast-four` 10 and the live room 16 (chosen).

Sabine's formula with chosen absorption values supports the panel count. The control room holds 56.4 m³. Ceiling 12.5, carpet 5.2, panels 12 × 0.72 × 0.90 = 7.8 and bare wall 2.0 make 27.5 m². Then 0.161 × 56.4 ÷ 27.5 = 0.33 s, inside the BBC's range.

### How the rooms sound

Register one audio profile for each room, with priority 20 so that it wins over the building's own. The wet share is chosen by ear in the running game within ±0.03.

| Room | First delay | Decay | Wet |
|---|---:|---:|---:|
|Both controls, podcast, duo|4 ms|330 ms|0.10|
|Live room|8 ms|500 ms|0.16|
|Booth and solo|2 ms|150 ms|0.05|
|Reception|Keep the host building's profile|||

The audio system counts only the strongest barrier on a path. A full wall leaves a gain of ¼, or −12.04 dB, and cuts above 1,000 Hz. A pair of thick panes would count only as ordinary glass. Therefore:

1. Register the studio wall as separate surfaces around the door and window, because a surface behind an open door would still count in full. Register the window and door leaf with material `wall`, which affects only sound. Give the door's surface its live `open` value. A physics wall on the path also counts in full unless a surface of material `opening` covers the crossing point. So when the door opens or a pane pair breaks, remove that collider or register an `opening` there.
2. For sources owned by this item, also apply an isolation gain when the listener and source are in different studio rooms. The target is 40 dB, so the extra loss is 40 − 12.04 = 27.96 dB, a gain of 0.0400.
3. Multiply the 27.96 dB by `1 − g`, where `g` is the larger of the door's open value and 1 if a window pane pair or wall cell is broken through. A half-open door removes 13.98 dB of it. At `g` = 1, only the normal barrier rule remains.
4. Move this gain over 120 ms, matching the audio system's profile change. One `setGain` call ramps in 20 ms, so send a new value each frame. Do the same for every longer fade in this spec.

Sources owned by other items, such as traffic, get only the normal 12 dB, and the capture notes must say so. Do not patch the audio system to change that.

A normal voice in the control room is a point source with `r` 1 and `R` 12. The reception loudspeaker plays the outgoing programme with `r` 0.6 and `R` 8. The game's ear is always 1.60 m above the player's feet, even when the player sits.

### Lights

One light is above the studio door on the side people enter from, with its lower edge at 2.15 m. A second is on the wall the host faces, above the window. Each is 265 × 135 × 45 mm with a dark lens. The letters are 60 mm high.

- **Off** when every microphone channel is closed.
- **On** when at least one microphone channel's button is on and its fader is above zero, or while a song take is counting in or recording. Radio rooms say ON AIR. Other rooms say RECORDING.
- The change is complete within 50 ms and does not blink. The letters stay readable when dark.
- The desk has a separate small green lamp marked LINE. It is lit only while a broadcast claim is really carrying the show.

Register each light as a night-light rectangle 0.245 × 0.115 m, `gate: 'owner'`, `linearRGB: [1, 0.04, 0.02]`, `candela: 12` and `rangeM: 4` (chosen to redden the door frame without lighting the room). A rectangle also needs `axis`, `up` and at least one `evidence` entry. Turn it off with `enabled: false`, also in a power cut.

### Microphones and arms

The broadcast microphone is an original cylinder with a foam front, 190 × 62 mm and 0.75 kg. The studio microphone is a side-facing 190 × 50 mm body with a round 150 mm screen 80 mm in front. The arm has two 0.47 m tubes, so its reach is 0.94 m. It turns 360° at the clamp unless blocked. A song microphone stands on a boom stand 0.95 to 1.60 m high.

Hold E on a microphone's arm to move it. The arm follows the aim point at up to 0.80 m/s, stays inside its reach and stops 15 mm from a head, wall or screen. Release E and it stays. A passing body pushes the arm aside and is not stopped. E on the microphone itself is for talk cards.

The microphone level depends on the distance `d` from mouth to screen, clamped to 0.05–1.00 m: `level = −20 × log10(d ÷ 0.10)` dB. That gives +6.0 dB at 0.05, 0 at 0.10, −6.0 at 0.20 and −20 at 1.00 m. A wall or closed door between mouth and microphone gives no signal.

### Mixing desk

The desk body is 722 × 356 × 105 mm, with 12 channels. Channel 1 is the host, 2 and 3 the guests, 4 the telephone, 5 and 6 the turntables and 7 the computer. Channels 8 to 12 are fitted but dark. In a suite, 1 to 4 are the four song parts and 5 to 12 are dark.

- Each fader travels 100 mm. At the bottom it is off. For position `p` above 0 up to 0.75, the level is `−60 + 80p` dB. From 0.75 to 1 it is `40 × (p − 0.75)` dB, so the top is +10 dB.
- Hold E on a fader and move the mouse. One millimetre is 4 pixels at a view height of 900, scaled by view height. While E is held, W and S also move it at 100 mm/s and do not move the player. On touch, drag the fader.
- Press E on a button for one press. The finger reaches it at 0.30 s, it changes on contact and the hand returns by 0.45 s. If the view turns away or the player stands before contact, nothing changes. The resolver does not watch for this, so check the aim each frame until contact.
- **Seated controls.** While the player sits, `life` offers “stand” at priority 240 as a continuation, which beats every ordinary offer. Offer every seated control with `continuation: true`, `directOnly: true`, priority 250, intent `use` and its own `space`. E anywhere else still stands.
- **Drag.** Today, mouse or touch movement always turns the camera. Milestone 3 adds an optional hook, `Controls.drag?: (x, y) => boolean`, called before both `cam.rotate` calls in `src/input.ts`. When it returns true, the camera stays still. During a hold, begin the `use` activity with `movement: 'owner-controlled'`, so W and S do not walk. The resolver stops calling `hold` after commit, so move the fader in this item's `update` and finish in the offer's `release`.
- When any microphone opens, loudspeakers in that room fade to silence in 50 ms. They return over 200 ms after the last one closes. Headphones are not affected.
- The two level columns have 20 lights each, from −40 to −2 dB in steps of 2 dB. They show the real mixed signal with a 300 ms fall.
- The output has a limiter at −2 dB. It cannot be turned off.

### Turntables and records

The turntable body is 453 × 353 × 169 mm with a 332 mm platter. At 33⅓ rpm it turns 200° each second. It speeds up evenly in 0.7 s, covering ½ × 200 × 0.7 = 70°, and stops in 0.7 s. Pitch follows speed, so an early fader lets the start swoop be heard.

The record shelves have 8 columns and 5 rows, so 40 compartments. A sleeve is 315 mm square and 4 mm thick, so 80 fill 320 mm of a 355 mm compartment (chosen). A full wall shows 40 × 80 = 3,200 spines. Only the handled record is a separate object.

| Time from pressing E on a sleeve | Event |
|---:|---|
|0.00 s|The record is reserved|
|0.35 s|Fingers touch the sleeve, and it becomes the held item|
|0.80 s|The sleeve is at the chest with its title readable|

Left click with a held record aimed at an empty platter places it in 1.20 s. The empty sleeve then leans on the bench. Press E on the deck to start or stop it. Press E on the arm to lift or lower it. Lowering takes 0.60 s, and a crackle marks contact. Today a left click with a record would punch, because `controls.reconcile` in `src/main.ts` reads held items from `city.propHands`, which reports only the phone and food orders. Milestone 3 adds this item's held unit to that chain, with kind `prop` and the inventory unit key as its ID. A deck holds one record, and nobody else can take a record in use. A record put back returns to its own compartment.

Before `original-music-pipeline` exists, records hold the three house songs below in finished four-pass versions of 160 s each. Milestone 3 therefore delivers the three sheets and the code that renders their fixed notes. Other sleeves can be pulled out and read, but their backs say “not cleared for air” and they do not play.

### Hosting a show

Free times appear on the reception clipboard every quarter hour from 10:00 to 21:45, for the next two hours. Shows last 5, 15 or 30 minutes and must end by 22:00. Hosting is free. One person can hold one show at a time. These limits are chosen to leave the job item its longer shifts. A slot already taken is not offered.

**Show time.** Use the radio spec's broadcast time for slots, countdowns, silence and the show's end. It is `now().instant` from the game clock, which stands still under a fixed time in settings, during a bus shift, on a `?qa` page and in a capture case. When it has not changed for 1 s while updates continue, add the time elapsed since it stopped. Do not use `AudioContext.currentTime`, which `src/sound.ts` suspends 165 ms after the sound is turned off, the map opens, the page is hidden or the window loses focus.

1. At 60 s before the start, the desk clock shows the countdown. At 10 s, submit the claim. If it fails, retry once before 2 s remain, the least the radio system accepts.
2. At zero, the station takes the desk's output. It runs 2.0 s behind the desk (chosen), so every fader and record event is known before a radio needs it. If the claim was accepted, the green LINE lamp comes on at zero.
3. Eight talk cards stand in a rack: welcome, weather, tonight's weather warning if one is in force, campus notice, local event, thanks to a listener, next record and goodbye. Each has three lines, 4 to 12 s long. Facts come from `weather-system`, `events-calendar` and the record labels. A card with no fact is left out. That includes the warning card today, because the weather system publishes no warnings.
4. Take a card with E. With the host microphone in reach, press E on it to say the next line. The mouth starts 0.40 s after the press. A second press stops at the end of the current phrase, no more than 2.5 s later. Standing up does the same. With the channel closed, speech is heard only in the room.
5. Guests who are residents answer when the host uses a card addressed to them. If no recorded voice exists for a line, show its caption and send room tone. Do not use a robot voice.
6. The show ends at the booked second with a 1 s fade. A small printer makes a log sheet, an ordinary item 80 mm wide with times, records and cards.

**Silence.** Silence means the output is below −50 dB for a full 0.50 s. After 10 s, the desk's SILENCE lamp lights and the station's own log fades in over 1 s. Any sound above −50 dB for 0.20 s fades the player back in within 1 s. After 60 s of continuous silence, the show is released for good and the log prints the time.

The report holds counted facts: seconds aired, silent, spoken and talked over a singing passage, plus records and cards. It gives no score. Residents whose car or room radio was on that station for at least 20 s can mention one record or topic later. No resident has a radio today, and gossip carries only the station shove story. Once the radio item can name its listeners, commit one observation for each listener to the resident model: `id` and `subject` the listener, `actor` the host, `source` this feature, `channel: 'hearing'`, `event: 'radio-show'`, `place` the studio, `outcome` the topic and `objects` the record. Use this feature as producer, the next serial and one retry on `stale`. `talk` in `src/connections.ts` then needs one line that reads it. `job-campus-radio-dj` decides pay from the report.

A player can talk only to somebody in `crowd.selected`, which has numeric IDs and includes patrons of live rooms. So hosts and guests in a placed studio must be patrons of its room, and nobody in the test hall can be talked to. `talk` also refuses a seated player, so guests answer a seated host through the cards.

### Recording a song

| Song sheet | Beats a minute | Bars of 4 beats | Length | Four chords, one a bar, repeated |
|---|---:|---:|---:|---|
|“Slow Bus Home”|96|16|40 s|G, E minor, C, D|
|“Creek Under Ice”|72|12|40 s|D minor, A minor, B flat, C|
|“Last Light on Duke”|120|20|40 s|A, E, F sharp minor, D|

Each bar has four guitar strums, four drum strokes (bass, snare, bass, snare), two bass notes and one keyboard chord. That is 11 notes a bar, or 176, 132 and 220 in the three songs. The game chooses the pitch from the sheet, and the player supplies the time.

1. Book the room. Library, university and Laurier rooms are free, for 30 to 180 minutes in steps of 30. A commercial room is booked for 30 minutes at a time and costs 4,250 cents, tax included, from $85 an hour.
2. Take an instrument, or sit at the drums or piano. Pick a sheet from the music stand.
3. Press E on the red transport button at the stand. The light comes on, and four count beats follow: 2.50, 3.33 or 2.00 s. The click is heard only in headphones and does not appear in the recording.
4. Left click, or the touch button, plays each note as the held instrument's action. At the drums or piano the hands are empty, so offer a primary action for the item `fists` with intent `use` and no `space`. The normal punch offer is already absent while the player sits. A small pencil mark on the sheet moves to the next beat. There is no floating note lane.
5. Judge a note by its difference from the beat, `e`. Keep it when `|e|` is 135 ms or less. At 45 ms or less it is tight, at 90 ms or less loose, and from there to 135 ms wide. After judging, round a kept difference to the nearest 2 ms, as saved, so a reload does not change playback. Beyond 135 ms the strike sounds in the room but matches no note. If two presses match one note, keep the nearer one, or the first on a tie. These limits are chosen. Half a beat is at least 250 ms, so neighbouring windows cannot overlap.
6. Play back every kept note at its saved difference, not moved onto the beat. A missed note is silent.
7. E on the transport stops the take. A stopped take keeps the notes already played. Each part keeps its latest three takes, and the player chooses one at the desk.
8. At the desk, channels 1 to 4 are drums, bass, guitar and keys. Set the levels and press PRINT. Printing plays the song once, for 40 s plus a 2 s tail. Then a memory stick rises from the computer. At least one note is needed.

Use the audio clock for beats and the input event's own time for presses. The resolver's `View.time` is only the frame's time, so add a capture-phase listener that keeps the last press's `timeStamp`. The offer's `begin` runs inside the same browser event, so the press time is `currentTime − (performance.now() − timeStamp) ÷ 1000`. With the sound turned off, the audio clock stands still, so use `performance.now()` for the beats, with no output delay. Otherwise subtract the browser's reported output delay, limited to 0–250 ms. If it reports none, use 0 and offer eight test beats that set a personal correction, limited to ±200 ms.

Instrument sounds are made in code. Guitar and bass use a plucked-string loop, drums use shaped noise and falling tones, and keys use four sine partials. Seeds come from the song, part and note number, so the same take always sounds the same. The sheet says “instrumental” unless the original music work supplies the player's singing voice.

When `hobby-music` is built, it owns the instrument input and its timing rules, and returns note events for a sheet and part. The recorder, takes, mix and memory stick stay here.

### Who else uses the rooms

- Each active radio room holds 1 to 4 people, led by a volunteer or student host, 09:00–22:00. At other hours reception is lit and empty, the control room is dark and programming is automatic. These hours are chosen.
- Residents who like music or talk book the free rooms through the routine planner. Target half of the open half-hours on weekdays and three quarters at weekends (chosen). The player's booking is honoured first.
- Library rooms follow the library page: Monday to Thursday 11:00–20:45, Friday and Saturday 11:00–16:45 and Sunday 13:00–16:30. The player may use them for three hours a day and two sessions a week. A booked room is held for 30 minutes.
- A resident who meets a lit door waits outside and leaves after 5 minutes. In an emergency they enter anyway.

## States and edge cases

- **Door opened during a show.** Nothing locks the door. The corridor becomes audible and the host turns toward it. The show continues.
- **Player leaves.** Records keep playing and only the silence rules can end the show.
- **Late arrival.** The slot stays the player's for 60 s after its start, while the station's own programme plays. Then it is free again.
- **Claim refused.** If another show, an alert or a missing station refuses the claim, the LINE lamp stays dark and the desk shows REHEARSAL. The player can do everything and still get the log, headed REHEARSAL.
- **Alert during a show.** The radio system replaces the show. The LINE lamp blinks once a second. The show returns if time remains.
- **Two people, one control.** The first contact wins. The second hand stops 100 mm away.
- **Pause and hidden page.** Opening the map or hiding the page stops this item's `update`. On return, read broadcast time, skip the desk events that fell in the gap and do not count the gap as silence. If the show's end has passed, close it as an early finish. Losing window focus stops only the sound: the show runs on, as the radio spec requires. A take stops in all three cases. On return, count in one bar and restart from the interrupted bar. Turning the sound off stops neither.
- **Power cut.** Lights, desk, computer and decks lose power. Platters coast to a stop in 4 s. A claim is released after 10 s of silence instead of 60 s. An unfinished print is lost, but its takes remain and can be printed again.
- **Damage.** Each window pane, door, panel, microphone, arm, deck and desk is a separate part. A broken microphone gives no signal, and its channel lamp blinks. A broken desk ends the show. One broken pane leaves 25 dB of isolation, from the window reference, so the extra loss is 12.96 dB. With both broken, sight, sound, small objects and a climbing body can pass. Foam and fabric tear and do not stop a hit. The damage model has no profile for them, so register both as `upholstery`, with panes as `laminated`, the door as `wood` and equipment as `metal` or `plastic`.
- **No free seat, or instrument taken.** The offer is absent.
- **Payment fails.** The room is not booked. If the room becomes unusable before the first take or during the first 5 minutes, refund the full amount once. After that, refund whole unused minutes: `round(4,250 × unused ÷ 30)` cents. The studio merchant is the actor of a refund, and it names the sale receipt's `sequence` as `original`.
- **Theft.** Records, microphones and instruments belong to the site. Carrying one out is an inventory change of kind `take`, sent by this item as the units' provider, and its event names the victim. The person who booked the room may borrow that room's units, by unit key, inside it. Log sheets and memory sticks belong to the player.
- **Reload.** Save bookings, takes, songs and reports through this feature's `save`. Inventory saves record places and the damage model saves part damage, once this item registers the same unit and part keys again at startup. An interrupted live show becomes a finished report ending at the last saved second. A take in progress is discarded.
- **Late or missing files.** The door stays closed, with its normal number plate, until the shell, desk and controls are all ready. If a sleeve or panel image fails, use its plain material and allow retry. If audio cannot start, the controls move, the meter stays dark and the normal sound button is offered.
- **Full storage.** Keep at most 32 finished songs. The 33rd print is refused before it starts, and the computer asks the player to delete one.
- **Hearing and motion access.** Captions show talk lines, the count and the crackle. The pencil mark gives the beat without sound. A setting widens the tight, loose and keep limits by 1.5 times, to 68, 135 and 203 ms.

## Interfaces

Put code in `src/things/radio-and-recording-studios/`, Blender scripts, site records and checks in `tools/things/radio-and-recording-studios/`, and models in `public/assets/things/radio-and-recording-studios/`. The feature ID is `radio-and-recording-studios`.

List only built items in `requires`: audio-system, interaction-arbitration, player-activity-state, economy, inventory-and-ownership, held-props-and-grips, game-clock, damage-model, night-light-rendering, material-library, save-state, localized-text-system, subtitles-and-captions, character-animation, physics-and-ragdoll, resident-model, weather-system and events-calendar. `ctx.get` works only for these IDs. One missing ID, or an error thrown by `setup`, stops every feature and the map, so `setup` must catch its own errors, mark that studio unavailable and return normally. An error thrown by `update` removes this feature and its dependants for the session, so each studio's update needs its own `try`.

### Service offered to others

```ts
type StudioRecipe='radio'|'suite'|'podcast-four'|'duo'|'solo'
type Part='drums'|'bass'|'guitar'|'keys'
type Note=Readonly<{index:number,offsetMs:number,force:number}>
type Refusal='closed'|'reserved'|'insufficient'|'stale'|'broken'|'blocked'|'unavailable'|'full'|'limit'|'unknown'
type Result<T>=Readonly<{ok:true,value:T}|{ok:false,reason:Refusal}>
type Booking=Readonly<{id:string,studio:string,person:string,start:number,end:number}>
type ShowReport=Readonly<{booking:string,carried:boolean,airedS:number,silentS:number,
 spokenS:number,clashS:number,tracks:readonly string[],cards:readonly string[]}>
interface Studios{
 list(kind?:StudioRecipe):readonly StudioView[]
 read(id:string):StudioView|undefined
 slots(id:string,from:number,to:number):readonly {start:number,end:number}[]
 book(serial:string,id:string,person:string,start:number,minutes:number):Result<Booking>
 cancel(serial:string,booking:string):Result<Booking>
 control(serial:string,id:string,part:string,value:number|boolean,actor:string):Result<StudioView>
 station(id:string,role:'host'|'guest'|'engineer'|'player',index?:number):Workstation|undefined
 report(booking:string):ShowReport|undefined
 submitTake(serial:string,booking:string,song:string,part:Part,notes:readonly Note[]):Result<string>
 song(id:string):SongRecord|undefined
 instrument(song:string):Instrument|undefined
 subscribe(owner:string,fn:(change:StudioChange)=>void):()=>void
 audit(city:'Waterloo'|'Kitchener'):StudioAudit
}
```

- Times are UTC milliseconds. Returned values are frozen. Repeating a `serial` returns the first result and changes nothing. An unknown studio, part, song or length is refused as `unknown`, never ignored. A library booking over its limits is refused as `limit`.
- `Workstation` gives the seat, headphones, microphone and control points, plus who holds them. `StudioView` includes the light, LINE lamp, faders, decks and damage.
- `instrument` returns the audio system's `Instrument` function, so a radio, phone or venue can play a saved song.
- Changes are `booked`, `live`, `light`, `control`, `card`, `track`, `silence`, `take`, `printed`, `ended` and `damaged`. Queue them and call each listener in its own `try` at the end of `update`, so a slow listener cannot delay a commit.
- Book in economy as a service. Call `registerPrices('studio:' + id, rows)` once. Each row's `seller` must equal that name, with `tax: 'included'`, `rate: 13` and an HTTPS source, so use the rental page above. The till's owner must equal the basket's merchant. The player pays from the purse returned by `account('player', 'cash', 'purse')`. A `Sale` holds only `quote`, `contact: true` and an optional delivery, and economy refuses `objects` without a delivery. So put the booking ID in the command's `reason`, and use this item's own producer with the next serial. On `stale`, reread the revisions and retry once.

A finished `SongRecord` stores the song ID, one take for each part, four fader positions, the player's name for it and the creation time. Each note takes 4 bytes: a 16-bit number, an 8-bit offset in units of 2 ms (±254 ms) and an 8-bit force. The largest song has 220 × 4 = 880 bytes of notes, so 32 songs need 28,160 bytes. Do not save sound samples.

### What this item uses

| Need | Service | Until it is built |
|---|---|---|
|Room shapes|`LayoutService.validate` and its partition, sweep and clearance checks|The fixed recipe plans, in the test hall only. Do not write a second solver|
|Entering and loading|`InteriorRuntime.register`, `prepare`, `apply`|Test hall only|
|Furniture records|Furniture contract `define`, `fit`, `bind`, `reserve`|Private records with the same family, grip, mass in grams and value fields, moved over later|
|Sound|Audio `register`, `surface`, `profile`|Built|
|Live shows|Radio `live`, `now`, `subscribe`|REHEARSAL. The show plays in headphones and reception only|
|Station owner|Radio stations `campus-883` and `campus-1027`|The same names on signs, with the LINE lamp dark|
|Voices|Voice pipeline through `radio-station-campus`, which covers both stations and has only the `radio` route|Captions attached to the room tone's cue, because a caption needs a playing cue. The pipeline has no consumer for this item, so speech heard directly in the room always uses this|
|Music|Track records from `original-music-pipeline`|The three house songs|
|Instrument play|`hobby-music`|The timing rules above|
|Paid shifts|`work-task-kit`, `job-campus-radio-dj`|Unpaid shows only|
|Press and seat actions|`reach-and-press`, `furniture-interactions`|One interaction-arbitration provider. Its `query` must catch its own errors, because one that throws is removed for good|
|Items|Inventory `register`, then `preview` and `commit` with changes of kind `move` or `take`, and held-props `register`|Built, but add grips for a sleeve, record, card, log sheet, stick, guitar and bass, and the hands change under Turntables and records|
|Seats|An `ActionPoint` seat in an `Activity`, used through `life`|Built. Only `life` and `transport` may report a seat to the activity state. Register this item there for `use`, `pickup` and `drop`|
|Bookings by residents|Daily routine planner|Seeded bookings with no walking people|
|Library cards|`library-services`|Free booking for the player|
|Damage, light, text and saves|Damage model, night lights, localized text, save state|Built|

The radio spec names a `LiveSource` but does not define it. This item supplies the 2 s-delayed desk as ordered events: time, channel, source ID, source offset and gain. A receiver can start anywhere in the list. If the radio item chooses another form, adapt it in `live.ts`.

Two shared files change: `src/input.ts` (the `drag` hook), and `src/main.ts` (the hands chain, a `studioQA` getter on `walk` and the test hall's indoor flag). Later, `src/connections.ts` gains the `talk` line above. No caller, saved value or test has to move.

### Hooks for dependants

- `job-campus-radio-dj`: `station`, `control`, the card rack and `ShowReport`. It must not build a second desk.
- `radio-talk-shows`: guest seats, and channel 4 for telephone calls.
- `strand-band` and `hobby-music`: the live room, instruments, sheets and `submitTake`.
- `phone-music-and-podcasts`: `song` and `instrument`.
- `hobby-vinyl-collecting`: the sleeve, record and turntable models and their grips.
- `cameron-heights-collegiate`, `dana-porter-library`, `kitchener-public-library-central` and `laurier-fred-nichols-campus-centre`: a recipe, for the room they supply.

## Coverage

Positions are in game metres, east and south. Those marked ≈ come from fitting 176 building centres shared by the map and the landmark register, with a median error of about 3 m. Do not place a door from them.

| Site | Position | Recipe | Status today |
|---|---|---|---|
|Campus station, “Basement Radio”, in Laurier's Fred Nichols Campus Centre, 75 University Avenue West|(1067.1, −383.0), entrance (1080.06, −407.16)|`radio`|Building is on the current map. The room inside is chosen|
|University of Waterloo Media Production Studio, Dana Porter Library|Entrance (−14.17, 48.90)|`solo` for the sound booth|Building is on the current map. Floor and room are not published|
|Laurier Library podcast studio|Map building 43250600, outline corner (997.44, −306.69)|`podcast-four`|Building is on the current map. Room 401, from a search summary only|
|Community station, “Loading Dock”, 283 Duke Street West, Unit 114B|≈ (3647, 1631)|`radio`|Outside `campus.json`. Waits for the city area|
|Central Library, 85 Queen Street North|≈ (4525, 1846)|`podcast-four` twice, `duo`, `solo`|Outside `campus.json`|
|Southwest Library, 100 Rosenberg Way|≈ (3509, 8121)|`podcast-four`|Outside `campus.json`|
|CBC, 117 King Street West|≈ (4113, 2123)|`radio`, professional finish|Outside `campus.json`|
|106.7 and 570 stations, 230 The Boardwalk|≈ (−1540, 3674)|`radio` twice, sharing reception|Outside `campus.json`|
|Studio A, 31 McBrine Drive|Address only|`suite`|Waits for tenancy|
|Cameron Heights school station, 301 Charles Street East|Address only|`radio`, basic finish|Waits for its landmark item|

That is ten sites with 14 studio units: 1 + 1 + 1 + 1 + 4 + 1 + 1 + 2 + 1 + 1. Central's room for five is `podcast-four` at 4.80 × 4.20 m with a fifth chair.

The University of Waterloo's former station has left campus. Laurier still has a student station, whose publisher uses this building's address for mail, but no source says that the studio is inside. The record must therefore say `location: chosen`. If its owner finds the real room, move the studio.

Another 13 small studios were found by name or in search summaries: Just Ideas, Track House, Canadian Daydream, Jony, Mkondo, Small Dog, Toven, Dreii, Sunken Rock, 3rd Degree, Fred Smith, Digitallab and Sound Distillery. Keep them in the audit as `unconfirmed`. Place one only when commercial tenancy confirms an open unit. Never show a private home as a public business. A confirmed studio with at least 75 m² uses `suite`, one with 9 m² or more uses `duo`, and a smaller one uses `solo`.

Public institutions keep their real names, stations use the game's names and private studios follow the business-sign rules.

Finishes are bare concrete at the community station, posters and mismatched chairs at the campus station, pale in libraries, dark wood in commercial suites and matched grey at professional stations. Vary panel colour, sleeves, posters and small objects, but not control positions, from the studio ID.

## Art direction

Make every model in Blender with a repeatable script and export GLB. Use original shapes, marks and names. Compare them with the approved Arts Quad bench from [art-reference-set](art-reference-set.md) at the same scale and light.

- **Room.** The room looks quiet: soft panels, dark cable, one warm lamp and a few bright controls. The studio wall's 0.30 m depth must be clear at the window and door. Cables end at a real socket or duct.
- **Materials.** Use the material library's concrete, wood, metal, plastic, fabric and glass. Desk edges are worn, arms have springs and visible joints, and foam has a rough cut surface.
- **Window.** Keep both panes, the dark gap, the seal and the lean. From reception, the host is clearer than the player's own reflection.
- **Desk.** Model fader caps, button edges and knobs as shapes. Marks are at least 3 mm high and readable from the chair. The meter and clock are lit surfaces.
- **Records.** Mix narrow spine colours, worn corners and a few gaps. All sleeve art is original. A full shelf must not show the same row twice.
- **Paper.** The clipboard, cards, song sheets and log are real printed sheets, not floating panels.
- **People.** Headphones sit over hair. Hands meet faders, sleeves and strings within 5 mm. The mouth faces the screen while speaking.

### Cost limits

These limits are chosen and unmeasured. Before modelling, record triangles, draws and frame time in the empty test hall, for check 21 to compare with.

| View | Triangles | Colour draws |
|---|---:|---:|
|One full `radio` or `suite` studio, no people|120,000|24|
|Same studio seen from outside, from 8 m|36,000|12|
|From 20 m|8,000|5|
|From 45 m, lit window contents only|600|1|

Within the full budget, the desk takes 22,000, each turntable 7,000, each microphone and arm 4,000, all shelves and sleeves 24,000 and each chair 3,500. For the radio room that is 22,000 + 14,000 + 12,000 + 24,000 + 10,500 = 82,500, leaving 37,500 for the shell, panels and small objects.

At most four studios can be in view together, at the Central Library. One full and three reduced studios are 120,000 + 3 × 36,000 = 228,000 triangles and 24 + 3 × 12 = 60 draws. The distances may move farther away, never closer, after comparison.

Textures are KTX2 files, unpacked to ASTC 4×4 or BC7 at 1 byte a pixel. One 2048² colour sheet, one 2048² normal and roughness sheet and one 2048 × 1024 sleeve sheet use 4 + 4 + 2 = 10 MiB, or 13.4 MiB with smaller levels. All studios share them. A playing song uses one mono buffer at 24 kHz: 42 × 24,000 × 4 = 4.0 MB. Keep at most two.

## Milestones

```json
[
  {"title":"Build the studio models, five room plans and test hall","goal":"Deliver every scripted model and all five recipes, at full and smallest size, in a local test hall with fit reports."},
  {"title":"Make the rooms quiet and the door, window and lights work","goal":"Register room sound, wall and window barriers, 40 dB isolation, door movement, red lights and damage to the door, panes and panels."},
  {"title":"Operate the desk, microphones, turntables and records","goal":"Let the player sit, wear headphones, move faders and arms, handle records and hear the real mix, with speaker muting, correct meters and the three house songs' sheets and rendered records."},
  {"title":"Host a complete radio show","goal":"Add slots, countdown, talk cards, the live claim, silence cover, alerts, rehearsal fallback, the printed log and the report used by the radio host job."},
  {"title":"Record, mix and keep a song","goal":"Let the player perform the three song sheets, with four playable parts, note timing, takes, mixing, printing, the memory stick, payment, refunds and repeatable playback."},
  {"title":"Fill the studios with bookings, guests and saved state","goal":"Add resident bookings, waiting and guests, library limits, two-person use, theft, power cuts, reload and the small podcast rooms' normal use."},
  {"title":"Place every confirmed studio and finish detail and cost","goal":"Bind all ten sites to their hosts as each becomes available, audit unconfirmed studios, finish local variation and pass the detail and performance limits."}
]
```

## Acceptance checks

None of these checks has been run. No studio, test hall or `walk.studioQA` exists today. Each check uses only what its own milestone and earlier ones deliver.

**Setup.** Still views in checks 1, 2, 7, 11, 14, 17, 18 and 20 use capture-harness cases in Chrome on the Mac mini at 1,440 × 900 and scale 1, with `when: "2026-10-06T13:00:00-04:00"` (a Tuesday), seed 37, sky Clear, and waits for `game`, `fonts`, `terrain`, `pose` and `radio-and-recording-studios/ready`. Milestone 1 supplies the last wait with `registerCapture('radio-and-recording-studios', {prepare, ready, observe, dispose})`. A case has one `when`, so a view at 21:00 is a separate case. Harness cameras have a 56° lens and take a position with `angles` [yaw, pitch] in radians: yaw 0 is north, negative yaw is east and positive pitch is down.

All other steps use an ordinary `?qa` page after `walk.freeze()`, moved with `walk.step(1/60)`, so one tick is 1/60 s. Changing `Date.now` does not move the game's date. Both kinds of page hold the clock still, so `clock(iso)` must call `walk.clockQA.live()`, then `walk.clockQA.unpin()`, then the clock's `skip` with a new ID. A skip only goes forward, so an earlier time needs a new page.

A running audio service cannot be rendered offline. `level(point)` therefore returns the gain it computes for one source, and `renderSong` and `meter` render this item's own graph at 48 kHz.

**Test hall.** Milestone 1 adds `walk.studioQA`, available only on localhost with `?qa`. Its floor is at y = 100.00, above the map's buildings. A plan point is at x = 100 + `u`, z = 50 − `v`, so north is toward smaller z. The ground below it is grass and paving, with no building or water. It opens one recipe at a time and registers the walls and pieces with physics and the camera. No list accepts an extra floor, and `src/interiors.ts` rewrites `phys.upper` and `phys.interiorHeight`. So while the hall is open, wrap `phys.height` to return 100 inside the hall and within 8 m of it, and hide the city residents, who share that function. Restore both on `close`. The game counts a place as indoors only when `rooms.active` is set, so the hall's flag in `src/main.ts` also sets `gfx.inside` to 1 and keeps daylight and rain out.

Milestone 1 provides `open(recipe, options)`, `close`, `stand(point, facing)`, `camera(position, angles)`, `read`, `level` and `stats`. The option `cutaway` hides named walls or the ceiling from view only. `camera` is applied after `walk.update` and before `walk.render`. Milestone 2 adds `door(value)`, `light(on)`, `tone(point)`, `ear(point)` and `damage(part)`. Milestone 3 adds `seat`, `fader`, `meter` and `body(point, facing)`, a second person who can sit and reach but has no city ID. Milestone 4 adds `clock(iso)` and `radio(mode)`, a stand-in with the radio item's `live` call that records each event it receives. Milestone 5 adds `wallet`, `play(part, offsets)` and `renderSong`. Milestone 6 adds `resident`, `power`, `save` and `restore`. Milestone 7 adds `audit` and `stress`.

`ear(point)` replaces the player's ear.

**Camera.** N is the normal player camera with the feet at the stated plan point and the chase distance at 2.70 m, its shortest. A wall behind the player shortens it further. W is the wide camera given in the check.

1. Milestone 1. Normal view. `open('radio')`, feet at (3.20, 2.90), or x 103.20, z 47.10, facing east. The camera is then at `u` 0.50, inside the room. The window, host desk and guest chairs are visible, the light hangs above the door to the right, and the window's two panes and 0.30 m depth are clear. Render the approved bench beside the desk and compare finish and scale.
2. Milestone 1. Wide view. Open `radio` with `cutaway` hiding the south walls and ceiling. Use `camera([104.72,104.5,56.0],[0,0.419])`. Reception, control, desk, turntables and shelves are told apart by shape. `read()` reports 12 channels, 3 microphones, 2 turntables, 40 compartments and 3,200 spines.
3. Milestone 1. Plan. Move a 0.30 m radius body from the corridor door through the studio door to (8.44, 2.90), between the host chair and the shelves, with both doors held open. It touches nothing. The aisle behind the chair measures 1.29 m. In `suite`, a ray at 1.20 m from (2.60, 2.90) to (9.30, 3.80) crosses only glass, and the same body walks the route around the drums to the booth.
4. Milestone 1. Edge case. Open every recipe at its smallest size, then 10 mm narrower. The first holds all needed equipment. The second returns `studio-unmet`, names a piece and leaves the hall empty.
5. Milestone 2. Isolation. Use `tone` to put a 1 kHz source with `r` 1 and `R` 64 at (7.45, 2.90) and `ear` at (2.00, 2.90), both 1.20 m high. The distance is 5.45 m, so the plain gain is 1 ÷ 5.45 = 0.1835. Closed, the dry gain before the low-pass is 0.1835 × 0.0100 = 0.00183, or −54.7 dB. With both panes broken it is 0.1835, or −14.7 dB, a change of 40.0 dB. Allow 0.5 dB.
6. Milestone 2. Open door. Keep that tone and move the ear to (4.00, 0.40). The path is 4.26 m long and passes the shared wall between `v` 0.81 and 1.03, inside the door. Fully open, the gain is 0.2347. Closed, it is 0.00235. Opening takes 66 ticks for 40 dB, at most 0.91 dB a tick at the fastest point of a smoothstep, so the gain never steps more than 1 dB in one tick. Read all four profiles at their rooms' centres.
7. Milestone 2. Normal and wide views at 21:00. Turn the light on. From (3.20, 1.80), facing east, ON AIR is readable and the door frame is faintly red. From `camera([100.4,101.7,49.6],[-1.135,0.021])`, the light and the lit booth are both visible. It is full on within 3 ticks, does not blink and never shines through the wall.
8. Milestone 2. Edge cases. Stand in the door while it closes. It stops 20 mm away. With `damage`, break one pane: isolation is 25 dB. Break the second: a test ray and a 90 mm sphere sweep pass. Guns are not built, so send one damage-model impact at a wall panel. It tears, and a ray through the tear hits the wall behind it.
9. Milestone 3. Normal view. Sit at the host chair, where the east wall and shelves shorten the camera. Aim at the channel 1 button and press E. The hand touches within 5 mm at 0.30 s and the player stays seated. Turn the view away 0.20 s into another press, and nothing changes. Aim at the bare wall and press E, and the player stands. Set faders to 0, 0.375, 0.75 and 1. Expect off, −30, 0 and +10 dB. At 900 pixels high, a 200-pixel mouse move with E held changes a fader by 50 mm, and the camera's yaw and pitch do not change.
10. Milestone 3. Microphone. Place the mouth 0.05, 0.10, 0.20 and 1.00 m from the screen. Expect +6.0, 0, −6.0 and −20 dB. Open the channel: the loudspeakers are silent at 50 ms, the red light is on and headphones still play. Close it: they return over 200 ms.
11. Milestone 3. Records and wide view. From (8.44, 2.40), take a sleeve, walk to (7.40, 3.75) and left-click deck A. The record is placed and no punch starts. Contact is at 0.35 s and placement takes 1.20 s. From start, the platter turns 70° in 0.7 s and then 200° a second. From `camera([104.95,102.3,49.8],[-0.715,0.342])`, two people, the desk, both decks and the shelves do not intersect. Pull the arm past 0.94 m, and it stops. Aim for the same sleeve with a second body, and only one hand receives it.
12. Milestone 4. Normal action. Set `radio('accept')` and the clock to 13:14:00. Book five minutes at 13:15 and sit at N. The claim is sent at 13:14:50. The LINE lamp lights at 13:15:00. Open deck A at 13:15:05. The stand-in records it as sounding at 13:15:07, within 20 ms. Say one card line, which shows its caption over room tone. At 13:20:00 the show ends with a 1 s fade and the log prints. `carried` is true.
13. Milestone 4. Silence. Run another show with music from 0 to 60 s, then nothing. The SILENCE lamp lights 10 s after the output becomes silent, and the station fades in over 1 s. Play a tone at 30 s of silence. The desk returns within 1.2 s. Then leave it silent for 60 s. The claim is released once and the report matches the event times.
14. Milestone 4. Edge cases and wide view. With `radio('refuse')`, the LINE lamp stays dark, the clock says REHEARSAL and `carried` is false. An alert at 30 s covers the show and then returns it. At 13:15 arrive 59 s late, which works, and 61 s late, which does not. From reception at the camera in check 7, the host's mouth and hands move. `level` puts the host's own voice at least 40 dB below the same voice with both panes broken, while the small loudspeaker has no isolation loss. Repeat the first minute of check 12 with the sound off. The show runs and counts seconds in the same way. Each start at 13:15 needs a new page.
15. Milestone 5. Normal action. `wallet` moves the purse from its 4,500 starting cents to any amount through an external clearing account. In `suite`, set it to 10,000 and book. It reads 5,750. Choose “Slow Bus Home”, take the guitar and left-click once: the string sounds and no punch starts. Then use `play` for all 64 guitar notes, 30 ms late, because a tick of 16.7 ms is too coarse for real clicks. The count takes 2.50 s. All 64 are tight. In the offline render, every guitar start is 30 ± 1 ms after its beat. The click is absent.
16. Milestone 5. Edge cases. Play offsets of −136, −135, −90, −45, 0, 45, 90, 135 and 136 ms on nine separate notes. Expect outside, wide, loose, tight, tight, tight, loose, wide and outside. Send one press whose `timeStamp` is 40 ms before the handler runs, and expect it judged 40 ms earlier. With 4,249 cents, booking is refused with no charge. Press PRINT with no notes, and nothing prints. Break the desk after 12 minutes: refund round(4,250 × 18 ÷ 30) = 2,550 cents once.
17. Milestone 5. Mix and views. Record all four parts from the fixture. `read()` counts 176 notes. Print twice with the same faders. The two 42 s renders are identical, sample for sample. The memory stick appears after 42 s. Capture N from the desk looking through the window, and W from inside the live room with `camera([104.7,102.4,49.8],[-0.919,0.304])`. The booth, instruments and moving pencil mark are clear.
18. Milestone 6. Use by others. Open `podcast-four` with four residents, first from N at (0.60, 0.60) facing north-east, then from `camera([100.2,102.5,49.8],[-0.871,0.627])`. No microphone enters a head. A resident who meets a lit door waits and leaves after 5 minutes. Treat the room as a library room. Book 120 minutes on Tuesday, then 90 more: 210 passes the 180-minute limit, so it is refused as `limit`. Book 60 instead, which makes 180 and is accepted. A third session on Thursday is refused as `limit`.
19. Milestone 6. Edge cases. Cut power during a show, a take and a print. Lamps are off on the next tick, platters stop in 4 s, takes remain and no stick appears. Save and reload with one booking, three takes, one finished song, one moved record and one broken pane. All return, and the song still renders the same. Reload during a live show. It becomes one finished report. Print the 33rd song and expect a refusal.
20. Milestone 7. Coverage. The audit lists ten sites with 14 studio units and 13 unconfirmed names. Every unit is `placed`, `waiting` with a named dependency, or `unmet` with a reason. For each placed studio, capture N from its host's real corridor, N from its main chair and W across the room, at 13:00 and in a second case at 21:00. The door, plate, floor and lights line up with the host. No host room exists today, so until `enterable-interior-runtime` is built every site is `waiting`, has no views to take and is recorded as waiting, not passed. The campus station's record says that its location is chosen.
21. Milestone 7. Detail and cost. Open `radio` with `cutaway` hiding the reception's walls and ceiling. Put the camera at `v` 2.90, height 1.40, facing east, 7.9, 8.1, 19.9, 20.1, 44.9 and 45.1 m west of the glass at `u` 4.57, and compare full and automatic detail at 13:00 and in rain at 21:00. Outlines match exactly and no colour channel differs by more than 2 of 255. If one fails, move that distance farther out. Then compare an empty hall with four library studios, one full. Expect at most 228,000 extra triangles, 60 draws and 13.4 MiB of textures. After 5 warm renders, time 20. Added time is at most 1 ms at the median and 2 ms at the 95th percentile. Open and close a studio 100 times. Geometry, texture, listener, audio and body counts return to their starting values.

## Out of scope

- Station formats, news, advertisements, the dial and receivers: `radio-broadcast-system` and the station items.
- Paid shifts, callers, longer programmes and hiring: `job-campus-radio-dj`.
- Learning instruments, jam sessions and bands: `hobby-music` and `strand-band`.
- The game's main music library: `original-music-pipeline`.
- Stage sound, club mixing and television studios: `stage-and-event-rigs`, `hobby-dj` and their venue items.
- Building exteriors, corridors and the rooms around a studio: their landmark and building items.
- Recording from the player's real microphone and uploading or sharing songs: no item.
