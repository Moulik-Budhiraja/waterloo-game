# Event AV technician

## Summary

The player runs the sound, picture and live stream for talks: clipping on microphones, setting levels on a console behind the audience, cutting the pitch at which the room rings, framing the speaker for people at home, and waiting through the talk ready to act. The sound follows from where loudspeakers, microphone and mouth are, so a howl never comes by chance. The job starts in the Perimeter Institute theatre and grows to campus halls, a portable rig in the Great Hall at Conrad Grebel, and hotel ballrooms once hotels have interiors.

## References

### What I could and could not check

This spec was written and then traced through the code on 24 December 2026, on a computer that cannot run the game, a browser or video. No check has been run, no place seen, no footage timed and no cost measured. Numbers marked “read from the source” come from running the game's room, collision and calendar code in Node. Nothing here is built. Each check names the milestone that delivers what it needs.

### The real job

All read on 24 December 2026.

* [National Occupational Classification 52113](https://noc.esdc.gc.ca/Structure/NOCProfile?GocTemplateCulture=en-CA&code=52113&version=2021.0), 2021: audio and video recording technicians run equipment for live events.
* [Perimeter Institute, “Science for all”, 5 September 2015](https://perimeterinstitute.ca/news/science-for-all): public lectures are webcast live from the theatre.
* [RASC Toronto's notice of a Perimeter lecture on 2 October 2019](https://rascto.ca/content/perimeter-institute-surviving-century-sir-martin-rees-public-lecture-webcast): start at 19:00, live webcast, reserved seats held until 18:45.
* [Chemical Engineering's switching guide](https://uwaterloo.ca/chemical-engineering/resources-facilities/computing-facilities/presentation-rooms/crestron-touch-panel-av-switching-operation), undated: choose a source and send it to a screen. Projector, microphone and sound mutes are separate, and the wireless pack has its own switch.
* [Conrad Grebel conferences](https://uwaterloo.ca/grebel/conferences-catering/conferences), undated: the Great Hall seats 200, a portable sound system and a projector can be hired, and operators cost extra.
* [Delta Hotels Waterloo event spaces](https://www.marriott.com/en-us/hotels/ykfdw-delta-hotels-waterloo/events/), undated: the Silver Lake Ballroom is 65×43×12 feet, or 19.81×13.11×3.66 m, seats 300 theatre style and allows outside AV suppliers. The Walper and Crowne Plaza pages did not open.
* [YouTube's encoder settings](https://support.google.com/youtube/answer/2853702?hl=en), undated: send a test stream first.

### Sound

* [Audio feedback](https://en.wikipedia.org/wiki/Audio_feedback): a loop rings when its gain reaches 0 dB. Technicians “ring out” a room by raising the level until it rings and cutting that frequency.
* [Potential acoustic gain](https://en.wikipedia.org/wiki/Potential_acoustic_gain): halving the distance from mouth to microphone gives 6 dB more before ringing, and each doubling of open microphones costs 3 dB.
* [Critical distance](https://en.wikipedia.org/wiki/Critical_distance): 0.057 × √(γV ÷ RT60), where direct and reverberant sound are equal.

### Real dates

* The game's events calendar already holds the Perimeter public lectures as estimates, on Wednesdays, 18:30 set-up, 19:00 to 21:00. The next is 13 January 2027.
* [Physics and Astronomy events](https://uwaterloo.ca/physics-astronomy/events): colloquia on Thursdays at 16:00, in PHY 150 on 24 September, 22 October and 29 October 2026, and in RCH 101 on 8 October 2026. The game starts at the real date, so these are past and only support the repeats under Coverage.
* [Grebel events](https://uwaterloo.ca/grebel/events): a public lecture on Thursday 11 February 2027, 19:30 to 21:00. The room is not named, so the Great Hall is inferred.

### Games

* [Not for Broadcast](https://en.wikipedia.org/wiki/Not_for_Broadcast), 25 January 2022: the player cuts between camera pictures while an audience reacts at once. Take the live cut and the judging audience.
* Supermarket Simulator, 19 June 2025, 60 frames/s, counted in the accepted [work-task-kit](work-task-kit.md) spec: 18 frames of reach and 3 of settling. So each first hand action reaches for 0.300 s.
* PowerWash Simulator, 28 May 2026, 60 frames/s, counted there too: the tool acts only while the button is held. So a fader moves only while held.

### Still needed from footage

1. Not for Broadcast: the time from the press to the new picture and to the first audience change.
2. A real sound check: the time to find and cut one ring, for the 0.01 octave per pixel.
3. A person clipping on a lapel microphone, for the 1.2 s.

## Player experience

At five on Wednesday 13 January I enter the theatre by the upper door and walk to the shelf behind the last row. A console, a laptop, a camera on a mast and a clipboard with the evening's times are waiting.

I switch the console on, take the lapel microphone from the drawer, walk down the ramp and clip it on my colleague Odile's jacket, a hand's width under her chin. “Testing, one, two.” Back at the console I turn the trim knob until the lights sit in the green band, and push the fader up. Her voice fills the room, and a thin whistle hangs on after each word. A red lamp says RING. The little screen shows one tall spike. I drag the first cut under it and pull down, and the whistle is gone.

I put the test grid on the screen, plug in the speaker's laptop, and zoom the camera until Odile fills half the picture. She opens the doors.

At seven the host speaks at the lectern. I open its microphone, and mute it when he sits. At twenty past eight I hurry down the aisle with the handheld for a woman near the back, and it goes along the row from hand to hand. She holds it at her chest, and people cup their ears until I tell her to hold it closer.

One night I leave the speaker's pack open in the lobby while he says that he hates his title slide. The whole hall laughs.

A good version sounds different in the front row and at the desk. A bad one has a “fix the sound” button, a random howl, or two hours of waiting that cannot be skipped.

## Behaviour and numbers

Distances are metres and times are game seconds, which match real ones. “Chosen” means that no source gives the value and that it may be tuned. dB SPL is a loudness in the room, and dBFS a level on the console's meter.

### The Perimeter desk

A room point (x, z) in the theatre is at about east 1146.701 + x and south 511.506 + z, turned by a yaw of 0.011303. Use `room.world(x,z)`. The stage floor, level 1, is at height −4.203. The rear cross aisle, level 2, is at 0.695. All read from the source.

|Thing|Room x, z|World east, south|Notes|
|---|---|---|---|
|Screen centre|13.276, 4.475||8.423×4.471, centre 4.238 above the stage.|
|Two loudspeakers|13.416, 4.475 ± 4.692||Already drawn. They face +x.|
|Lectern|15.215, 8.055|1162.006, 519.388|Its gooseneck microphone is already drawn, at (15.10, 8.18), 1.391 high.|
|Speaker at the lectern|14.55, 7.906|1161.340, 519.247|The present standing patron at x 14.62 is 3 cm inside the lectern's collision. Move them here.|
|Stage centre|14.20, 4.475|1160.951, 515.820||
|Shelf|28.91, 4.475|1175.660, 515.654|New, on level 2. 0.38 deep, 1.20 wide, top 1.00 above the rear floor.|
|Operator|29.50, 4.475|1176.250, 515.647|Level 2. Faces the stage.|

The shelf stands on two brackets and has one collision box, too low to block a hand or camera line. The body radius is 0.299, so body centres can pass behind it from x 29.40 to 30.00. The wall behind the operator shortens the camera's arm to about 0.66, so the normal view is almost over the shoulder.

From the operator's left to right the shelf holds the console centred at z 4.80, the laptop at 4.32 and the clipboard at 4.00. A drawer holds one lapel pack, one handheld and eight spare cells. The camera stands on a mast at (28.90, 3.95) with its lens 1.75 above the rear floor, clear of the heads in the last row. The operator's body centre is 0.67 from the console, 0.61 from the laptop and 0.76 from the clipboard, so give the kit a reach of 0.80 here, chosen.

In a campus hall the same console, laptop and mast stand on a folding table of 1.20×0.60. Only halls built with `projection()` draw loudspeakers: Perimeter and 20 of the 60 halls under Coverage, RCH 101 among them. In the others, and in PHY 150, this item adds the same pair of 0.351×0.724×0.282 boxes at ±(screen width ÷ 2 + 0.48) from the screen's centre. The site script tries places behind the last row in steps of 0.5 and takes the one nearest the middle with the table, a standing body and 0.90 of free aisle. If none fits, as in RCH 101, the table stands within 2 of the lectern's control, where a Node search found room in all 60 halls. In PHY 150 it is at room (−69.25, 198.71). At Grebel it is at world (−210.353, 405.451) with the operator at (−211.095, 405.562).

### Holding a control

The console has 18 controls: a trim knob, a mute key and a fader for each of the channels Lapel, Lectern, Handheld and Laptop, and a frequency knob and a depth knob for each of three cuts.

* E on the console switches it on or off.
* With the console on, press and hold left click with the crosshair on a knob or fader. Up or right raises it and down or left lowers it, while the look rests. The aim point is the control's slot in the panel, not the moving cap.
* A click on a mute key or a laptop key switches it.
* The first reach takes 0.300 s, or 0.100 s if the hand finished on the same console or laptop less than 1.0 s ago, because it rests there. Both are chosen.

|Control|Range|Mouse gain|Starts at|
|---|---|---|---|
|Trim|0 to 40 dB|0.1 dB per pixel|0|
|Fader|−40 to +10 dB, then off below −40|0.1 dB per pixel|Off|
|Cut frequency|200 to 4,000 Hz|0.01 octave per pixel|200, 800 and 3,200 Hz|
|Cut depth|0 to −12 dB|0.05 dB per pixel|0|

The gains are chosen. The aimed control shows its name and value in the ordinary prompt, such as “Lapel fader −7.6 dB”.

While the player stands still at a console and has touched a control, use a work view, so that the 8 mm print can be read: the eye 1.55 above the floor and 0.10 in front of the body's centre, a 56 degree lens, free look within the present limits, and a blend of 0.200 s in and out, or a cut with reduced motion. Any move key, jump, hit or fall begins the blend out at once. All chosen. `src/close-view.ts` holds the camera still, so it suits only the clipboard.

### How loud each place is

One formula drives everything heard, seen and graded. A loudspeaker with level S at 1 m, in dB SPL, gives a point the level S + P, where

P = 10 log₁₀ Σ over speakers of ( 10^((D + C) ÷ 10) ÷ d² + K ÷ Dc² ).

* d is the distance, never less than 0.5.
* D = max(−20, 12 × (cos θ − 1)) dB, with θ the angle from the speaker's axis, chosen.
* For ears and the lapel microphone C = 0 and K = 1. The lectern microphone and the handheld hear mostly forward, so C = max(−20, 20 log₁₀((1 + cos φ) ÷ 2)) with φ the angle from the microphone's axis, and K = 1/3, standard for this pattern.
* Dc = 0.057 × √(5 V ÷ T), with V the room volume in m³ and the 5 chosen for a box loudspeaker.
* T = 0.5 + V ÷ 5,000 seconds, held between 0.4 and 1.2, chosen.
* V is 5 m³ for each seat, chosen, unless the site gives it. Perimeter gives 1,500 and Grebel 725, from their drawn size.

Perimeter has T = 0.8 s and Dc = 5.52. Over the 205 seats with ears 1.2 above each row, P runs from −11.41 to −10.37 dB. Read from the source.

A person speaks at 65 dB SPL at 1 m on stage, 62 for a questioner and 59 for a quiet speaker, chosen. A microphone at distance m hears that level − 20 log₁₀(m), with m never less than 0.05.

* The meter shows M = microphone level − 110 + trim, in dBFS.
* A loudspeaker channel gives S = M + fader + 100.
* So the gain from microphone to loudspeaker is g = trim + fader − 10.
* The Laptop channel shows M = trim − 40 while a clip plays, so a trim of 25 gives −15. It never rings.

Several open channels add by power. The formula applies only inside the hall's own outline.

|Microphone|Distance|Level at mic|Trim for M = −15|
|---|---|---|---|
|Lapel, a hand under the chin|0.25|77.0|18.0|
|Lectern at the lectern|0.639|68.9|26.1|
|Handheld held properly, questioner|0.08|83.9|11.1|
|Handheld at the chest, questioner|0.40|70.0|25.0|

At M = −15 and fader −7.6 at Perimeter, S = 77.4 and the quietest seat gets 66.0.

The audience hears a talk well when at least 95 percent of the hall's seats, taken or empty, get 60 dB or more, and none gets more than 75, both chosen. Without a microphone a stage voice gives a seat 15 away only 50.7 dB.

The player hears half of the difference from a comfortable 66 dB: play the voice from the two loudspeakers at 0.5 × (S − Sref) dB, held between −20 and +4, where Sref is 66 minus the lowest P of the hall. The half is chosen. The game's own transfer handles distance, so do not add P.

The game's sound occlusion treats the rails of the Perimeter rows as whole walls. Traced in Node, the desk hears the loudspeakers in full, but row 1, the stage and the lectern get a quarter of the gain. So give each loudspeaker point `shell: String(layout.b.id)`, which leaves this building out of the trace, and fade this item's own gain to a quarter over the first 1.0 outside the hall's outline, chosen.

### Ringing

Sound from the loudspeakers goes back into the open microphones. Each hall rings most easily at three pitches. For each the loop level is

L = 10 log₁₀ Σ over open microphones of 10^((g + P at that microphone + boost − cut) ÷ 10).

* The boosts are +10, +8 and +6 dB, chosen. One pitch lies in each of 250 to 500, 630 to 1,250 and 1,600 to 3,150 Hz. A draw seeded by the site ID fixes the pitches and their boosts for each hall.
* A cut removes its depth × max(0, 1 − |octaves away| ÷ 0.25), chosen.
* The loop's delay τ is 0.005 s, chosen for the electronics, + d ÷ 343, with d the distance to the nearest loudspeaker.

|L|What happens|
|---|---|
|Below −3|Nothing to hear.|
|−3 to just below 0|After each word a tone hangs on for 60 τ ÷ \|L\| seconds, at most 3 s. The RING lamp lights.|
|0|A tone already there holds its level. The lamp stays lit.|
|Above 0|The tone grows from 30 dB SPL by L ÷ τ dB each second, at most 200 dB/s, until the limiter holds it at 95 dB SPL at 1 m.|

When the loop falls below 0 the tone dies at |L| ÷ τ dB/s. A mute ends it in 0.200 s. The 200 dB/s is chosen so that the howl takes at least 0.325 s to build. Play it at no more than 3 dB above normal speech, chosen. The characters react to the true level.

At Perimeter with M = −15 and fader −7.6:

|Open microphones|P|First L|Result|
|---|---|---|---|
|Lapel at the lectern|−10.91|−0.51|A tail of 1.74 s, with τ 0.0148|
|Lectern|−14.64|3.86|Howls|
|Both||5.21|Howls sooner|
|Handheld in row 1, held properly|−16.0|−12.5|Silent|
|Handheld at the chest, trim 25.0|−16.0|1.4|Howls|

The handheld rows have the microphone's axis raised 45 degrees toward the mouth. Held level, P is −16.5. Cuts of 8.3, 6.3 and 4.3 dB at the three pitches bring lapel and lectern together to −3.1.

### The microphones

**Lapel.** E on the drawer takes the pack in the right hand, using the kit's carry times of 0.300 s and 0.050 s. Left click switches the pack. A green light means on. E on the wearer clips it at the crosshair, between 0.15 and 0.40 from the mouth along the chest, after 0.300 s of reach and 1.2 s of clipping, chosen. Moving, or the wearer walking off, cancels it. E again takes it off.

**Lectern.** Fixed. Its distance follows from where the person stands.

**Handheld.** Left click is its switch. E on a person with a raised hand, or on the person at the end of their row, gives it. It goes along the row from hand to hand, 1.0 s for each seat, and comes back the same way. Seven questioners in ten hold it at 0.08 and three at 0.40. E on that questioner, or from the aisle within 6.0, says “A little closer, please”, and they bring it to 0.08 in 0.8 s. All chosen.

**Batteries.** Three light bars show the charge. Full cells last 6 hours and one bar means 60 minutes left. Each shift, one pack in seven starts at one bar, chosen. Left click with a spare cell on a pack swaps them after 0.300 s of reach and 1.5 s. In the last 5 minutes the light and the channel's name on the console blink. At zero the channel is silent.

**The wrong word at the wrong time.** An open pack is live wherever its wearer goes in the building within 60 of the desk, chosen. If the wearer talks to someone in the lobby, the hall and the stream hear it, and the audience laughs. This item keeps the event itself, because reputation-and-gossip carries only the station's shove story. A hearer with a resident record gets one resident-model observation.

### The picture

The screen has one source at a time: Off, Test grid, Slides or Phone. Four laptop keys set it at once. Mute gives a black picture and removes the lens glow. Phone puts the player's own phone screen on the wall if it is in their hand, which is a mistake during a cue.

Slides come from the speaker's laptop on the lectern, and the speaker changes them. It runs 40 minutes on its battery, then sleeps, and the screen says “No signal”. An amber light shows that it is unplugged. E on its plug and then on the wall socket at room (15.90, 9.40) connects it. The time and place are chosen.

A fixed projector's image already fits. The player must place and adjust the portable one:

* The picture is as wide as the distance to the screen ÷ the zoom ratio. The zoom ring runs from 1.30 to 1.70, chosen from common lenses.
* The lower edge of the picture is level with the lens. The front feet raise it by up to 0.30.
* If the projector is turned from square by an angle ψ, one side is taller. The ratio is (cos ψ + t sin ψ) ÷ (cos ψ − t sin ψ), where t is half the picture's width ÷ the distance, 1/3 at a ratio of 1.5. The keystone ring corrects up to 15 degrees.
* The focus ring blurs the picture by 1 pixel of 1,024 for each 1 percent of distance error.

The fit is the area shared by picture and screen ÷ the larger of the two. The projector's picture has the screen's own shape. The fit is good from 0.92, with side heights within 2 percent and blur of at most 2 pixels, chosen. So a centred picture 0.96 as wide as the screen passes and one of 0.95 fails. At a zoom of 1.5, turning by 1.5 degrees passes and 2 degrees fails. The test grid's border must sit on the screen's black edge.

Each ring and foot is held like a console control, at 0.002 of ratio, 0.2 percent, 0.05 degrees and 0.5 mm per pixel, chosen.

### The stream

The laptop's Stream page has a live picture, a level meter from before the faders, keys for Camera, Slides, Both, Test and Go live, and a column of comments. Both shows slides over 70 percent of the width and the camera over 30. A cut shows in the next picture.

Dragging the picture pans and tilts the camera at 0.02 degrees per pixel. The mouse wheel zooms between 5 and 30 degrees of picture height, 1 degree a step. The camera turns at up to 30 degrees/s. All chosen.

From the mast at Perimeter the speaker at the lectern is 15.97 away and 21.2 degrees down. A person 1.73 tall fills 1.73 × cos 21.2° ÷ (2×15.97 × tan(v ÷ 2)) of the picture height at lens angle v, or 0.52 at 11 degrees. Good framing is the whole head inside the picture and 0.35 to 0.80 of the height, chosen. At 11 degrees the picture is 5.5 wide there and the stage centre is 3.43 to the side, so the player must follow with a pan.

People at home hear M, not the room. Their sound is good when M averages −18 to −12 dBFS over the last 3 s of speech, acceptable from −30 to −6, silent below −30 and broken up above −6. The player sees viewers' comments, such as “no sound?”, “very loud” and “who is that whistling?”, 20 s after the cause. The viewer count is 400 + a seeded 0 to 500 and has no effect on pay. All chosen.

Test sends the picture to nobody for 10 s and shows green or the first thing wrong. Without a booked stream the page is off and not graded.

### The portable rig

The rig is a cart with two loudspeakers of 14 kg, two stands, a small console with the same 18 controls, a folding table, a projector, a cable drum and a roll of tape, chosen.

* The kit's carry block lifts each thing. A loudspeaker takes both hands and the player keeps walking speed. E sets it down where the crosshair meets the floor, on a stand 2.00 high and facing as the player faces. E lifts it again.
* A loudspeaker needs a free circle of 0.45 radius, the size of the stand's foot, which with the box is its collision body. A person or thing that hits it faster than 2.5 m/s knocks it over. Both bodies move. A fallen loudspeaker's axis points down until it is lifted.
* Cable: E on the console with the drum in hand, walk, then E on the loudspeaker, table or projector. It lies along the path walked, at most 25 for each run, without collision.
* Where a run crosses an aisle, tape it by holding left click along it with the roll, 0.5 m/s at most. An untaped crossing trips one resident in 40 who step over it. They stumble, and the plug comes out. The player is never tripped. All chosen.

At Grebel the pair belongs in front of the first row, at the outer ends. These numbers, read from the source, use loudspeakers facing down the hall, a lapel with M = −15 and 66 dB at the quietest seat.

|Loudspeakers in the Great Hall|Loudest seat|First L at the lectern|First L at (−197.628, 398.279)|
|---|---|---|---|
|In front, at world (−198.350, 397.174) and (−196.789, 407.558)|71.8|−0.99|−0.89|
|Behind the speaker, at (−196.298, 397.371) and (−194.752, 407.656)|68.7|−0.14|+3.24|
|One only, just behind the speaker, at (−196.080, 399.159)|70.7|+4.55|+4.15|

### The shift

One fictional contractor, Northfield Event AV, staffs every site. The role is a variant, `event-av-technician`, of NOC 52113 in [job-catalogue](job-catalogue.md), at its regional wage of 3,381 cents an hour.

* Perimeter lecture, 17:00 to 21:30, and Grebel lecture, 17:30 to 22:00: 4.5×3,381 = 15,214.5, so 15,215 cents.
* Campus talk at 16:00, 15:00 to 17:30: 2.5×3,381 = 8,452.5, so 8,453 cents.
* Hotel conference from 09:00 to 10:30, 07:00 to 11:30: 15,215 cents.

None needs a meal break. A lead works every shift too, opens doors, brings the host and stands in when something stays broken.

The Perimeter evening, chosen around the 19:00 start and 18:45 release of seats:

|Time|What happens|
|---|---|
|17:00|Sign in. Odile, the lead, speaks on stage on request.|
|18:15|The speaker gets the lapel microphone and says a few words.|
|18:30|Doors.|
|19:00|Host at the lectern microphone.|
|19:05|Talk on the lapel.|
|19:20|A clip of 90 s with sound from the laptop channel.|
|20:00|Six questions with the handheld.|
|20:30|The host closes at the lectern microphone.|
|21:00|The hall empties. Pack up.|
|21:30|End.|

During the talk the speaker moves between the lectern, the stage centre and the point (14.20, 9.17) under a loudspeaker, 3 to 8 minutes in each place, by a seeded draw.

**Waiting.** E on the clipboard offers “Watch until the next cue”. It uses the game clock's skip and stops 60 s before the next cue, 5 minutes before a pack dies or a laptop sleeps, or 5 s before a speaker leaves the picture or a cable trips someone. It is refused while a mistake is active, another skip runs, or the player is held, hurt or on another duty. The player is still paid. An evening should take 15 to 25 minutes of play, chosen.

A time of day chosen in the conditions menu stops the clock, so no cue would come. The clipboard then says “The clock is stopped” and offers live time or the same wait, which starts it again.

**Assignments.** Perimeter has nine: sound check, picture, stream, host, talk, clip, questions, close and packing up. A campus talk has no clip, and a stream only if booked. The kit gives 100 when nothing went wrong, 50 when every mistake was put right, and 0 when it was given up or stayed wrong.

* Sound check is right when, at doors, each booked microphone has been heard for 3 s with M from −18 to −12, the seats rule met and every L below −3.
* Picture is right when, at doors, slides were shown, the laptop is plugged in and the fit is good.
* Stream is right when a test passed and the stream is live by the first cue. Going live up to 120 s late is a mistake put right.
* Anything not right at doors may be put right within 15 minutes, for 50.
* Packing up is right when both packs are off and in the drawer, the stream has ended, console and projector are off, and portable gear is on the cart.

**Mistakes during a cue**, each counted once each time:

1. The person speaking, or the clip, is not heard well for more than 3 s in a row.
2. A howl above 75 dB at any seat lasts more than 1 s.
3. The screen shows the wrong thing for more than 5 s.
4. On the stream, the speaker's head is out of the picture for more than 10 s, the sound silent or broken up for more than 5 s, or no slides shown in the talk for more than 120 s.
5. Private talk goes out for more than 3 s.

A mistake is put right when it stops. If one lasts 60 s the lead fixes it and that cue scores 0. All limits are chosen. A cause outside the player's control, such as a power cut, is not a mistake.

**What people do.** People in seats below 60 dB lean forward and cup an ear, and after 3 s the person on stage says “Is this on?”. Above 75 dB people wince and cover their ears within 0.4 s. After a talk with no mistake the speaker thanks the player.

**Who they are.** The lead, host, speaker and questioners are bodies made by this item. Ordinary conversation cannot reach them, so E on them goes to this item's own actions. The residents service gives each site and role a lasting identity.

## States and edge cases

The desk is off, on, checked after a right sound check, live from the first cue, or packed. A channel is open when the console is on, its mute is off, the fader is not off, and its microphone is switched on with power.

One hand action at a time, with this timeline for a held control:

* Press captures the control under the crosshair. Out of reach, the hand does not move. A second press while holding is ignored.
* Contact comes after 0.300 or 0.100 s. Earlier mouse movement is ignored. From now on it changes the value, and the sound in the same update.
* Release frees the hand after 0.100 s. Before contact nothing changes, and after it the value stays.
* A move key releases the control where it is and the step begins in the same update.
* If the console loses power, the hand withdraws and the value stays.

**Hits and falls.** If the player is struck, physics takes the body, a held control is released, and a carried thing falls. A microphone that falls while live gives a thump of 0.15 s. If the speaker or a questioner is hurt or runs away, the cue ends without a grade.

**Trouble by the player.** The player may turn everything up or speak into the handheld. If they attack someone or steal gear, the lead ends the shift through work-shifts-and-pay. Off duty the console still works when no event is booked. During an event a lead who sees a hand on it asks the player to step away, and after 10 s switches the desk off and refuses them for 15 minutes, both chosen. The game has no security service to call.

The lead must really see it, so ask perception about the player's moving hand. Rails count as walls and indoor light can read 0. In the dark, motion is seen only within 4 and up to 55 degrees to the side. So from doors on the lead stands in the rear cross aisle within 4 of the desk, facing it, and goes to the stage only for a cue.

**Walls, doors and floors.** Controls, clips and hand-overs need a clear line. The wireless link ignores walls within its 60.

**Power.** In a power cut the console, projector, loudspeakers and stream stop. The laptop goes on with its battery. All settings return with the power. The stream needs Go live again.

**Lateness and leaving.** If the player is late or leaves the hall, the lead does what is due. Work before sign in is not graded, and work abandoned scores 0. The duty area includes the lobby and ramps.

**A cancelled or moved event.** Cancelled before the shift, there is no offer. Cancelled during it, packing up is the last assignment. Cues follow new times.

**Loading.** Cues, batteries and laptops use instants, so they pass through a skip, and through an unloaded hall without picture or sound. A half-made carry goes back to its last place.

**Failure.** The game starts with sound off, and then no audio cue, trace or subtitle exists. A refused audio slot gives no subtitle either. So nothing else may wait for audio. For a missing voice take, play a wordless murmur of the line's length and stress. If the stream picture cannot be made, the page shows an outline sketch with the speaker as a mark. A late answer from an earlier start is dropped by its serial number.

**Startup.** A Thing that throws in `setup`, or names a missing Thing in `requires`, stops the whole game and map. So leave unbuilt owners out of `requires`, and close only a site whose data is bad. A provider that throws while being asked for offers is removed until restart, so catch there too.

**Touch and hearing.** On touch, a drag that starts on a control moves it at the same rate per CSS pixel. Everything heard is also shown, with sound on or off: the lamp, the spike, the meters, and each spoken line as a notice, with “(faint)” before a line below 60 dB and “[whistling]” for a howl.

## Interfaces

### Files

Put the Thing in `src/things/job-conference-av-tech/`, with `thing.ts`, `index.ts` and separate files for the sound model (free of three.js), desk, picture, stream, portable rig, cues, sites and test driver, beside `sites.json` and `bookings.json`. Blender sources go in `tools/things/job-conference-av-tech/` and exports in `public/assets/things/job-conference-av-tech/`. New visible text goes in `src/things/localized-text-system/messages.ts`.

### Services that exist today

List each Thing used in `requires`, because `ctx.get` returns only those.

* events-calendar: `list`, `get` and `subscribe` for series `event-perimeter-public-lecture` at site `perimeter`. `register` can only change rows that exist, so other bookings live in `bookings.json`.
* game-clock: `skip({owner,id,reason,untilMs})`, with a new `id` each time. It throws when busy and does not check custody or duty, so check those first. `participate` gives boundaries `{id,instant,kind}`, and kind `interrupt` stops a skip.
* audio-system: `register(owner,key,{asset,point,bus,gain,r,R,…})` and the handle's `setGain`. For each loudspeaker use r 4 and R 64, as the public address route does, and a `point` with `shell`. The howl and tail are an `instrument` asset on the effects bus.
* voice-pipeline: today `connect` refuses this item, `pa` plays from one leading loudspeaker only, and there are no level reader and no recorded takes. So play the murmur through this item's own two audio handles. When takes exist, add `['pa']` for this item to `src/things/voice-pipeline/consumers.ts`, give `receivers()` the same `shell`, and ask its owner for the rest.
* interaction-arbitration: a held control needs two `primary` offers, one on the control with its `space`, and one `self` offer for the held item or `'fists'` with a priority above the punch's 0, shown only while the crosshair is on a control. Keep `aim` and `revision` the same during a hold, or the press is cancelled.
* `ctx.city.notify(text)` for spoken lines and `[whistling]`, shown for 4 s. subtitles-and-captions shows a line only when an audio cue is admitted.
* perception: `probe(pose,{world:'waterloo',revision:0,actor:'player',points})` with one point of role `hand` and detail `motion`, for the lead.
* resident-model: `commit(producer,serial,expected,changes,initiator)`. The change is `{kind:'observation',id,subject,actor,source,channel:'hearing',event,place,outcome,objects:[]}` with every string filled. The serial rises by one. Read each resident's revision just before every commit, or the answer is `stale`.
* residents: `role(namespace,slot,name,duty)` for the lead, host, speaker and questioners, drawn with `new Person(model,n).resident([…])` from `src/people.ts`.
* held-props-and-grips and character-animation for hands, inventory-and-ownership for gear, physics-and-ragdoll for falling loudspeakers.

### Services with a spec and no code

* [work-task-kit](work-task-kit.md): `register('job-conference-av-tech',revision,provider)` for carry, prepare, route, inspect and terminal steps, and `registerSpecialist('job-conference-av-tech','console',provider)` for held controls. The kit alone sends the graded result.
* [work-shifts-and-pay](work-shifts-and-pay.md): `current`, `subscribe`, and the commands `assign`, `result`, `leave`, `resume` and `close`. Ask for one assignment for each row of the shift, with a freshly read revision each time.
* [job-catalogue](job-catalogue.md): `forActivity('job-conference-av-tech')`, `get`, `tasks` and `qualify`. The real job asks for a college programme or experience. Accept a first shift with the lead too, chosen.
* [lecture-hall-kit](lecture-hall-kit.md): `describeHall(layout)` for seats, screen, lectern and power groups, and `openHall(...)` with `command` for power, source and mute. Ask its owner to add loudspeaker positions and axes.
* [phone-in-hand](phone-in-hand.md) for the Phone source. Until it exists the key is absent.
* [third-person-camera](third-person-camera.md) for the work view. Until it exists, add one view beside the table view in `src/camera.ts`, limited by `physics.cameraLimit` and `viewCast`.

### What this item offers

Export `EventAV` with:

* `sites()` and `read(siteId)`, which gives power, channels, M, L, lamp, source, stream state and cue.
* `level(siteId,point)`, the dB SPL now.
* `registerSite(site)`, which returns a removal function. A hotel's owner calls it with a ballroom's outline, height, seats, stage, aisles, screen, sockets, cart place and duty area.
* `subscribe(filter,listener)` with `heard`, `inaudible`, `howl`, `picture`, `live`, `private` and `cue` events, each sent once after the change. Catch what a listener throws.

event-perimeter-public-lecture, not built, owns the queue, the audience and visitors' questions. It should read `level` and `howl`. When installed it alone decides how the audience reacts.

### While other parts are missing

Build each part as a factory with typed inputs. So that every milestone can be reached in normal play, anyone may use the Perimeter desk when no event is booked, with Odile on stage to speak on request. Work is offered only when the kit, shifts and catalogue all exist. Until then the evening runs from the test driver and pays nothing.

The theatre already draws 23 seated patrons, who are the audience. When event-perimeter-public-lecture is missing, add free residents from the front rows back, inside the present limits of 26 drawn people on a phone and 43 on a laptop, less those reserved.

### Existing code

* `presentation()` in `src/lecture.ts` returns nothing today and makes its canvas at the first press. Make it return `source(kind)`, `next()`, `mute(on)` and `canvas`, and pass this through `projection()` in `src/theatre.ts`. `source` must make the canvas itself, and first lower a roll-down screen (`roller` in `src/lecture-screen.ts`, as in RCH 103). Keep the “Start presentation” action, its label keys and its reach of 2.211, but hide it while a booked event is live.
* `src/perimeter-theatre.ts`: `theatre()` runs for both levels and returns early for the upper one. Add the shelf in the upper-level branch before that return. Move the standing patron to (14.55, 7.906). While a speaker or the lead is on stage hide that patron, never remove them, because crowd IDs come from the place in the list: add an optional `hidden` test to the record and skip it in `src/crowd.ts` and `src/things/perception/population.ts`. Keep all seats, rays, loudspeakers, booth windows and lights.
* `src/input.ts`: add a hook that gives a held control the movement of `Controls.relative`, the canvas wheel and the touch drag before the camera takes it.
* `src/main.ts`: add a getter for `walk.avQA`.
* Keep the slides of `talk()` in `src/public-lecture.ts` and of `present()`.
* Run `tests/perimeter.test.mjs`, which expects 205 seats, 1,845 rays with 0 obscured and the lectern's three labels in order, `tests/west-grebel.test.mjs`, `tests/eng-physics.test.mjs`, `tests/rooms.test.mjs` and `tests/places.test.mjs`. Bake both levels again with `node tools/lightmaps.mjs`, which writes `public/assets/lights/240741299_1.webp` and `_2.webp`. A player inside the shelf when it loads moves to the operator's place.

### Save

Save version 1. For each used site keep the 18 control values, mutes, switches, cell charges as instants, sources, stream state, camera angles, portable gear, cable runs, taped crossings, cue list with results, the seed and pending serials. If `accepts` returns false for a stored record, the host ignores every later save from this item. So let it check only for a plain object with a site list and test each site in `setup`. A value that is not a finite number (JSON turns NaN into null) or is out of range goes to its start value and is noted in a `rejected` list. A saved howl waits for the next word. Call `checkpoint()` when a held control is released, a cue ends or gear is set down.

## Coverage

* **Perimeter Institute theatre**, 205 seats, with a stream. Every lecture in the events calendar, 10 dates in each year. Milestones 1 to 3.
* **Colloquia**, 16:00 to 17:00, without a stream. The four dates of autumn 2026 stay in `bookings.json` for tests. From 2027, inferred from their pattern, each second Thursday in RCH 101 and each fourth in PHY 150, in January to March and September to November. The first are 14 and 28 January 2027. Skip 11 February, the Grebel evening. Milestone 4.
* **Great Hall**, 11 February 2027, with the portable loudspeakers and projector, because the ceiling projector is out for repair that evening, chosen. Milestone 4.
* **Weekly campus bookings.** One guest talk each Tuesday from 16:00 to 17:00, except from 24 December to 2 January, chosen and labelled as inferred. The hall is number (23 × n) mod 60 below, with n the whole weeks since Tuesday 6 January 2026. Talks with an odd n have a stream. Milestone 5.
* **Hotel ballrooms.** The second and fourth Tuesday of each month, 09:00 to 10:30, chosen, turning through the registered ballrooms. None exists today. Milestone 5 supplies the bookings and one test room.

The 60 halls, numbered from 0 in this fixed order, have a presentation control and about 100 seats or more in the game:

STC 1012, 0010, 0020, 0040, 0050, 0060. M3 1006. AL 113, 116. RCH 101, 103, 105, 110, 112, 301, 302, 307. EXP 1689. DC 1350, 1351. OPT 347, 1129. B1 271. E7 1427, 2409, 3343, 3353, 4043, 4053, 4417, 5343, 5353. MC 1085, 2017, 2054, 2065, 2066, 4020, 4021, 4045, 4059, 4061. CPH 1346. PAS 2083. EIT 1015. EV3 1408. SJ2 1002. QNC 1502, 2502. DWE 1501, 3522. UTD Alumni Hall. E5 3101, 3102. PHY 145. NH 3407. SJ2 1004. RCH 211. UTD lecture hall. QNC 0101.

In the layout data E7 is `PSE` and EXP is `HLTH`.

I put the formula through 123 rooms with 60 or more seats, with the lapel at the present control, M = −15 and 66 dB at the quietest seat. Seats drawn on two floors may be counted twice. The loudest seat was at most 5.4 dB above the quietest. The first L ran from −1.2 to +8.2, and the worst needs a cut of 11.3 dB. PHY 150 has 63 seats. Its control is 0.5 from a loudspeaker, where the first L is +5.3, so the speaker stands at room (−79.8, 198.7), 2.26 from the nearest, where it is −0.5.

## Art direction

Everything is a plain working object with no maker's name. Sizes are in millimetres.

|Object|Size|Look|Triangles|
|---|---|---|---|
|Console|460×360×90|Dark grey painted steel, white faders, 14 mm knobs, scuffed front edge, handwritten names on tape|7,000|
|Console screen|180×60|96 thin bars on black, three orange notches|2|
|Laptop|340×230×18|Grey plastic, worn palm rest|1,500|
|Lapel pack|64×90×22|Black, green light, three bars, thin 1.2 m cable to a clip of 8|900|
|Handheld|250 long, head 50|Dark body, steel mesh with one dent|1,200|
|Camera on mast|160×150×170|White shell that turns, red light when live|2,500|
|Loudspeaker|330×560×320|Textured black paint, steel grille, corner chips|2,000|
|Stand|2,000 high, foot radius 450|Black tube, three legs, one pin|900|
|Projector|433×559×137, as in lecture-hall-kit|White shell, lens glow|3,000|
|Cart|750×550×900|Black cases, rubber wheels|2,500|
|Cable|9 thick|Matt black, slack curves, 50 wide grey tape|2,000 for all runs|

Use one 2,048 px colour atlas, one 1,024 px normal map and one 1,024 px map for roughness, metal and shade, in KTX2: 8.4 MB at 1 byte per pixel with mip levels. The console screen of 512×256 and the stream picture add 1.2 MB, so allow 12.

The equipment's budget is 18 draw calls, 30,000 triangles and 12 MB on the laptop, and 12 calls, 20,000 triangles and 6 MB on the phone, with half-size maps and half the triangles for portable pieces. A whole portable site has 26,400 triangles, or 19,750 on the phone. These limits are chosen and unmeasured, and sit inside the first shares for one item in [performance-budget](performance-budget.md). Bodies are extra. Measure one before Milestone 3 fixes how many appear at once.

The stream picture draws the hall a second time at 320×180, twice a second, only while the Stream page is open, the laptop is in view and the player is within 2. Those frames, 3.3 percent at 60 a second, break an item's first share of 1 ms, so give the picture its own row in the budget. Milestone 2 must first measure the hall's own draw calls and the time of one such picture. The limit of 6 ms on the Mac mini is chosen. If it costs more, draw once a second. Grading uses positions and never the picture.

Beyond 8 from the camera the console, laptop and pack become simple boxes with the same colours and lights. Render the console beside the approved food-and-drink-items cone.

Sounds are a soft click for keys, a pop when a pack is switched on with its channel open, a sine with a slight second harmonic for the howl, and a faint hiss.

## Milestones

```json
[
  {"title":"Set up the sound at the Perimeter theatre","goal":"Fit the shelf, console, three microphones, loudness and ringing model, held controls with their input hook, meters and lamp, open the desk to anyone with Odile on stage, and run a full sound check through a test driver."},
  {"title":"Fill the screen and send the stream","goal":"Measure one extra drawing of the hall, then add picture sources, the laptop and its power, the camera and the stream page at Perimeter."},
  {"title":"Work a whole public lecture","goal":"Bind cues, questions, audience, waiting, batteries, mistakes, the lead, grading, interruption and saves to one evening from the events calendar, with offers and pay once the kit, shifts and catalogue exist."},
  {"title":"Take a portable rig to Grebel and work the physics halls","goal":"Add the portable loudspeakers, cables, tape and projector in the Great Hall, and run the colloquia in RCH 101 and PHY 150, with loudspeakers added in PHY 150."},
  {"title":"Open the job in every hall and ballroom","goal":"Load all 60 campus halls and weekly bookings, add missing loudspeakers, accept ballrooms through registerSite, and hold the detail and cost limits."}
]
```

## Acceptance checks

### Setup for every check

None of this driver exists yet. Milestone 1 supplies it as `walk.avQA`, loopback only, around the production code, and registers it with `registerCapture('job-conference-av-tech',…)`. It has `reset(site,seed)`, `modes(list)`, `talker(place,dB)`, `clip(distance)`, `set(control,value)`, `mic(name,state)`, `drag(control,pixels,seconds)`, `level(point)`, `heard()`, `read()`, `trace()`, `camera(name)`, `detail(level)` and `stop()`. Milestone 2 adds `source(kind)`, `frame(pan,tilt,zoom)`, `comments()` and `wait(instant)`. Milestone 3 adds `shift(date)`, `cue(name)`, `path(list)`, `charge(name,minutes)`, `question(row,seat,distance)`, `fault(service,kind)` and `reload(edit)`. Milestone 4 adds `place(item,point,yaw)`, `cable(points)` and `step(draw)`. It forces inputs, and never a level, a loop or a grade.

Run on the Apple silicon Mac mini with a new view build from `tools/build.mjs`, an empty browser profile and `?qa`. The capture case has a 640×360 viewport at scale 1, `when: 2027-01-13T17:00:00-05:00`, `seed: 41`, `sky: Clear`, `level: "2"` at the desk or `"1"` on the stage, and fixtures under `fixtures["job-conference-av-tech"]`. Its `wait` list names game, fonts, terrain, pose and `job-conference-av-tech/ready`, which this item raises when hall and light maps are in. Step at 1/60 s.

What the harness changes:

* It mutes the browser, and the game's sound is off anyway. So every level, tone, lamp and time below is this item's own value from `read()`, `level()`, `heard()` or `trace()`. `heard()` is the voice's gain at the player's ears.
* It holds the game clock still, and one case lasts at most an hour. So checks that cross minutes use `charge()` or `wait(instant)`, which calls the clock's `skip` and starts it again. For shorter times call `walk.clockQA.unpin()` first.
* It fails on a page navigation. `reload(edit)` therefore calls `walk.things.stop()`, edits `localStorage['waterloo.thing.1.job-conference-av-tech']`, awaits `walk.things.restart()` and sets the fixtures again.
* It replaces `performance.now`, so costs are measured outside it.

Unless stated, force the pitches 315, 800 and 2,000 Hz with boosts of +6, +10 and +8 dB, put a 65 dB talker at the lectern with the lapel switched on at 0.25, and put the player at the operator's place, world (1176.250, 515.647), height 0.695, facing west. The normal view is the player's camera. The wide view is a fixed camera at room (16.4, −1.4), world (1163.084, 509.921), 2.4 above the stage floor, looking at the shelf 1.2 above the rear floor. Traced in the drawn mesh, its lines to shelf, console and operator are clear. Levels may differ by 0.1 dB and times by one step.

### Checks

1. **Milestone 1, the way in and the room.** Walk from the upper south door to the operator's place, on to the north door, and down each ramp to the stage. Walk at the shelf from behind for 1 s and expect the body's centre to stop at x 29.40 ± 0.01. Console, laptop and clipboard are accepted at 0.67, 0.61 and 0.76 m. Capture both views. With the shelf in place, `tests/perimeter.test.mjs` still gives 205 seats, 1,845 rays, 0 obscured.

2. **Milestone 1, one clean sound check.** From 0.000 s press E on the console. At 1.000 s hold the lapel trim and drag up 180 pixels, contact at 1.300, release at 2.300. At 2.400 hold the lapel fader, contact at 2.500, and drag from off through −40 up to −7.6 dB, which is 324 pixels, release at 4.500. Expect trim 18.0, M = −14.96 and S = 77.44, 66.0 dB at the quietest seat and 67.1 at the loudest, L = −0.51 at 800 Hz, a tail of 1.74 s ± 0.05 after the talker stops, the lamp lit and one spike at 800 Hz on the console's screen.

3. **Milestone 1, ringing it out.** Continue from check 2. Set the second cut to 800 Hz and −6 dB. Expect −6.51 at 800 Hz, and −2.51 at 2,000 Hz as the new highest, so the lamp stays lit. Set the third cut to 2,000 Hz and −2 dB. Expect −4.51 there and at 315 Hz, and the lamp out. Move the second cut to 800 × 2^0.125 = 872 Hz and expect half its effect, −3.51. At 951 Hz, 0.25 octaves away, expect −0.51 and the lamp lit.

4. **Milestone 1, the howl.** With no cuts, raise the lapel fader to −7.3. L is −0.21, so expect a tail and no growth. At −6.8, L is +0.29 and the tone grows by 20 dB/s. At −1.6, L is 5.49, which gives 371 dB/s, held to 200, so it goes from 30 to 95 dB in 0.325 s. Mute and expect silence 0.200 s later. Set all three cuts to −12 dB at their pitches and the fader to +2.4. L is −2.51, the quietest seat gets 76.0, and people cover their ears within 0.4 s.

5. **Milestone 1, where the microphone is.** At fader −7.6, with trim set each time for M = −14.96, clip the lapel at 0.15, 0.25 and 0.40. Expect first L of −4.95, −0.51 and +3.57. With the lapel at 0.25 and the lectern microphone at trim 26.1, expect 3.86 for the lectern alone and 5.21 for both. With cuts of 8.3 at 800, 6.3 at 2,000 and 4.3 at 315 Hz expect −3.1 at all three. Give the handheld, raised 45 degrees, to a 62 dB talker in row 1 at 0.08 with trim 11.1 and expect M = −15.0 and L = −12.5 ± 0.3. At 0.40 expect M = −28.9 and 52.1 dB at the quietest seat. Raise the trim to 25.0 and expect L = +1.4 ± 0.3.

6. **Milestone 1, hands and keys.** Release a fader 0.250 s after the press and expect no change and a free hand at 0.350 s. Press W during a drag: the value stays and the body moves in the next step. Press a second control within 1.0 s and expect contact after 0.100 s, and after 1.1 s expect 0.300 s. Drag 50 pixels beyond +10 dB and expect +10.0. Switch off during a drag and expect a free hand and the same value. The look does not turn while a control is held, and turns by 0.004 rad per pixel after release. With the crosshair off the console, left click still punches.

7. **Milestone 1, hear it by walking.** With the voice at 66 dB, walk from the operator's place down the ramp to the front row and across to under the north loudspeaker. Each second, `level()` must equal the formula at the head within 0.1 dB. `heard()` must change by at most 1 dB between two frames, also at row 1, where today's occlusion would cut it by 12 dB at once. Walk out through the upper door and expect it to fade over 1.0. Then walk it again outside the harness with sound on and listen for a jump.

8. **Milestone 2, the picture.** Choose Test grid, then Slides and Off. Expect each on the wall in the same update, though nobody has pressed “Start presentation”. The Phone key is absent until phone-in-hand exists, and then passes the same test. Leave the laptop unplugged from 17:00 and `wait` to 17:39:55. Expect the amber light, then “No signal” at 17:40:00. Plug it in from 17:41 and expect slides within one step. With no event booked, the lectern still goes through Start, Next, Next and End.

9. **Milestone 2, framing.** Set the camera to 11 degrees with the talker at the lectern. Expect a distance of 15.97 and a height share of 0.52 ± 0.01. At 16 and 25.4 degrees expect 0.36 and 0.22, which is too small. At 11, walk the talker to the stage centre, 3.43 to the side, and expect the head to leave the picture. Pan by 13.4 degrees and expect it back. No head in the last row covers the talker.

10. **Milestone 2, going live and losing it.** Press Test with the lapel at M = −15 and good framing. Expect green after 10 s. With every channel muted expect “no sound”. Go live. Set M to −35 for 10 s and expect a comment about no sound 20 s after it began. Set M to −4 and expect one about loud sound. Throw inside the picture's drawing and expect the sketch, the same values from `read()` and the rest of the game running. A late picture from an earlier start is dropped.

11. **Milestone 3, a clean evening.** Force the shift on 13 January 2027 and the event `event-perimeter-public-lecture.2027-01-13.perimeter.main`, with full packs and a speaker who stays at the lectern. Use the inputs of checks 2, 3, 8, 9 and 10, and the clipboard's wait between them. Expect stops at 18:59, 19:04, 19:19, 19:59 and 20:29, nine grades of 100 in `read()`, thanks from the speaker, no offer and no pay. When the kit, shifts and catalogue are built, run it from an accepted offer and expect nine results, 4.5 paid hours and 15,215 cents gross.

12. **Milestone 3, mistakes.** Repeat. Mute the lectern microphone for 5 s of the host's words and then open it. Expect “Is this on?” after 3 s, leaning people, and 50. Leave the speaker out of the picture for the last 15 minutes of the talk. After 60 s the lead frames the shot, and the talk scores 0. Expect a mean of 750 ÷ 9 = 83.3. In a third run a howl of 0.9 s makes no mistake and one of 1.1 s makes one. In a fourth, off duty, move a fader during the talk with the lead 3 m away and facing the desk. Expect the request, then the desk off after 10 s and refused for 15 minutes. With the lead facing the stage expect neither.

13. **Milestone 3, questions.** Force six questions, at rows 1, 4, 7, 10, 13 and 7, two of them at 0.40. Carry the handheld to each row's end. For a person five seats in, expect it in their hand 5.0 s after the first hand-over. For the two at the chest expect notices marked “(faint)” until the player says “A little closer, please”, then plain ones 0.8 s later. Expect no howl while the lectern is muted. Force a private line on the open lapel in the lobby before 19:00. Expect the hall to hear it, laughter, one `private` event and one mistake if it lasts more than 3 s. Expect one `hearing` observation for each hearer with a resident record and nothing new in reputation-and-gossip.

14. **Milestone 3, waiting, power and saves.** Give the lapel pack 40 minutes at 19:05 and choose to wait. Expect a stop at 19:19:00 for the clip, and then at 19:40:00, since the pack dies at 19:45:00. Swap the cell by 19:44 and expect no mistake. Repeat without the swap, `wait` to 19:44:55 and expect silence at 19:45:00 and a mistake 3 s later. Choose a time in the conditions menu and expect “The clock is stopped” and a wait that still works. Call `reload()` during a drag, a clip, a howl and a skip. Expect the last released values, the pack in the hand, silence until the next word and the same cue. With null, 99 dB or a fourth cut in the save expect start values, a note and later saves still written. With every storage write failing, play goes on. A power cut of 20 s makes no mistake.

15. **Milestone 4, loudspeakers at Grebel.** Set `when: 2027-02-11T17:30:00-05:00`. Put the player at world (−211.095, 405.562), height 0.854, and the wide camera at world (−211.927, 400.025), 2.4 above the floor, looking at the lectern at (−196.86, 400.01), 1.2 above it. Put the talker at world (−197.949, 400.175). Give the lapel M = −15 and set the fader for 66 dB at the quietest seat. For the three rows of the Great Hall table expect faders of −9.7, −9.7 and −6.5 and the table's loudest seats and first L, each ± 0.1, with the talker there and at (−197.628, 398.279). All five stands fit their 0.45 circle. A stand is refused on a chair and in a wall. Run a person into one at 2.0 and 3.0 m/s. Only the second knocks it over, and both bodies move.

16. **Milestone 4, cable and projector.** Lay a run across the centre aisle and force the step draw to 0.02. Below the chance of 1 in 40, or 0.025, expect a stumble, a loose plug and a silent loudspeaker. At 0.03 expect none. Tape it and expect none at 0.02. The player never stumbles there. Put the projector at world (−200.049, 403.963), 5.213 from the screen, which is 3.477 wide. At a ratio of 1.50 the picture is 3.475 wide and the fit 1.00. At 1.60 it is 3.258 wide and the fit is (3.258 ÷ 3.477)² = 0.88, which fails. Turned by 2 degrees, expect a side ratio of 1.024, and a pass after 2 degrees of keystone.

17. **Milestone 4, the physics halls.** Force the shifts of 14 January 2027 in RCH 101 and 28 January 2027 in PHY 150, 15:00 to 17:30, with the speaker at the present control. Expect faders for 66 dB of −7.0 and −12.8 and first L of +1.9 and +5.3, each ± 0.3 because the kit's seat list may differ from mine. Ring out both. In PHY 150 expect two added loudspeakers, move the speaker to room (−79.8, 198.7) and expect −0.5. With pay built, expect 8,453 cents for each.

18. **Milestone 5, every hall, the ballroom, detail and cost.** Run the site script and quote its output. Expect 63 sites: 60 halls, Perimeter, the Great Hall and PHY 150. Each has a clear desk place and one pair of loudspeakers, and with a lapel set for 66 dB, cuts within 12 dB that put every L below −3, and no seat above 75. For 12 January 2027, n is 53 and 1,219 mod 60 is 19, so expect DC 1351 with a stream. For 13 October 2026, n is 40 and 920 mod 60 is 20, so expect OPT 347 without one. Register a test ballroom of 19.81×13.11×3.66 with 300 chairs, a screen of 3.048×1.715 and a projector 4.572 away. Expect V = 950, a first booking on the second Tuesday, and with pay built 15,215 cents. Remove it during a shift and expect an approved close. With no ballroom expect no hotel offer. Capture `detail('full')` and `detail('reduced')` at Perimeter from 8 m. The mean difference is at most 2 of 255 per channel, and at most 0.5 percent of pixels differ by more than 24, both chosen. Outside the harness, against the hall before the build and without bodies, expect the budget's draw calls and triangles or fewer. With the Stream page open, expect at most 6 ms for a picture at the 95th percentile of 300, or the slower rate.

## Out of scope

* The queue, tickets, seating and visitors' questions belong to event-perimeter-public-lecture.
* Seats, lecterns, screens and fixed projectors belong to lecture-hall-kit, and broken classroom equipment to job-it-help-desk.
* Festival stages and lighting belong to stage-and-event-rigs and job-event-staff.
* Ballroom interiors belong to delta-waterloo-hotel, walper-hotel, kitchener-hotels and hotels-and-motels.
* Recording belongs to radio-and-recording-studios, and the player's own channel to hobby-content-creation.
* Wages, raises and dismissal belong to work-shifts-and-pay and careers-and-promotion.
