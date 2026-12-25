# Claw machines, photo booths and jukeboxes

## Summary

The player and residents can use three kinds of coin-operated machine in arcades, bars, malls and cinemas. A claw machine is a glass cabinet of solid plush prizes that are gripped, slip, fall and become real belongings. A photo booth takes four pictures of whoever is inside and prints two strips. A jukebox plays original tracks to the whole room from a shared queue. Residents pay under the same rules, cheer a near miss, and dance to or complain about a song. The 52 cabinets at UniClaw and the jukeboxes at Mel's Diner and Molly Bloom's already stand on the map and are converted first.

## References

All sources were consulted on 23 December 2026, and search excerpts were not opened. The drafting computer cannot play video, so no footage was watched or timed. Every feel value below is marked "chosen", or comes from shipped code or a named page.

- [UniClaw](https://www.uniclaw.ca/), copyright 2026. Take the plush-only stock and staff who cheer wins. Search excerpts for its [Waterloo page](https://www.uniclaw.ca/waterloo) and a [Corner listing](https://www.corner.inc/place/p2bCsRNXqHXd) give over 50 machines and the hours used below. The landmark-register `city.json` holds the same hours for weekdays and weekends.
- [Mapcarta entry W1286020912](https://mapcarta.com/W1286020912), undated. It confirms the tenant ID used in the game.
- [Claw crane user manual, Made For Arcade](https://madeforarcade.com/manual/claw-skill-crane-machine-user-manual/), 23 June 2026. A strong grip is followed by a weaker one, which gives a "higher drop chance during transport". Take both grips, but not the payout ratio it also describes.
- [Betson crane manual](https://www.betson.com/wp-content/uploads/2017/09/Crane-Manual-201703.pdf), 2017 by its address, search excerpt. Play time is 5 to 60 seconds, and 20 on some versions. Take 20 seconds.
- [Claw machine, Wikipedia](https://en.wikipedia.org/wiki/Claw_machine), last edited 23 November 2026. Take several attempts per payment and an outcome decided by aim.
- [31-inch claw machine, CandyMachines](https://candymachines.com/make-it-happen-claw-machine-31-inches-2-year-warranty), prizes of 8 to 12 inches, and the [Andamiro Crazy Toy listing](https://www.gameroomguys.com/Andamiro-Crazy-Toy-Claw-Crane-Machine-31), plush of 4 to 9 inches. Both are search excerpts. Take the prize sizes.
- [UFO Catcher guide for Yakuza: Like a Dragon, Samurai Gamers](https://samurai-gamers.com/yakuza-like-a-dragon/ufo-catcher-mini-game-guide/), 18 February 2021. The player aims at the centre of the doll. A search excerpt of a GameFAQs guide gives three attempts per payment and prizes nudged toward the hole. Take all three.
- [Photo booth, Yakuza Kiwami guide on GameFAQs](https://gamefaqs.gamespot.com/ps4/181171-yakuza-kiwami/faqs/75194/photo-booth), search excerpt. Take the free choice of pose up to the flash, alone or with a companion.
- [Photo booth, Wikipedia](https://en.wikipedia.org/wiki/Photo_booth), last edited 26 November 2026. Take four pictures on a strip.
- [Photo booth poses, TryPhotoBooth](https://tryphotobooth.com/blog/photo-booth-poses), search excerpt. There are 3 to 5 seconds between shots. Take 4 seconds.
- [Photoma photo booth, PrimeTime Amusements](https://primetimeamusements.com/product/photoma-photo-booth/), search excerpt. Take the 83 × 32 × 70 inch booth, 2 × 6 inch strips and a 15 second print.
- [TouchTunes jukeboxes](https://www.touchtunes.com/business/jukeboxes), undated. Take the shared queue, without its paid jump to the front.
- [Jukebox bar etiquette, The Takeout](https://www.thetakeout.com/2074396/jukebox-bar-etiquette-to-follow/), 13 January 2026. Take at most five songs per patron, dislike of repeats, and staff who override songs.
- Shipped code: `src/city-arcade.ts`, `src/city-diner.ts`, `src/shops-east.ts`, `src/close-view.ts`, `src/crowd.ts` and `tests/city-retail.test.mjs`.

## Player experience

**Claw machine.** You see plush animals heaped behind lit glass, a chrome claw and a small display that reads "$2.00". You press E. Coins drop, the display changes to three lamps and 20 seconds, and the view eases close to the glass. The movement keys drive the claw while held, and it coasts a little when released. Moving the mouse leans your head, which is how you judge depth. You click. The claw drops, closes and lifts. A well-centred bear rides to the chute and thumps into the hatch. A badly centred bear tilts out of the fingers halfway, falls on the pile and rolls closer to the chute. Somebody behind you goes "ohh" and claps you on.

You press E to step back, and E again at the hatch to take the prize. You can carry it, bag it, leave it on a table or hand it to someone.

**Photo booth.** You draw the curtain, sit down and click to pay. A friend sits beside you, and others can crouch in front or lean in. A screen shows what the camera sees. A light counts down and flashes four times. You click again to change pose and move the mouse to turn your head. Whatever is happening at the flash is the picture, even half a pose change or an empty bench. Two strips then drop into the slot outside, one for you and one for your friend.

**Jukebox.** You press E at the jukebox and look over 12 title cards. You click a card, a coin drops and the song joins the queue. When it starts, the whole room hears it from the machine. One person gets up and dances, a few nod, someone groans. Play it three times and people object, and staff may skip it and return your coin.

**Good and bad versions.** In a good version, every loss is visibly explained and the pile keeps the result of every drop. In a bad one, a prize detaches for no visible reason or passes through its neighbours. Good jukebox music is further along when you return. Bad music restarts when you walk in, or everybody reacts at once.

## Behaviour and numbers

### Shared rules

| Rule | Value | Source |
|---|---|---|
| Claw price | 200 cents for 3 drops | Attempts from the guide excerpt, price chosen |
| Booth price | 500 cents for 4 pictures and 2 strips | Chosen, because it always gives something |
| Jukebox price | 100 cents for one song | Chosen |
| Included tax | 13% inside the price: 23, 58 and 12 cents | Price × 13 ÷ 113, rounded with halves up |
| Interaction radius | 1.706 m claw, 1.655 m Mel's, 1.862 m Molly's, 1.2 m booth curtain | Shipped, except the chosen booth value |

E begins and ends use of a machine. The left mouse button does the machine's main action. No new key is added. On touch, the movement stick moves the claw and the `#primary` button does what a click does. After pointer lock is lost, the first click only takes the pointer back.

A payment is one `economy.transfer` from the user's cash to the venue's till. Only the status `committed` or `duplicate` is a payment, and only then do the coin sound and the credit happen. After `insufficient`, the display blinks the price twice in 0.8 s (chosen), nothing is charged and the player stays free to walk. After `stale` or `busy`, read the accounts again and retry once on the next frame. Any other status shows "OUT OF ORDER".

One person uses a claw machine or jukebox at a time. Meanwhile the prompt is absent and others can watch.

### Claw machine geometry

Use the shipped cabinet: 0.902 m wide, 0.886 m deep and 2.49 m high, with a glass front 0.806 × 1.08 m centred 1.506 m above the floor. In cabinet coordinates, u is to the player's right, v is toward the player and y is up. The shipped model has no side panels, its base is one solid box up to y 0.921, and three plush for each cabinet are baked into the room's batch. Add clear sides, cut the chute and hatch out of the base, and remove the baked plush.

| Part | Value | Source |
|---|---|---|
| Bed surface | y 0.953 m | Shipped |
| Chute opening | 0.26 × 0.26 m, centred at u −0.28, v 0.26 | Chosen to pass the 0.23 m prize |
| Guard around the chute | 0.10 m high, 0.01 m thick | Chosen, low enough to knock a prize over |
| Hatch | u −0.287, y 0.36 m | Shipped |
| Carriage range | u −0.29 to 0.29, v −0.23 to 0.27 | Chosen. With 0.135 m fingers it reaches 0.425 m sideways, inside the 0.43 m side, and v −0.365, inside the back panel at −0.3695. |
| Hub height | 1.723 m raised, 1.113 m lowest | Chosen. Fingers 0.150 m long then end 0.010 m above the bed. |
| Fingers | Three at 120°, radius 0.135 m open and 0.005 m closed | Chosen. Open fingers clear the 0.115 m half-length of the largest prize. |

### Claw machine timeline

All feel values in this table are chosen unless the last column names a source.

| Step | Value | Reason or source |
|---|---|---|
| Camera ease in and out | 0.35 s | Easy to follow without delaying a drop |
| Close camera | Eye at u 0.10, y 1.58, v 1.02, aimed at u 0, y 1.10, v 0, field of view 50° | Shows the bed and chute. The eye is almost inside the head of a player at v 0.98, so hide the player model while it is used. |
| Viewpoint lean | Up to 0.30 m left or right, 1 mm for each pixel of mouse movement | Parallax for depth |
| Aiming clock | 20 s for each drop | Crane manual excerpt |
| Carriage speed | 0.25 m/s on each axis, reached in 0.25 s at 1.0 m/s² | Crosses the bed in about 2.5 s |
| Coast after release | 0.031 m in 0.25 s | 0.25² ÷ (2 × 1.0) |
| Descent | 0.45 m/s over at most 0.61 m, 1.356 s | A miss can be seen coming |
| Closing | 0.35 s | Readable contact |
| Lift | 0.40 m/s, ramps of 0.2 s at 2.0 m/s², 1.725 s for 0.61 m | 0.4 s of ramps cover 0.08 m and 0.53 m takes 1.325 s |
| Return to the chute | 0.25 m/s on each axis at once | Longest is 0.57 ÷ 0.25 + 0.25 = 2.53 s |
| Opening over the chute | 0.30 s | Slightly faster than closing |

**Press.** E pays when there is no credit, or starts at once when credit remains. The clock starts when the camera has arrived. **Hold.** Each held direction moves its axis. Opposite keys cancel. **Release.** The axis brakes at 1.0 m/s². **Click.** The click fixes the drop. A moving carriage brakes first. At zero on the clock the drop happens by itself. **Buffer.** A click during the previous return is ignored, so no drop is wasted. A direction already held when the claw is ready moves it at once. **Cancel.** E leaves during aiming or while the claw moves. A drop in progress finishes without the player. Unused drops stay on the machine. With none left, use ends by itself after the return.

The longest cycle is 1.356 + 0.35 + 1.725 + 2.53 + 0.30 = 6.26 s from the end of braking.

**Contact.** The hub and fingers are driven bodies. In physics-and-ragdoll these have infinite mass and never stop on contact, so sweep each one before every `drive` and end its move at the first hit. The hub stops when it meets a prize top, or at its lowest height. A finger pushes a prize aside until the prize is pressed against a wall, the guard or a neighbour, and then stops. A finger holds a prize when its tip has moved in beneath it. The target is the prize with the most fingers under it, then the smallest offset. When closing ends and at least one finger holds, a fixed joint joins the target to the hub. Give both bodies the same contact point as anchor, because the default anchors are the mass centres and would pull the prize up to the hub.

### Whether a prize stays in the claw

Nothing is drawn at random and there is no payout setting. The grip has a capacity and the prize has a load, both in newtons:

- Capacity = S × (n ÷ 3) × (1 − e²). S is the grip strength, n is the number of fingers holding, and e is the horizontal distance from the hub to the prize's centre of mass when closing starts, divided by half the shorter side of its footprint. Later pushing by the fingers does not change e. If e is 1 or more, the capacity is 0.
- Load = mass × √((9.81 + a)² + h²). Here a is the upward acceleration of the claw and h is its horizontal acceleration.
- S is 2.6 N from the end of closing for 2.2 s, then 1.5 N. All three are chosen, so that the strong grip covers the lift and the first 0.475 s of the return.

Compare the two at every 1/120 s physics step. When the load is greater, remove the joint in that step. The prize keeps its velocity and falls. It may still tumble into the chute, and that is a win.

| Prize | Number in a full bed | Mass | Size (length × width × height) | Lifts up to | Survives the return up to |
|---|---|---|---|---|---|
| Small plush | 5 | 60 g | 110 × 90 × 80 mm | e 0.853, 38 mm | e 0.778, 35 mm |
| Standard plush | 8 | 100 g | 170 × 140 × 130 mm | e 0.739, 52 mm | e 0.585, 41 mm |
| Large gold plush | 1 | 160 g | 230 × 190 × 180 mm | e 0.523, 50 mm | Never at the weak grip |

The masses and counts are chosen. The sizes sit inside the 4 to 12 inch range in the references. The table assumes three fingers and braking on one axis. Worked for the standard prize, the lifting load is 0.100 × 11.81 = 1.181 N, so e = √(1 − 1.181 ÷ 2.6) = 0.739. The return load is 0.100 × √(9.81² + 1.0²) = 0.986 N, so e = √(1 − 0.986 ÷ 1.5) = 0.585.

One finger gives 0.867 N at best, which lifts only the small plush. The large plush weighs 1.570 N, so the 1.5 N grip can never carry it. The hub stops on its top 0.02 m early, so its lift takes 1.675 s and it always slips 0.525 s into the return, after 0.10 m on each moving axis. With the fall it lands about 0.19 m nearer the chute on each moving axis. Winning it takes several drops.

### Prizes, chute and hatch

- A prize is won when its centre of mass passes below y 0.90 m inside the chute. At that step the bed loses the prize and the hatch gains it.
- If a prize rests on the guard or across the opening for 2.0 s (chosen), it stays in play, and another drop can push it in. The attendant returns it to the bed at the next refill.
- The hatch holds three prizes (chosen). A fourth waits in the chute and appears when the hatch has room.
- While the machine is not in use, E at the hatch takes the front prize into a free hand. If both are full, it goes into the first bag slot that fits. If nothing fits, it stays in the hatch and the prompt says "Hands full".
- The small plush fits a satchel or backpack, the standard fits a backpack or a hand, and the large fits only a hand. None fits a pocket.
- Taking the prize is one inventory request with an `issue` change. Its unit comes from `itemId` with the source `prize:<machine>:<day>:<number>`. Until it commits, the prize belongs to the machine.
- Handing a prize to a resident uses an inventory `give` change. The resident refuses if their relationships stage toward the player is rival, and nothing moves. Anyone else accepts. An accepting resident holds it for 60 s in view (chosen) and then stows it off site.

A bed's opening layout is a function of machine ID and opening day. Settling beds during play is too slow, as the timings below show, so `tools/things/coin-operated-amusements/beds.mjs` does it once, offline. It drops 14 prizes in seeded order from 0.15 m above the bed with 0.03 m clear of the chute, simulates until all sleep, and ships 32 layouts (chosen, about 18 KB at 40 bytes a prize). A seed of ID and day picks the layout, shapes and colours. Save only beds that somebody has changed. The bed resets at the venue's next opening. The attendant refills it to 14 from a shipped layout when fewer than 6 remain and nobody is using it, by opening the front for 12 s (chosen).

### Live cabinets

Each cabinet in use owns a private `PhysicsService` in cabinet coordinates, because the city's collision world has one solid block where the cabinet stands. At most two cabinets are live: the player's and one resident's. All others draw settled prizes with no simulation. The private world has the glass walls, bed, guard and chute as static bodies, the hub and fingers as driven bodies, and each prize as one box, not a detailed hull. Static bodies must not overlap by more than 0.02 m, or registration fails. Only the target and prizes within 0.15 m of the claw or of a moving prize are dynamic, and the rest are static until reached (chosen). Register the material `plush` in every private service, with friction 0.6 and restitution 0.1 (chosen, for a soft landing with little bounce).

The service was timed alone in Node on a 3.6 GHz Xeon E5-1620, not in the game or on Ralph. With 14 prizes falling, one 1/60 s frame took a mean of 4.5 ms with spheres, 6.2 ms with boxes, 15.7 ms with 8-corner hulls and 326 ms with 24-corner hulls. All exceed the chosen 2 ms for both live cabinets together. Milestone 1 must convert cabinet 47 first, measure it on Ralph with the dynamic limit above, and convert the other 51 only when it fits. If it does not, reduce the dynamic prizes, not the grip rule.

### Striking the cabinet

Nothing reports a blow on a cabinet today. Thrown objects raise a physics `impact`, but a punch or shove does not. The owner of each blow must call `strike`, described under Interfaces. A blow of at least 15 N·s (chosen, above a brush in passing) trips the tilt sensor. The display reads "TILT" for 10 s, a drop in progress opens the claw immediately, and that drop is lost. The cabinet does not move or break here. A second blow within 60 s makes the attendant ask the player to leave. If the player stays 30 s, the machines refuse the player's money until the next opening.

### Photo booth

The booth is 2.108 × 0.813 × 1.778 m. The bench is at one end, the camera and screen at the other, and the curtain on a long side. All timings run from the successful payment.

| Moment | Time | Source |
|---|---|---|
| Flashes | 3, 7, 11 and 15 s | Inside the 3 to 5 s excerpt |
| Countdown tick | At 3, 2 and 1 s before each flash | Chosen |
| Flash | 0.10 s | Chosen, well under three flashes a second |
| Strips drop | 30 s | 15 s of printing after the last shot |

E at the curtain sits the player on the bench through the ordinary seat. While seated, E already means stand, so a click pays and starts. Later clicks move to the next of eight poses: neutral, smile, tongue out, peace sign, both hands up, surprised, lean together and hide the face. A pose blends in 0.25 s (chosen), so a late click is caught halfway. Mouse look turns the head up to 40° sideways and 25° up or down. Side movement leans the body up to 0.15 m. E leaves at any time, and the remaining pictures are taken of whoever is still there.

There are four places: two on the bench, one crouching in front and one leaning in at the curtain. The bench is only 0.813 m wide, so two people sit with hips 0.36 m apart and turn toward each other (chosen). The player presses E on a resident within 4 m of the booth to ask. Only residents in `crowd.selected`, with a numeric city ID, can be asked. A friend, close friend or partner always accepts, a rival never does, and anyone else accepts with a probability of 0.10 (chosen). Payment does not wait for them. Residents choose a pose for each picture from a seeded draw.

At each flash, render the real people and the booth's backdrop at 300 × 225 pixels. Lay the four pictures on a 320 × 960 image with 10-pixel side and top margins, 8-pixel gaps and a 26-pixel foot: 10 + 4 × 225 + 3 × 8 + 26 = 960. The foot carries the venue's name and date as part of the print. A strip is 51 × 152 × 1 mm, weighs 4 g (chosen) and fits a pocket.

Two identical strips drop into the outside slot. If a companion took part, they take one. Otherwise both wait. Uncollected strips are removed at closing.

### Jukebox

The title panel is 0.56 × 0.24 m and holds 12 cards in three columns and four rows. Each card is 0.18 × 0.055 m with gaps of 0.010 m across and 0.0067 m down. Letters are 14 mm high.

E moves the camera to 0.70 m from the panel with a 45° field of view in 0.35 s. Mouse look moves the view, and the middle card lights up. A click pays and queues that song. E leaves. The queue holds 10 songs (chosen, about 18 minutes). One person may have at most five in it. When either limit is reached the panel shows "FULL" or "5 MAX" and takes no money. A small window shows the title and the number waiting.

There is a 1.5 s gap between songs (chosen) in which the record changes. The song's position advances with active game time, whether or not the player is there. Audio-system drops a one-shot sound that starts out of earshot, during travel or before audio is unlocked. Start each song as a loop whose `programme` returns the current position, and stop it at its end.

These original tracks are rendered to files by a deterministic synthesizer at build time, until `original-music-pipeline` supplies recordings under the same keys. All names and tempos are chosen. Length = bars × 240 ÷ tempo, 1,278 s in all. At 96 kbit/s mono (chosen) that is 15.3 MB to ship. Decoded at 48 kHz it would be 245 MB, so keep only the current and next songs decoded, about 43 MB at most.

| Track | Genre | Tempo | Bars | Length |
|---|---|---|---|---|
| Frost on the Rail | Rock | 148 | 64 | 103.8 s |
| Two Left Skates | Rock | 160 | 72 | 108.0 s |
| Laurel Creek Stomp | Folk | 112 | 48 | 102.9 s |
| Fiddler's Detour | Folk | 126 | 56 | 106.7 s |
| Last Train to Fairway | Country | 96 | 40 | 100.0 s |
| Gravel Road Home | Country | 120 | 52 | 104.0 s |
| Goose Parade | Pop | 124 | 56 | 108.4 s |
| Paper Umbrella | Pop | 104 | 44 | 101.5 s |
| Night Shift at the Plaza | Jazz | 132 | 60 | 109.1 s |
| Kitchen Light | Jazz | 88 | 40 | 109.1 s |
| Snowbank Disco | Electronic | 120 | 56 | 112.0 s |
| Static Bloom | Electronic | 128 | 60 | 112.5 s |

Each track has a pulse, bass, chords and a lead tune, with an introduction, two themes and an ending. No theme may repeat a known melody. Record authorship in the asset ledger.

### How the room reacts

**Claw.** Onlookers are residents within 4 m who see the event through `perception`. The cabinet is one opaque block there, so a point on the prize is always hidden. Sample one `motion` point in front of the glass at v 0.65, y 1.5. Motion is seen up to 4 m even where the light reads 0. A near miss is a prize that rose at least 0.15 m and was lost, or one that came to rest within 0.10 m of the chute opening. On a near miss, 70% of onlookers cheer the player on and 30% groan. On a win, all cheer and the attendant claps. On any other miss nobody reacts. Each person starts 0.15 to 0.60 s after the event. These values are chosen, so that a group never moves in unison.

**Jukebox.** Each resident has a taste p from −1 to 1 for each genre, drawn evenly from a seed of their ID and the genre. The score is s = p − 0.5 × k, where k is the number of earlier plays of that song in this venue in the past 60 minutes. Everyone in the same room is a listener, including its present patrons: six at Mel's and ten at Molly Bloom's.

| Score | Reaction | k = 0 | k = 1 | k = 2 | k = 3 |
|---|---|---|---|---|---|
| s ≥ 0.75 | Dances if standing with 1.2 m clear, otherwise nods | 12.5% | 0% | 0% | 0% |
| 0.5 ≤ s < 0.75 | Nods or taps | 12.5% | 0% | 0% | 0% |
| −0.6 < s < 0.5 | Carries on | 55% | 55% | 30% | 5% |
| s ≤ −0.6 | Complains | 20% | 45% | 70% | 95% |

At k = 1 the best possible score is 0.5, a single point with no share of residents. More repeats never please anyone more.

Reactions start 4 to 12 s into the song. A dancer continues for 20 to 60 s. Every complaint is a gesture. At most one line is spoken every 20 s in the room, and one per resident for each song. The line is directed at whoever chose the song if the speaker saw them choose it, and otherwise at the machine. This feature remembers that only for the song. Gossip today carries only the station shove story, so no complaint is passed on.

Staff skip a song after at least 20 s when k is 2 or more and at least half of the listeners complain. The music stops within 0.5 s, and the payer gets 100 cents back through `economy.refund`. If the till cannot pay, the panel gives one free song instead.

### Residents at the machines

- A venue has up to six guests from this item during opening hours: one at a claw machine, up to four watching and one free to use the booth. UniClaw has no residents today. It also gets one attendant. All are real residents with numeric IDs, supplied through `crowd.guests`.
- A resident claw player pays from their own wallet, aims for 4 to 9 s, and lands with a normally distributed error of 50 mm on each axis (chosen). For a clear standard prize this wins on 28.6% of drops, because 1 − exp(−41² ÷ (2 × 50²)) = 0.286. It lifts and slips on another 12.9%.
- A resident stops after 1 to 3 payments, after a win, or when their wallet is short.
- When a jukebox queue is empty, one resident adds a song with a mean wait of 10 minutes (chosen). They choose from their two favourite genres and avoid recent songs.
- Two or three acquainted guests use a booth about once an hour in each venue (chosen) and take both strips.

## States and edge cases

**Claw states.** Idle, credit, aiming, descending, closing, lifting, returning, opening, tilt, refill and closed. A lost prize does not end the sequence, so the empty claw still returns.

| Event | Result |
|---|---|
| The player walks or is pushed more than 0.105 m away | The close camera ends. A drop in progress finishes. Unused credit stays. |
| The player is hit during aiming | Use ends at once. The clock stops and that drop stays as credit. |
| The clock reaches zero with nothing under the claw | The drop is spent as a miss. |
| The window loses focus, the map opens or the game pauses | The clock, claw and physics stop and later continue from the same step. |
| Closing time during a drop | The drop finishes and can win. Remaining credit is refunded at 66 cents a drop, or 200 if none was used. |
| Another person tries the machine while credit remains | Credit belongs to its payer for 120 s after they leave, then anyone may use it. |
| Bed is empty | The display reads "BACK SOON", and no money is accepted until refilled. |
| A prize leaves the cabinet's bounds or has an invalid position | Return it to the bed centre 0.15 m up, once, and count it in diagnostics. A second time, remove it until the next refill. |
| Physics cannot start | Catch the error inside this feature. The display reads "OUT OF ORDER" and no payment is accepted. Other cabinets still work. An uncaught error in `setup` stops every feature and the map, and one in `update` releases this whole feature. |

**Booth.** If the player leaves before the first flash, the booth photographs an empty bench and does not refund. If the image renderer fails, the booth prints nothing, returns 500 cents and shows "OUT OF ORDER". Anyone beyond four stays outside. The pictures continue without a late companion.

**Jukebox.** At closing time the current song plays to its end and songs not yet started are refunded. If audio is locked or fails, the queue continues silently and the title still shows. No venue has background music today. Its future owner lowers it to silence in 0.5 s when a song begins and restores it 2 s after the queue empties. A live event can disable the jukebox through `close`, and the panel reads "LIVE TONIGHT".

**Walls, glass, doors and floors.** Machines work only from the same room and floor with a clear path. Cabinet glass blocks hands and prizes, not a person's view. The jukebox is heard through walls by the occlusion rules of audio-system, but people in other rooms do not react. Onlookers behind a wall do not see a win.

**Reload.** Payment and credit are separate saves, so either can be newer. Save the payment's producer and serial with the credit. On load, look up the economy's receipt for the next expected serial. If it exists without credit, grant the credit once. On reload during a drop, give that drop back once and restore the bed as it was before the click. On reload after a win, the prize is in the hatch or with its owner, never both, and an inventory unit with that source decides. On reload during a booth cycle, resume only if all four pictures were stored. Otherwise return 500 cents. On reload during a song, continue from the saved position.

**Late results.** Every cycle carries a serial number. A picture, stored image or audio start that arrives for an old serial is dropped and its resources are freed.

**Stop and restart.** Teardown ends player use, removes guests, stops sounds, disposes private physics worlds and render targets, and leaves static machines without prompts. Setup rebuilds from the save.

**Time, weather and season.** `business-hours-and-staffing` has a spec but no code. Until it ships, register hours with game-clock's `registerSchedule`, as landmark-register does, and read them with `active`. Entry 0 of the weekday `mask` is Sunday. UniClaw opens 15:00 to 22:00 on weekdays and 12:00 to 22:00 on weekends and holidays. Mel's opens 07:30 to 22:00 every day. `city.json` has no hours for Molly Bloom's, so use 11:00 to 02:00 (chosen). Weather and season change nothing. A power cut from another item calls `close`, which darkens the machine, freezes the claw and keeps credit.

## Interfaces

### Provided

The feature is a `Thing` with the ID `coin-operated-amusements`. Its `requires` list is `economy`, `inventory-and-ownership`, `physics-and-ragdoll`, `audio-system`, `interaction-arbitration`, `player-activity-state`, `perception`, `relationships`, `resident-model`, `damage-model`, `game-clock`, `localized-text-system` and `save-state`. All thirteen have folders in `src/things` today. An unknown ID there stops the game from opening, and `ctx.get` works only for listed IDs, so there are no optional services. An unbuilt item must require this one and call it.

- `place(venue, machines)` lets a venue owner supply `{id, kind, at, yaw, variant}` in room coordinates. It returns `{ok, remove}` and refuses a duplicate ID or a machine that overlaps a solid. An unknown kind throws, so a mistake is never silent.
- `machine(id)` returns the kind, state, credit, user and, for a jukebox, the current song, position and queue.
- `on(kind, handler)` reports `paid`, `dropped`, `lifted`, `slipped`, `near-miss`, `won`, `taken`, `photo`, `printed`, `song-started`, `song-ended`, `song-skipped`, `complaint` and `tilt`. Each event has the machine, the actor, the instant and a serial number. Handlers run from a queue after the step, and each error is caught, so a broken listener cannot spoil a drop. An unknown kind throws.
- `strike(machine, actor, impulse)` reports a blow in N·s. `close(machine, reason)` returns a function that opens the machine again.
- `strip(unit)` returns the stored image for a strip, or nothing when it is missing.
- Saved state has version 1: changed beds, credit, hatches, recent plays, queues and strip records. One changed bed is 14 rows of about 40 bytes, so all 77 beds need at most 43 KB. Inventory also keeps history for every prize issued, so Milestone 2 must measure the save after 1,000 prizes.

Strip images do not go in the save, which uses `localStorage`. They go in an IndexedDB store named for this item, keyed by the inventory unit. It keeps 40 images. A forty-first replaces the oldest that the player no longer owns. If all 40 are owned, the oldest strip shows a faded print.

### Used

- **economy.** Use `transfer` with `{producer, serial, actor, reason, place, instant, legs}`. The payer is the actor. Each leg is `{id, cents, revision}` with a current revision, and the legs add up to 0. Serials are consecutive for each producer. Player cash is `['player','cash','purse']`. No till exists today, so open one for each venue with `open` as actor `world`. `refund` takes the receipt's `sequence`, needs the till's owner as actor and needs enough money in the till. A call from an economy listener returns `busy`. Resident wallets are not opened today. Open them as tabletop-minigames describes, with 2,000 + 500 × floor(17u) cents for a seeded u, from 2,000 to 10,000 cents. If that spec ships first, use its wallet. A refusal counts as no money.
- **inventory-and-ownership.** `issue`, `stow`, `drop`, `give` and `retire` are change kinds inside one request to `preview` and then `commit`, not methods. There is no registry of definitions, so put the `def` of a prize or strip in its `issue`. `give` needs this feature as both producer and provider and the prize's owner as actor. `hold` fails with `occupied` when both hands are full. A resident's stow uses an `anchor` with `offsite: true`.
- **physics-and-ragdoll.** Use separate `PhysicsService` instances with `material`, `registerBody`, `sweep`, `drive(handle, from, to, time)`, `joint`, `read`, `on` and `advance`. The dropped prize outside a cabinet is an ordinary body in the main service.
- **interaction-arbitration.** On E, offer the machine at priority 160, a filled hatch at 170 and leaving at 240 with `continuation: true` and the intent `cancel`. Clicks use the slot `primary`. A primary offer with a place is only a target and is never run, so make each click a `self` offer with `continuation: true` and an `eligible(view)` test. It then wins over the empty-hand punch.
- **player-activity-state.** Register this feature as an owner, then hold one `use` token with anchored movement while aiming, in the booth or choosing a song. Anchored movement zeroes the walking input, so read `controls.keys`, `stickX` and `stickY`. Travel and phone answering are refused while it is held, but the map can still open. Standing is refused too, so cancel the token before leaving the bench. A plain hit does not end the token, so subscribe to the damage-model event.
- **audio-system.** Register each jukebox on the `music` bus at its position with a near distance of 2 m and a far distance of 25 m (chosen, to cover the 20.2 m length of Mel's). Machine sounds use the `effects` bus with a far distance of 12 m.
- **relationships.** `read(from, to).stage` gives the stage. No gift outcome exists, and an unknown kind throws. Ask its owner for `gift(giver, receiver, item, cents)`. Suggest +1 liking point for a small or standard plush and +2 for the large one, at most one counted gift for each pair a day, below the 3 points friendship needs (chosen). Until it exists, the gift moves the prize and shows thanks but changes no score.

### Hooks for unbuilt or shared work

| Hook | Owner | What to do until it exists |
|---|---|---|
| Extra residents, `crowd.guests` | Shared by tabletop-minigames, personal-records and job-locksmith. The first to ship owns it. | It does not exist. `Crowd.find` rebuilds nearby bodies every 0.228 s, so a position written there is lost. Add the hook as `{id, x, y, z, a, action, rank}`, with numeric IDs. |
| Relative mouse input, `takePointer(owner, sink)` | tabletop-minigames | Add it in that form if absent. Route it inside `Controls.relative`, which the capture harness also calls. |
| Close camera | `src/close-view.ts` and `src/camera.ts` | `CloseView.look` ends when the player moves. Add one optional `view` field on `Chase`, cleared in `Chase.place`. While it is set, `src/main.ts` hides the player model. |
| Venue rooms and positions | amusement-venue-interiors and pub-and-bar-interiors | Use `place`. Venues without rooms are listed as pending. |
| Venue music lowering | venue-and-event-music | Nothing is playing. That item subscribes to `song-started` and `song-ended`. |
| Poses and saving a strip to the phone | phone-camera-photos | Use the eight poses here and offer `strip(unit)`. |
| Recorded tracks | original-music-pipeline | Use the synthesizer. |
| Cheer, groan, nod, tap and dance motion | everyday-motion-library | Supply one short layer for each and three for dancing. Its clips replace them by name. |
| Blows on objects | melee-punching, which proposes `strikeObject` | Only the test control and thrown-object impacts call `strike`. |
| Venue hours | business-hours-and-staffing | Register them with game-clock. |

No wishlist item depends on this one.

**Which rule decides.** Physics decides where a prize goes. The capacity rule alone decides when the claw lets go, so leave the joint's breaking force unset. Inventory decides who owns a prize after `taken`.

### Existing code to replace

| File | Change |
|---|---|
| `src/city-arcade.ts` | Keep `clawRoom`, the signs, floor, lights, 52 positions and solid blocks. Delete the self-moving claw, its timers and the baked plush. Keep the 52 interaction points, but take their label and action from this feature and withdraw them while it is stopped. |
| `src/city-diner.ts` | Keep the cabinet body, record and solid block. Replace the 24-note tune and its 5.146 s lock. Add the title panel. |
| `src/shops-east.ts` | Do the same for `molly()`, whose ten-note riff has no lock. |
| `src/city-university-rooms.ts`, `src/city-retail-rooms.ts`, `src/city-university-plan.ts`, `src/city-university-roof.ts`, `src/city-university-front.ts`, `src/city-university-shell.ts` | These use the rooms, tenants and shells. Nothing changes. |
| `src/things/localized-text-system/messages.ts` and `tools/things/localized-text-system/fr-CA-pending.json` | Replace the claw labels and add the machine text. Remove a key only when no caller remains. |
| `tests/city-retail.test.mjs` | The test "each claw can miss, lift a prize, drop it into the hatch and return to idle" relies on old objects, labels and free play. Replace it with a test that forces a miss and a win in all 52 cabinets and checks the hatch, and from Milestone 2 also pays. These room tests run in Node without features, so an offer made only by the feature is invisible to them. The UniClaw interaction count stays 52. The booth's two bench seats raise its expected seat count from 0 to 2. Keep at least 16 approach positions for each point. |
| `tools/city-marks.mjs`, `tools/city-university.mjs`, `src/things/map-icon-set/campus.ts`, `src/things/phone-network-and-numbers/v1.ts`, `tools/world/findings/spec-restaurant-seating/audit.mjs` | These refer to the venues only. Nothing changes, but confirm each still runs. |

No saved value exists for the old machines. No test names either jukebox.

## Coverage

Only the claw arcade is known to own machines. The other numbers are a chosen allocation by type of venue, labelled `inferred` in the data. A later survey may replace any row.

| Kind | Venues and count | Total |
|---|---|---|
| Claw machines | UniClaw 52, Conestoga mall 4, Fairview Park mall 4, Cineplex Kitchener 3, Galaxy Waterloo 2, Landmark Waterloo 2, AMF Bowling 2, Bingemans 6, Pin Up Arcade Bar 1, AOK Craft Beer + Arcade 1 | 77 |
| Photo booths | One each at UniClaw, Conestoga, Fairview Park, Cineplex Kitchener, Galaxy, Landmark, Bingemans and Pin Up | 8 |
| Jukeboxes | One each at Mel's Diner, Molly Bloom's, McCabe's, Piper Arms, The Pub On King, Dive Bar, Ethel's Lounge, Bobby O'Brien's, Real Deal, Aurora Pool and Darts and Morty's | 11 |

The venue names come from `tools/things/landmark-register/city.json`, which lists 6 cinemas, 15 pubs, 12 bars and 8 nightclubs. Only UniClaw, Mel's and Molly Bloom's have rooms that can take machines today. The rest wait for their interior owner to call `place`.

`tools/things/coin-operated-amusements/coverage.mjs` compares this table with the venue data and prints each venue as `ready`, `pending room` or `missing`. Only `missing` is a failure.

Positions known today, in metres east and south:

| Venue | Origin | Yaw | Machine position |
|---|---|---|---|
| UniClaw, tenant 1286020912 | 585.522, −320.201 | 0.45 | 52 shipped positions. The booth centre is at local 4.6, 7.1, world 592.752, −315.808. |
| Mel's Diner | 518.003, −329.448 | 0.45 | Jukebox at local −2.939, 8.877 |
| Molly Bloom's | 379.044, −333.669 | 0.4967 | Jukebox at local 0.042, −3.618 |

The booth covers local 3.546 to 5.654 across and 6.69 to 7.51 deep. The wall cabinets end near 5.66, 0.76 m is left to the front glass, and the door at local −1.667 stays clear.

There are three claw cabinet colours and two booth finishes in equal shares, and three jukebox bodies: Mel's arched one, Molly's square one and a flat wall model for the other nine. Plush come in six animals and four colours, chosen evenly by seed. The large plush is always gold.

## Art direction

**Silhouette and materials.** Keep the shipped claw cabinet's outline and signs. Use material-library painted metal, chrome, clear plastic, vinyl and felt. The claw has three hinged fingers, a visible hub, a cable and a carriage on two rails. Plush have stitched seams, a flat base, uneven stuffing and embroidered eyes. No animal may resemble a known character.

**Wear.** Scuff the lower 0.20 m of cabinets, polish the coin slot, and leave light fingerprints on the glass at 1.1 to 1.5 m. Booth curtains are creased. Bar jukeboxes have rubbed corners.

**Text.** Prices, drop lamps, seconds, song cards and booth instructions are printed on or lit inside the machine. No floating text repeats them.

**Detail with distance.** A plush has 720 triangles within 5 m and 180 beyond it. The reduced shape may differ from the full one by at most 2 mm. At a 56° field of view and 1,080 pixels of height, 2 mm at 5 m covers 1,080 × 0.002 ÷ (2 × 5 × tan 28°) = 0.41 pixel. The normal indoor lens is about 68°, where it is smaller. Normals and colour textures are the same on both.

| UniClaw worst case | Calculation | Triangles |
|---|---|---|
| Cabinets | 52 × 2,400 | 124,800 |
| Mechanisms | 52 × 600 | 31,200 |
| Near prizes | 26 cabinets × 14 × 720 | 262,080 |
| Far prizes | 26 cabinets × 14 × 180 | 65,520 |
| Booth | 1 | 9,000 |
| Total | | 492,600 |

A search of the shipped positions on a 0.1 m grid found at most 26 cabinets within 5 m of any point in the room. Draw the whole set in at most 40 calls by instancing. A jukebox has at most 6,000 triangles and 4 calls.

**Textures.** Use two 2,048 × 2,048 atlases in KTX2, transcoded to BC7 or ASTC 4×4 at one byte a pixel. With mipmaps they use 2 × 4 × 1.333 = 10.7 MB. Each visible strip is 320 × 960 × 4 bytes, or 1.17 MB, and at most eight are loaded, for 9.4 MB. The booth preview is 320 × 240, updates 10 times a second, uses at most 40 calls, and runs only while someone is seated and the player can see it.

**Reference assets.** Render beside the approved Bench and Stop sign in `design/specs/art-reference-set.md`.

## Milestones

```json
[
  {"title":"A claw machine with real prizes and honest physics","goal":"All 52 UniClaw cabinets use the new controls, camera, claw, grip rule and solid prizes, with free play until Milestone 2. A prize can be lifted, slip, tumble and reach the hatch, and prize physics is measured on Ralph before the whole room is converted."},
  {"title":"Paid games and prizes that belong to you","goal":"Games cost cash, won prizes can be carried, dropped and given away, and credit, beds and hatches survive a reload."},
  {"title":"Residents play, watch and cheer","goal":"UniClaw has an attendant and up to six guests who play under the same rules, react to wins and near misses, refill beds and answer a struck cabinet."},
  {"title":"A photo booth that prints who was there","goal":"The UniClaw booth seats up to four people, takes four timed pictures and prints two strips that can be kept, shared and seen after a reload."},
  {"title":"Jukeboxes that play for the whole room","goal":"Mel's Diner and Molly Bloom's have paid shared queues of twelve original tracks, and residents dance, nod, complain or have a song skipped."},
  {"title":"Every listed venue, detail levels and performance","goal":"All listed machines are declared for their venues and appear wherever a room exists, the reduced detail is indistinguishable, and the busiest room stays within its budgets."}
]
```

## Acceptance checks

**What exists now.** No check has been run, and none can pass today. The rooms, cabinets, both jukeboxes and the `walk` functions below exist. The new machine behaviour, `walk.coinQA` and `crowd.guests` do not, and the milestone named in each check delivers them. Standing points were tested against room collision in Node and are clear. Camera views were only calculated.

**Common setup.** Use the capture harness with `?qa`, empty storage, 960 × 540 at scale 1, `sky` `Clear`, `seed` 17 and `when` `2026-12-19T18:00:00-05:00`, a Saturday inside UniClaw's hours. Replacing `Date.now` alone does not set the game's date. Wait for `body.ready` and `walk.things.ready`, run `walk.freeze()` and await `walk.streaming.drain()`. Await `walk.go` to the venue's door: UniClaw (587.620, −312.024), Mel's (521.598, −319.950) or Molly Bloom's (377.813, −324.785). Run `walk.rooms.load(layout, level)`, pass the room to `walk.rooms.enter` and await `room.ready`. Teleport the player to the stated point and floor, set `walk.chase.distance` to 2.7, and run `walk.chase.place(yaw, 0.1)`, `walk.update(0, true)` and `walk.render()`. Set an independent camera after `update` and before `render`.

**Test control.** Milestone 1 delivers `walk.coinQA` with these functions, and each later milestone adds its own part. They write the same saved state as play, so a fixture survives a reload after `walk.things.flush()`.

- `bed(machine, prizes)` sets exact prizes, positions and yaw. `credit(machine, drops)` adds free drops.
- `send(events)` plays timed keys, clicks and mouse movement through the normal input code. `advance(seconds)` steps the game.
- `camera(eye, target, fov)` renders from a camera independent of the player.
- `state(machine)`, `trace()` and `events()` return the machine state, a row for each physics step and the event list.
- From Milestone 2, `cash(cents)` and `money()`. From Milestone 3, `person(id, position, yaw, action)`, `draws([...])`, `guests(on)` and `strike(machine, impulse)`. `person` adds a resident with a numeric ID through `crowd.guests` and tracks them in perception. From Milestone 5, `taste(id, genre, value)`, `plays(song, count)` and `listeners(ids)`, which limits who counts in the room. Milestone 6 adds `detail(level)`.

**Poses.** C is UniClaw (582.214, −325.932), floor 9.586, yaw 0.45, facing back-wall cabinet 47 from v 0.98. B is UniClaw (592.317, −316.709), floor 9.586, yaw 3.592, facing the booth. D is Mel's (519.946, −320.529), floor 9.996, yaw 2.021. M is Molly Bloom's (377.738, −336.168), floor 9.374, yaw 0.497. The claw starts over the chute, u −0.28, v 0.26. Times are from the first event unless stated.

1. **Milestone 1, player view of a win.** At pose C, set one standard prize at u 0.10, v −0.05, yaw 0, and one drop of credit. Press E and wait for `aiming`. Hold D for 1,520 ms and W for 1,240 ms, wait 0.3 s, then click. The carriage stops within 3 mm of the prize centre. The trace shows closing at 1.36 s, lifting at 1.71 s, returning at 3.43 s, opening at 5.20 s and release at 5.50 s after the click, each within 0.02 s. A `won` event follows by 6.5 s and the prize is visible in the hatch.
2. **Milestone 1, a slip.** Repeat check 1 with the prize at u 0.10, v −0.005, so that the offset is 45 mm and e = 0.643. The prize lifts, because 2.6 × (1 − 0.413) = 1.526 N exceeds 1.181 N. It slips when the grip weakens, because 1.5 × 0.587 = 0.880 N is less than 0.981 N. The `slipped` event is 1.356 + 0.35 + 2.2 = 3.91 s after the click, within 0.02 s. The prize falls without passing through the bed or glass.
3. **Milestone 1, a miss.** Repeat with the prize at u 0.10, v 0.010. The offset is 60 mm, e = 0.857 and the capacity is 0.690 N. There is no `lifted` event, the empty claw returns, and one drop is spent.
4. **Milestone 1, the large prize.** Put the large plush alone at u 0.10, v −0.05 and repeat the inputs of check 1. The descent takes 1.31 s. It lifts, then slips at 3.86 s, within 0.02 s. Its resting centre is nearer the chute centre than before the drop.
5. **Milestone 1, wide view.** Use `camera([590.578, 11.2, -317.090], [585.179, 10.6, -327.809], 56)`. By calculation it sees the fronts of 22 cabinets on the east side and back wall. All cabinets in view are upright, lit and filled with separate prizes. No prize intersects glass by more than 2 mm in `state`. Any arcade sign in view is whole and readable.
6. **Milestone 1, edge cases.** At pose C, start a drop and press E 0.5 s after the click. The camera returns in 0.35 s, the player can walk, and the drop finishes. Start again and send no input. The claw drops by itself 20.0 s after aiming begins, within 0.02 s. Run the replacement test for all 52 cabinets. It reports 52 forced misses and 52 forced wins. On Ralph, record the 95th percentile physics time of one live cabinet with 14 prizes before the other 51 are converted.
7. **Milestone 2, payment and ownership.** At pose C, set cash to 1,000 cents and use the bed of check 1. Press E. Cash is 800, the till has gained 200, and the included tax is 23. Win the prize with the inputs of check 1, press E to step back, then press E at the hatch. The hand shows one standard plush, the hatch is empty, and inventory has exactly one unit with that source.
8. **Milestone 2, wide view of a gift and a drop.** With the plush in hand, use the inventory's drop action, then pick it up. From `camera([584.915, 11.186, -327.237], [582.214, 10.4, -325.932], 56)`, 3 m to the player's right, the plush rests on the floor and then returns to the hand. The ownership test commits a `give`, with the player as actor, to a resident who has no history with them. Inventory names the resident as holder and the player has none.
9. **Milestone 2, edge cases.** Set cash to 199 cents and press E. Cash stays 199 and the price blinks. With 200 cents, pay, click to drop, then flush and reload 1.0 s later. Three drops of credit, the original bed and cash of 0 return. Reload after a win and before taking it. One prize exists, in the hatch.
10. **Milestone 3, player view of a near miss.** At pose C, use `person` to place four residents facing cabinet 47 at (580.304, −324.565), (581.338, −324.954), (583.409, −325.954) and (584.754, −326.160). These points are clear and at most 2.7 m from the sampled point. Force the reaction draws to 0.1, 0.5, 0.69 and 0.71. Repeat check 2. The first three cheer and the fourth groans, starting between 0.15 and 0.60 s after `slipped`. Repeat check 3. Nobody reacts.
11. **Milestone 3, wide view.** Use the camera of check 5 and turn guests on. Advance 120 s. There is one attendant and at most six guests, every body has a numeric resident ID, nobody stands inside a cabinet, and at most two private physics worlds are active.
12. **Milestone 3, resident odds.** In a Node test with a clear centred standard prize, make 10,000 seeded resident drops with three fingers holding. Count a win when the prize is still held at the chute, and do not count a slipped prize that tumbles in. Wins are between 2,720 and 2,990. The expected number is 2,855 and three standard deviations are 136.
13. **Milestone 3, edge case.** With `strike`, apply one 20 N·s blow to cabinet 47 during `returning`. It reads "TILT" for 10 s, the prize falls in that step, and the drop is lost. Apply another 30 s later. The attendant speaks to the player. A 14 N·s contact does nothing.
14. **Milestone 4, player view.** At pose B with 1,000 cents, press E to sit, then click to pay. Cash is 500. Click once at 5.0 s, 9.0 s and 13.0 s. Flashes occur at 3, 7, 11 and 15 s and show neutral, smile, tongue out and peace sign. Two strips appear at 30 s, within 0.02 s each. Hold a strip to the view. The four pictures match the poses and the image is 320 × 960.
15. **Milestone 4, wide view.** Seat the player and place residents in the other three places. From `camera([591.269, 11.186, -318.879], [592.752, 10.6, -315.808], 56)`, 3 m in front of the curtain, all four people occupy separate places, the booth clears the cabinets and front glass, and only the person leaning in crosses the curtain opening.
16. **Milestone 4, edge cases.** Leave at 8.0 s. Pictures 1 and 2 show the player and pictures 3 and 4 show the empty bench. Reload after collecting the strips, and both show the same image checksum. Delete the stored images, and both strips show the faded print without an error. Make the image renderer fail at 7 s, and 500 cents return.
17. **Milestone 5, player view.** Use pose D with 1,000 cents and an empty queue. Press E, centre "Frost on the Rail" and click. Cash is 900, the title shows and the record turns. Choose "Kitchen Light". It starts 103.8 + 1.5 = 105.3 s after the first song, within 0.05 s. Every card can be read in the 960 × 540 capture.
18. **Milestone 5, wide view of the reactions.** Use `camera([519.991, 11.6, -327.632], [519.359, 11.0, -320.663], 56)`. Place four standing residents at (521.474, −321.573), (520.821, −322.924), (520.169, −324.275) and (519.516, −325.625), 1.5 m apart in the aisle with at least 1.29 m clear. Give them rock tastes of 0.80, 0.60, 0.00 and −0.70 and pass them to `listeners`, because the room's six patrons would also count. Play "Frost on the Rail" with no earlier plays. After 12 s, they are dancing, nodding, unchanged and complaining, in that order. With one earlier play the scores are 0.30, 0.10, −0.50 and −1.20, so only the last complains.
19. **Milestone 5, edge cases.** With two earlier plays and the same `listeners`, the scores are −0.20, −0.40, −1.00 and −1.70. Half complain, so staff skip the song no earlier than 20 s and 100 cents return. In a new run, start the song, leave the panel with E, travel to pose C, advance 30 s of active time and return. Playback continues at the elapsed time within 0.1 s. Try a sixth song from one person, and no money is taken.
20. **Milestone 5, Molly Bloom's.** At pose M, the same panel, queue and track list work, and the old riff cannot be triggered.
21. **Milestone 6, coverage.** Run `node tools/things/coin-operated-amusements/coverage.mjs`. It lists 77 claw machines, 8 booths and 11 jukeboxes and reports no `missing` venue. UniClaw, Mel's Diner and Molly Bloom's are `ready`. Venues without rooms are `pending room`. For each ready venue, save one view from an entrance.
22. **Milestone 6, player view and detail comparison.** At pose C and at the camera of check 5, freeze time and render once with `detail('full')` and once with the normal rule. In 8-bit colour, no channel of any pixel differs by more than 8, and at most 0.1% of pixels (518) differ by more than 2. Also render one prize at 5.0 m in both forms with the same limits.
23. **Milestone 6, wide view and performance.** With the camera of check 5, turn this item's drawing off and on. `walk.info()` rises by at most 40 calls and 492,600 triangles, and the whole frame stays below 1,500 calls and 5,000,000 triangles. Outside the capture harness, because it replaces the clock, run two live cabinets with 14 prizes each for 60 s on Ralph. Their combined physics takes at most 2 ms for each frame at the 95th percentile, a chosen limit that the Node timings above did not meet.
24. **Milestone 6, edge case.** Run `walk.things.restart()`, which stops and starts every feature, 20 times during a drop, a booth cycle and a song. The final counts of physics worlds, render targets, sound handles and guests equal those after the first start. No money, prize or strip is duplicated.
25. **Milestone 6, art comparison.** Render a cabinet, booth, jukebox and each prize beside the approved Bench and Stop sign under the same light. At 1 m, no seam, edge, letter or material looks less finished than the reference.

**Values to compare with footage or a running game.** Confirm in the game the camera views in checks 5, 8, 15 and 18, the close camera, the space around the booth, and every time and cost. Compare the claw timeline with claw game footage, and the booth countdown, pose blend, reaction delays and jukebox loudness by eye and ear.

## Out of scope

- Arcade video cabinets belong to `game-arcade-cabinets`. A prize exchange counter belongs to `amusement-venue-interiors`.
- Rooms, bars and seating belong to `amusement-venue-interiors`, `pub-and-bar-interiors` and the mall and cinema items.
- Background music belongs to `venue-and-event-music` and radio to `radio-broadcast-system`.
- Phone pictures belong to `phone-camera-photos`, and pool, darts and tabletop games to `tabletop-minigames`.
- Breaking glass, theft and arrest belong to the damage and crime items.
- Slot machines and other games that pay money.
