# Emergency light bars and sirens

## Summary

Every police car, fire truck, ambulance, tow truck, service truck and volunteer firefighter's own car gets a warning system that its crew operates. The system has two halves that share one switch panel. The first half says which lamp is lit at each millisecond, in the colours Ontario law gives each service. The second half makes the siren: wail, yelp, phaser and air horn, synthesized live so pitch follows speed and echoes come off real walls. Crews change tones for reasons a player can see, such as a junction, a blocked lane, a red light or arrival. The player gets the same switches when driving. This item owns the patterns, sounds and crew switching rules. The fleets own the lamp hardware, and `emergency-light-washes` owns the light thrown on the surroundings.

## References

The research was done on 24 December 2026 from text and data. No footage was played or timed, and nothing here is presented as a measurement of a reference game.

**Law and local practice**

- [Highway Traffic Act section 62, reproduced on ontariohighwaytrafficact.com](https://www.ontariohighwaytrafficact.com/part-6-equipment/lamps-required-all-motor-vehicles-sect-t725.html), read 24 December 2026. The provincial site refused automated reading, so this copy's currency is unconfirmed. Subsection 14.1 lets only police show red and blue to the front. Subsections 15 and 15.1 allow red lamps on ambulances, fire, police and public utility emergency vehicles. Subsection 16 allows an intermittent green lamp for a firefighter proceeding to an emergency, and 16.1 bars other people from operating one. Subsection 31 requires an intermittent blue lamp, visible for 150 m from all directions, on a road service vehicle doing snow or ice control. Take the colour table from these.
- [Rules of the road](rules-of-the-road.md), the project's own reading of sections 144(20) and 159. An emergency vehicle may proceed through a red light only after stopping, with its lamps lit and its siren sounding continuously. Take the red-light rule.
- [Are Strobe Lights Legal on Work Trucks in Ontario?](https://strobemyride.ca/blogs/emergency-lighting/are-strobe-lights-legal-on-work-trucks-in-ontario), search summary only, 24 December 2026. It says a tow truck carries an intermittent amber lamp on top, visible for 100 m from all directions, used only during towing or roadside assistance. Take the amber beacon and its limited use.
- [CAA North & East Ontario on flashing lights](https://caaneo.ca/magazine/drive/flashing-lights-ahead-heres-what-ontario-drivers-often-get-wrong/), cites 2025 figures, read 24 December 2026. Drivers must slow and move over for stopped emergency vehicles and for tow trucks with flashing amber lights. Take the need for a distinct stopped signal.
- [CBC on volunteer firefighters' green lights](https://www.cbc.ca/lite/story/1.4089728), search summary read 24 December 2026. The green light is a request for courtesy and gives no exemption from the Act. Take the rule that green has no siren and no right of way.
- [Woolwich fire stations](https://www.woolwich.ca/learn-about/fire-services-and-emergency-management/fire-services/fire-stations/), search summary read 24 December 2026. Woolwich has six stations and recruits volunteers. The [RadioReference page for Waterloo County](https://wiki.radioreference.com/index.php/Waterloo_County_(ON)) gives Wellesley three, Wilmot three and North Dumfries one. Take the townships as the source of green lamps.
- [Region of Waterloo Paramedic Service](https://en.wikipedia.org/wiki/Region_of_Waterloo_Paramedic_Service), search summary read 24 December 2026. The fleet is 87 vehicles with 62 ambulances. Take the coverage count.
- [Waterloo Regional Police Service](https://en.wikipedia.org/wiki/Waterloo_Regional_Police_Service), the wishlist reference. Cruisers carry red and blue LED roof bars. Take the police colours.

**Equipment data**

- [Federal Signal PA300 siren manual, 2561788A](https://www.fedsig.com/resource-document/file/7337/), copyright 2004 to 2020, text extracted and read. It gives a typical range of 725 to 1800 Hz, wail at 15 cycles per minute, yelp at 220 and priority at 1300. A horn-ring tap swaps wail and yelp, and holding the ring sounds the air horn in the priority position. Take all three siren tones and the horn-ring behaviour from this one product. "Phaser" in the want line is this manual's priority tone, which it describes as a rapid yelp.
- [Federal Signal Pathway manual, 25500680 rev A2](https://www.fedsig.com/sites/default/files/resource_library_document/Pathway%20Siren%20and%20Light%20Control%20System%20Manual%20%7C%2025500680.pdf), May 2023, text extracted and read. Its audio response is 300 to 3000 Hz within 3 dB. Shifting to park mutes every siren function except air horn and manual, and shuts off flashing white in the bar. Its rates differ: 12, 180 and 370 cycles per minute. Take the speaker band and the park rule.
- [Whelen 295SL siren sheet, form 10054D-1007](https://www.utilitycommunications.com/dealer_downloads/whelen/295SL_Siren_Series.pdf), 2007, read in full. It lists wail, yelp, Piercer, air horn and hands-free operation. Take the driver's layout of a few functions.
- [Code 3 multi-mount LED manual, 920-0399-01](https://assets.ctfassets.net/0j0u5f98aept/1473HKSpbpCPMRMee7Ff38/e1b7a79eb6b446030cfd07abf418a76e/920-0399-01.pdf), text extracted and read. Its table lists single, double and triple patterns at 75 flashes per minute in two opposite phases that alternate between colours. A sister sheet, [920-0705-00](https://assets.ctfassets.net/0j0u5f98aept/1ObCOIgMeiEWNZ7Co1HKMB/f5afca7a2a09bccdd141646f1f8d26b1/920-0705-00.pdf), adds quad flash at 75. Neither gives pulse widths. Take the names, the rate and the two phases.
- [Federal Signal overview of NFPA 1901](https://www.fedsig.com/sites/default/files/resource_library_document/NFPA_1901_Overview_Small_Apparatus_2-10.pdf), February 2010, describing the 2003 edition, text extracted and read. It separates "calling for right of way" from "blocking right of way", forbids white while blocking, forbids white to the rear while calling, and sets a minimum of 75 flashes per minute for one source. This is an American standard. Take the two modes and the white rules.
- [Feniex on siren sounds](https://www.feniex.com/blogs/police-siren-sounds), search summary read 24 December 2026, quoting SAE J1849: at least 118 dB(A) at the top of the sweep and 111 at the bottom, measured at 10 ft. Take the 7 dB difference.
- [FRA acoustical warning devices, phase 1](https://railroads.dot.gov/sites/fra.dot.gov/files/2022-04/AWD%20Phase%201%20updated.pdf), search summary only because the site refused reading. An air horn has a 65 Hz fundamental with harmonics to about 10,000 Hz, sounded in bursts of one to two seconds. Take the harmonic series and the burst length.

**Reference game**

- [GTAForums on emergency vehicle controls](https://gtaforums.com/topic/525818-emergency-vehicle-control-scheme/), search summary only, and it mixes proposals with description. GTA V ties the lights and siren to the horn button. Take the idea of few buttons, but separate lights from siren and give crews reasons to change tone.

## Player experience

**The good version.** I am walking on Lester Street when I hear a wail that I cannot place, because it is coming off the towers. It sharpens as the ambulance turns towards me. At the corner the crew switch to yelp. A car is stuck in front, so they add a burst of air horn, and the car creeps aside. The pitch drops as the ambulance passes me, the echo comes a moment after the siren, and far down the street I still see small red flashes. At the scene the siren stops, the white lamps go out and the red ones settle into a slow alternation that says "go around".

When I drive the ambulance I press one key for lights and another for the siren. A tap on the horn swaps wail and yelp, and holding it sounds the air horn. Cars react to what they can hear and see. If I turn the siren off, they have less warning.

Late in November a pickup from Woolwich comes down Weber Street with one green lamp on the dash. It has no siren and it stops at the red light like everyone else.

**The bad version.** Every unit plays the same looped recording at the same pitch, in step with every other unit. The siren cuts to silence at a corner. The light bar toggles once per frame, so its speed depends on the computer. Police, fire and tow trucks all flash the same colours. Crews leave the siren screaming beside the patient. A load restores a dead bar.

## Behaviour and numbers

### Terms

A **unit** is one vehicle with a warning system. A **bank** is a group of lamps that light together. A **programme** is a repeating table of pulses for all banks. **Emission time** is the time at which the unit makes light or sound, read from the **warning clock**.

The warning clock belongs to this item. It is a non-negative count of milliseconds that grows by `frame.dt × 1000` in each feature update and is saved with this item's record. Do not take flash phase from `game-clock`: it stands still in the capture harness and whenever the player has picked a time of day, so every lamp would freeze. Paused games call no feature update, so the warning clock pauses by itself. An ordinary frame adds at most 84 ms, because `src/main.ts` limits it. During a bus duty `src/main.ts` multiplies the step by five, up to 400 ms. The warning clock then adds one fifth of `frame.dt`, so patterns and pitch keep their real speed. The duty is running when `links.get(ctx.city)?.duty?.()` from `src/things/game-clock/live.ts` returns a number.

### Banks and colours

Each unit maps its lamps to ten logical banks: front left, front right, front centre, rear left, rear right, side left, side right, grille left, grille right and beacon. A small vehicle leaves banks empty. "Left" is the driver's side.

| Service | Left banks | Right banks | Front centre | Beacon | Siren |
|---|---|---|---|---|---|
| Police | red | blue | white | none | yes |
| Fire | red | red | white | none | yes |
| Paramedic | red | red | white | none | yes |
| Tow | amber | amber | none | amber | no |
| Municipal and utility service | amber | amber | none | amber | no |
| Snow or ice control | amber | amber | none | blue | no |
| Volunteer firefighter's own car | none | none | none | green | no |

The colours follow section 62 and the want line. Red on the driver's side of a police bar is chosen because it makes a cruiser's direction readable at night. It must be compared with a photograph of a local cruiser when `police-vehicle-fleet` is built. The Act requires blue for ploughing, although the wishlist entry for `snow-clearing-fleet` mentions only amber. Ploughs therefore get both: blue only while ploughing, salting or spreading, amber otherwise.

Linear RGB for red is (1, 0.015, 0.005) and for amber (1, 0.32, 0.01), both reused from [vehicle-lights](vehicle-lights.md). Blue is (0.01, 0.06, 1), green is (0.01, 1, 0.08) and white is (1, 0.94, 0.86). These three are chosen as saturated LED colours whose largest channel is 1, as the photometry records require.

Peak lens emission is 8 linear units for coloured banks and 12 for white. Both are chosen: vehicle-lights uses 2 for a tail lamp, and a warning lamp must still read at noon. The off state emits exactly 0.

### Flash programmes

One cycle is 60,000 ÷ 75 = 800 ms, from the 75 flashes per minute in the Code 3 tables. Phase A starts at 0 and phase B at 400 ms, which is the tables' alternating pair. Pulse widths are chosen, because the manuals omit them. No pulse is shorter than 50 ms, so each covers at least three frames at 60 frames per second.

| Pattern | Pulses within its phase, in ms | Lit time per cycle |
|---|---|---|
| Single | 0–360 | 360 ms, 45% |
| Double | 0–100, 175–275 | 200 ms, 25% |
| Quad | 0–50, 100–150, 200–250, 300–350 | 200 ms, 25% |

Every interval includes its start and excludes its end. The longest pattern ends at 360 ms, before the other phase begins at 400 ms, so phases A and B never overlap.

| Mode | Used by | Left | Right | Front centre | Beacon |
|---|---|---|---|---|---|
| Respond | police, fire, paramedic | double A | double B | single B | off |
| Clear | police, fire, paramedic | quad A | quad B | quad B | off |
| Block | police, fire, paramedic | single A | single B | off | off |
| Work | tow, service, plough | double A | double B | none | single A |
| Courtesy | volunteer | none | none | none | single A |

Grille and side banks follow their own side. White never shows to the side or rear, and is off in Block, following the NFPA overview and the Pathway park rule. Clear differs from Respond so that the crew's change of tone at a junction has a visible partner.

Each unit has a phase origin. When its lights turn on, origin = switch time − (hash(unit id) mod 800). The offset is chosen so that two parked cruisers do not flash in step. Changing mode keeps the origin. Phase = (time − origin) mod 800, evaluated in milliseconds. Example: with offset 0, phase 50 lights left in Respond, 125 lights nothing, 200 lights left again and 450 lights right.

### Drawing pulses at any frame rate

The displayed level of a bank is the fraction of the last displayed interval during which its pulse was lit, times its peak. For a frame covering 90.00 to 106.67 ms, a pulse ending at 100 ms gives 10 ÷ 16.67 = 0.60. This keeps the average brightness right at 30, 60 or 120 frames per second. Compute it from whole cycles plus the two partial ends. Intervals are capped at 100 ms. If a longer interval is passed to `level`, use its final 100 ms. If the interval is zero, use the exact state at that instant. In a pause there is no update, so the last drawn level simply stays.

A lens under one pixel wide would shimmer. Focal length in pixels at 500 pixels high and a 56° view is 250 ÷ tan 28° = 470. A 0.30 m lens at 150 m is therefore 0.30 ÷ 150 × 470 = 0.94 pixels. Each lit bank also draws a camera-facing glint whose diameter is the larger of the lens width and 2 pixels. Its emission is multiplied by (lens width in pixels ÷ 2)², limited to 1 and not below 0.15. The floor is chosen so that the lamp remains visible at 150 m, which the Act expects of a blue beacon. Glints use the depth test and the scene's fog, so walls, hills and heavy snow hide them. They show only within 80° of the bank's outward axis, except a beacon, which shows all around.

### Siren tones

The siren is a square-wave oscillator passed through a 300 Hz high-pass and a 3000 Hz low-pass filter. The filter band is the Pathway manual's. The square wave is chosen because electronic sirens drive a horn speaker with a hard-edged signal.

| Tone | Rate | Cycle | Rise share |
|---|---|---|---|
| Wail | 15 per minute | 4,000 ms | 45%, or 1,800 ms |
| Yelp | 220 per minute | 272.73 ms | 50%, or 136.36 ms |
| Phaser | 1,300 per minute | 46.15 ms | 50%, or 23.08 ms |

All three sweep 725 to 1800 Hz and back. Rates and range come from the PA300 manual. The sweep is exponential, chosen because equal musical steps in equal time sound even. During the rise, f = 725 × (1800 ÷ 725)^x with x from 0 to 1, and the fall mirrors it. At x = 0 the result is 725, at x = 0.5 it is 1142.4 and at x = 1 it is 1800. The rise shares are chosen: wail falls a little more slowly than it rises, like the mechanical siren it imitates.

Loudness rises 7 dB from the bottom to the top of the sweep, from the SAE figures. In decibels it is −7 + 7x. Each unit scales its rate by 1 + 0.02 × h, where h is a stable value from −1 to 1 taken from the unit id. That 2% is chosen so that two units drift apart instead of merging.

The air horn sums the harmonics of 65 Hz from the 5th, 325 Hz, to the 46th, 2,990 Hz. Harmonic n has amplitude 1 ÷ √n, chosen for a harsh but not hissing tone. Lower harmonics are left out because the speaker band starts at 300 Hz. It attacks in 30 ms and releases in 80 ms, both chosen to avoid clicks. It replaces the siren tone while it sounds, and the siren's phase continues underneath.

A change of tone starts the new tone at phase 0 with a 20 ms crossfade, matching the audio service's ramps. Turning the siren off fades it in 20 ms. Normalize every instrument to −14 dBFS root mean square at the top of its sweep. The game-level gain is 1.0, chosen so that a siren at its reference distance is the loudest road sound. The mixer audits loudness only for recordings, so nothing else levels a synthesized siren: the instrument itself must meet −14 dBFS. The audio service's limiter acts above 0.8.

Start every siren voice with `start({loop:true, programme})`, where `programme` returns the seconds elapsed since the tone began. The service then keeps the request when a voice loses its place, when sound is not yet allowed or during fast travel, and creates the instrument again at the right offset. A start without `loop` is dropped in those cases. The air horn is part of the same instrument, not a separate one-shot. Wrap each frame's `move` and `setGain` calls in the service's `batchLevels`, because each call on its own re-ranks all voices.

### Distance, delay and Doppler

Register the siren with reference distance r = 8 m and range R = 512 m. The range is the audio service's maximum, and a 118 dB siren carries at least that far. The service gives gain r ÷ max(r, d), so 100 m gives 0.080. Its edge fade starts at 0.75 R = 384 m and reaches 0 at 512 m.

Sound heard at time t left the siren at time t − L ÷ c, where L is path length and c = 343 m/s, the value already used in `src/sound.ts`. The tone schedule is mapped from emission to arrival time. Starting, stopping and changing tone are therefore heard late too. At 100.24 m the delay is 292 ms.

The heard pitch is multiplied by (c + a) ÷ (c − b). Here a is the listener's speed towards the source and b is the source's speed towards the listener, both in m/s. The audio service offers no pitch control, so the item's instrument applies it through its own oscillator's `detune`, equal to 1200 × log2(ratio) cents, set through `setTargetAtTime` with a time constant of 0.096 s, as in the existing road sounds. A step is 95% complete after 3 × 96 = 288 ms.

| Case at 20 m/s | b | Ratio | An 1800 Hz peak becomes |
|---|---|---|---|
| Approaching, 100.24 m away | +19.951 | 1.06176 | 1911.2 Hz |
| Beside the listener, 7 m away | 0 | 1.00000 | 1800.0 Hz |
| Leaving, 100.25 m away | −19.952 | 0.94503 | 1701.1 Hz |

Velocity comes from the vehicle body, never from the difference between two positions, so a teleport produces no chirp. Clamp each speed to ±100 m/s, which keeps the ratio between 0.55 and 1.82 even if both extremes combine. If a unit or listener jumps more than 5 m beyond its velocity in one update, restart the schedule at the correct phase with a 20 ms fade.

### Echo between buildings

The audio service has one general reverberation setting for outdoors. This item adds separate echoes from real facades.

1. Take building outline edges at least 4 m long on buildings at least 3 m high, within 100 m of the listener. Glass, brick and concrete all count.
2. Mirror the siren across each edge. Keep the edge if source and listener are both on its outer side, if the line from the listener to the mirror image crosses the edge, and if neither leg crosses another building.
3. Let D be the direct distance and L the reflected path length. Keep the echo if L − D is from 6 m to 85 m. Below 6 m (17 ms) it merges with the direct sound. Above 85 m (248 ms) it is a rare distant slap that would cost a voice.
4. Rank by target gain and keep the best two. Each is 0.7 × g(L), where g is the service's distance gain. The 0.7 reflection factor, about −3 dB, is chosen for a rough masonry wall.

Place each echo voice at the reflection point, 0.3 m in front of the wall. If it sat behind the wall, the service would muffle it as if the wall blocked it. The service then applies g(d2), where d2 is the distance from that point to the listener. The item sets the voice gain to 0.7 × g(L) ÷ g(d2). L is never shorter than d2, so this never exceeds 0.7. If g(d2) is 0, the gain is 0.

An echo has its own delay L ÷ c and its own Doppler, using the direction from siren to reflection point. Recompute the choice ten times a second and move the points smoothly in between. A new facade replaces a current one only if it is 1.5 dB stronger, with a 60 ms crossfade, both chosen to stop flicker between similar walls. When a reflection disappears, fade its voice over 60 ms.

The direct siren is muffled by walls through the service's normal obstruction rule. A siren around a corner can therefore be quieter than its echo, as in real streets.

Echo voices use a reverberation send of 0, and direct voices use the service's default. Compute the leg test in step 2 from the `campus.json` outlines taller than 1.6 m, since the facade that reflects must not count as an obstacle. The service's own `geometry.trace` does not see vehicles or terrain, so neither blocks a siren.

A listener indoors gets no separate echoes, and the mixer's vehicles bus already halves every outdoor vehicle sound for that listener. Do not add a second indoor factor. Open ground gives no echoes either.

### Inside vehicles

If the listener is in a closed vehicle, multiply all siren voices by 0.25 (−12 dB) and low-pass them at 1,800 Hz. With a window or door open, use 0.5 and 6,000 Hz. These are chosen to keep speech understandable in an ambulance cab. The mixer's own car factor for the vehicles bus is 1, so nothing is applied twice. The unit's own siren gets the same treatment and makes no echoes for its own occupants, whose extra path changes too quickly to read as an echo.

### Voices

Each audible siren uses one direct voice. The two nearest also get up to two echoes. At most four units sound at once, so the limit is 4 + 4 = 8 of the audio service's 48 voices, or of 32 where the mixer runs at its lower voice limit. Units beyond the nearest four keep their state and phase without a voice. A unit must be 10 m closer than a sounding one to take its place, which is chosen to prevent swapping. Direct voices use the mixer role `danger` and echoes use `environment`. All use the vehicles bus.

### The crew's switches

The panel has three controls: lights (off or on), tone (off, wail, yelp or phaser) and air horn (momentary). Turning on a siren turns on the lights, because the right of way depends on both. Turning off the lights turns off the siren.

**Player as driver.** K toggles the lights. U toggles the siren, starting with wail. A press of U shorter than 400 ms acts on release. Holding U for 400 ms sounds phaser until release, and the previous tone then returns. With the siren on, a horn tap under 250 ms swaps wail and yelp on release, as on the PA300. Holding the horn for 250 ms sounds the air horn until release. With the lights on and the siren off, the horn button sounds the air horn at once. With the lights off, it is the ordinary horn. No current source or finished spec binds K, U or Y. N, X and Q are taken by `screen-reader-menus`, `third-person-camera` and `held-item-use`, and L, B, H, G, comma and period by `vehicle-lights`. The horn button belongs to `driving-controls-and-camera`; until it exists this item binds Y while the player sits in an equipped unit. The keys work only in the driver's seat of an equipped unit, and never while a menu, the map or the phone is open. Gamepad and touch layouts come from the same item, which receives four named actions. There is no on-screen prompt. `help-and-controls-reference` must list K, U and Y in the same change, because its check fails on an unlisted key, and the buttons on the vehicle's panel light up.

In a tow or service vehicle K toggles the amber lamps and U does nothing. In a volunteer's car K toggles the green lamp, which works only while that person is proceeding to a call.

**Crew without the player.** The highest matching row wins, evaluated four times a second.

| Situation | Lights | Sound |
|---|---|---|
| No urgent order | off | off |
| Parked at the scene, or parking brake set | Block | off |
| Urgent, stopped at a red light | Clear | yelp, with air horn bursts |
| Urgent, under 3 m/s for 2 s with a vehicle within 15 m ahead | Clear | phaser, with air horn bursts |
| Urgent, near a junction | Clear | yelp |
| Urgent, quiet approach | Respond | off |
| Urgent, open road | Respond | wail |

- "Near a junction" begins at the larger of 60 m and 5 s of travel, so 60 m at 12 m/s and 100 m at 20 m/s. It ends 15 m past the far side. Five seconds is chosen to give a crossing driver time to notice and brake.
- An air horn burst lasts 1,200 ms, inside the one to two seconds in the FRA summary, with at least 4,000 ms between starts.
- A tone is held for at least 2,000 ms before another replaces it, except when parking, cancellation or a red light requires a change. This is chosen to stop chatter at the row boundaries.
- "Quiet approach" applies in two cases. Police use it within 400 m of a scene where the dispatcher marked a crime in progress. Any service uses it from 23:00 to 06:00 when there is no person or vehicle on the route within 100 m and no junction within 150 m. Both sets of distances are chosen. The unit then has no exemption and must obey signals.
- At a red light the unit makes a full stop first. The siren must have sounded continuously for 2,000 ms before `rules-of-the-road` is told that the crew claims the exemption.
- Arrival requires a speed below 0.3 m/s for 500 ms at the ordered place. The sound stops at that moment and Block begins.
- If an order is cancelled, the crew turn both off after 1,000 ms, chosen as the time to hear the message and reach the panel.
- An ambulance leaving with a patient uses the priority of its transport order. A stable patient travels with both off.

Tow and service crews use Work from the moment they stop to work until they rejoin traffic. A tow truck also uses it while towing. Ploughs use Work with the blue beacon while the blade is down or the spreader runs. A volunteer uses Courtesy while driving to a call and turns it off on arrival at the station or scene.

### What others can see and hear

**What residents remember.** Each `perception.emit` writes one observation into the memory of every resident who hears it. Emitting every second would flood hundreds of memories. Emit once when a unit's siren starts and again every 60 s while it sounds, never sooner, chosen so that one passing ambulance is one memory. Air horn bursts are not emitted separately. The event has kind `siren` and must pass `R: 512`, because the kind's own range is 128 m. It needs the owner `emergency-lights-and-sirens`, a serial exactly one higher than the last, the player's elapsed time in seconds, `world: 'waterloo'`, `revision: 0`, `points: []` and the sound's position. Perception subtracts 16 m of range for a wall, 8 for a door or panel, 4 for glass and 24 for a floor or hill. The player's volume does not affect it. Its cost at 512 m has never been measured, so measure it before milestone 5. The observation stays with its hearer: the game's gossip carries only the station shove story, so nobody passes on news of a siren.

**What drivers and other items ask.** They call `warningAt`, which writes nothing to memory. `sounding` is true when path length plus the same losses is at most 512 m. `seen` is worked out by this item, because perception's sight stops at 40 m in daylight and 4 m in the dark and knows nothing of lamps. A unit is seen when it is within 300 m (chosen, twice the 150 m the Act asks of a blue lamp), any bank of its current mode faces the point within 80°, and `audio-system`'s `geometry.trace` between lamp and eye is at most 0.5. A wall gives 1, a solid door 0.75, glass 0.5 and an opening 0. Vehicles and hills do not block this trace, which is a known simplification. In haze the distance is limited to 1.5 ÷ the scene's fog density, where about 10% of the light remains (chosen). A clear noon density of about 0.0025 leaves the full 300 m, and a snowy night of about 0.0092 gives 163 m. The answer covers a whole 800 ms cycle, so nobody loses sight of a cruiser between pulses.

**Captions.** Attach the `siren` category to the direct voice only, before it starts, and update `closingSpeed` through the lease. Echo voices get no caption, or one siren would show three lines. While the air horn sounds, change the category to `horn` and then back.

## States and edge cases

**Power and damage.** Lamps and siren use the vehicle's permanent battery feed, so they work with the engine off. A flat battery darkens and silences everything while the switches keep their positions. A broken lamp stays dark and its partner continues. Speaker condition runs from 0 to 100. At 0 it is silent. From 1 to 30 it plays at half gain through a 1,200 Hz low-pass. Above 30 it is normal. A unit without a siren cannot claim a red-light exemption.

**Crash or abandoned vehicle.** The switches stay where they were. If the driver leaves, dies or is thrown out, the park rule applies only if the vehicle is actually in park. A wrecked ambulance can therefore keep wailing until someone turns it off or the battery dies.

**Theft.** A stolen unit's panel works for the thief. A stolen cruiser with its siren on is still a siren to every witness. `police-response` decides what follows.

**Interrupted input.** Losing keyboard focus, opening the map or leaving the seat releases momentary controls. Latched ones stay. A tone chosen by the player is not changed by crew rules while the player drives.

**Pause and speed-up.** Pause freezes flash phase and fades sound in 20 ms. Resume continues at the same phase. Skipping or choosing a time of day changes the game clock and not the warning clock, so the phase does not jump. Crew timers such as the 2,000 ms siren rule also use the warning clock. Never replay old pulses.

**Fast travel.** The audio service silences the world while the player is away. On arrival, sirens near the new place begin at their current phase, without a backlog.

**Off-screen units.** `offscreen-city-simulation` stores a unit's pose, speed and call status, but no lights, tone or origin. This item keeps those in its own record under the same unit id, so a unit that becomes a real vehicle is already in the correct phase. The service makes a unit real when a fixed circle around it, the operator adapter's `reach`, touches a loaded resident map page. That is not a distance from the player. While a unit is remote, sound its siren from the pose and speed that `unit(id, instant)` returns, within the normal 512 m. The adapter's `clear` can refuse to make a unit real. A unit still remote within 100 m (chosen) of the listener therefore fades to silence, so no siren passes without a vehicle.

**Save and load.** Save the warning clock and, for each unit, its id, lights switch, tone, tone start, origin, crew situation, last burst time, last command serial and controlling authority, as plain JSON. On load, restore the phase from the saved clock. The feature's `accepts` must let an unknown tone through and `setup` then turns it off with one warning, because `src/feature-modules/storage.ts` protects a rejected record and the feature could never save again. Fleets call `equip` after this item loads, so a saved row without a vehicle is not yet an error. Keep it pending until its id is equipped. Keep at most 64 pending rows and drop the oldest first (chosen). Request a checkpoint only when a switch changes, never each frame.

**Startup and failures.** An error thrown in any feature's `setup` stops every feature and the map, so `setup` must not throw when an optional provider is missing or a saved row is bad. An error in `update` releases this feature and those that depend on it. A bad `equip` row is refused with one warning that names the owner and the field, and other units still work. Call each subscriber inside a guard after the state is final. One that throws is reported and the rest still run. Subscribers must only note the change, because a slow one delays the frame.

**Late or duplicate results.** Each command carries a serial number and vehicle revision. An older command is ignored. If two owners command one unit, the seated player wins over the crew, and the crew over the dispatcher.

**Audio unavailable.** Before the browser allows sound, switches, lamps and residents' hearing work. Captions do not, because `audio-system` publishes a cue only for a live voice. When sound starts, a siren joins at its current phase. The service restores a refused looping voice by itself, so add no retry timer.

**Weather and season.** Rain and snow do not change patterns. Heavy snow and fog dim distant glints through the scene's fog. By the formula in `src/atmosphere.ts`, a snowy night lets about 15% of a lamp's light through at 150 m. Snow never covers the lamps, which is a simplification.

**Glass, walls and floors.** Lamps shine through clear glass and are blocked by walls. Sound passes both, muffled by the service.
**Tunnels and parkades.** These use the audio service's indoor setting, without separate echoes.

**Flash sensitivity.** Until `photosensitivity-safeguards` exists, a browser request for reduced motion makes every mode use Single. Each side then flashes 75 ÷ 60 = 1.25 times a second, and both sides together 2.5 times, under the limit of three. Colours and tones are unchanged. Two units can still exceed three in one part of the screen, so the full safeguard belongs to that item.

## Interfaces

Code goes in `src/things/emergency-lights-and-sirens/`, with tests and tools in `tools/things/emergency-lights-and-sirens/`. No recordings are shipped, so there are no sound rights to clear.

```ts
type Service='police'|'fire'|'paramedic'|'tow'|'service'|'snow'|'volunteer'
type Mode='off'|'respond'|'clear'|'block'|'work'|'courtesy'
type Tone='off'|'wail'|'yelp'|'phaser'
type Bank='frontLeft'|'frontRight'|'frontCentre'|'rearLeft'|'rearRight'|'sideLeft'|'sideRight'|'grilleLeft'|'grilleRight'|'beacon'
interface EmergencyWarnings{
  equip(owner:string,row:{unit:string,service:Service,banks:Partial<Record<Bank,string[]>>,speaker?:string}):()=>void
  command(c:{unit:string,serial:number,revision:number,by:'player'|'crew'|'dispatch',lights?:boolean,tone?:Tone,airHorn?:boolean}):'accepted'|'unchanged'|'refused'
  situation(unit:string,s:{urgent:boolean,quiet:boolean,scene?:[number,number,number],working?:boolean}):void
  read(unit:string):{mode:Mode,tone:Tone,airHorn:boolean,originMs:number,sirenSinceMs:number|null}|null
  level(unit:string,bank:Bank,fromMs:number,toMs:number):number
  sources(bounds:Bounds,fromMs:number,toMs:number):readonly WarningSource[]
  warningAt(point:[number,number,number]):readonly {unit:string,distance:number,seen:boolean,sounding:boolean,closing:number}[]
  soften(filter:((level:number,unit:string,bank:Bank,ms:number)=>number)|null):()=>void
  subscribe(fn:(change:{unit:string,revision:number,ms:number})=>void):()=>void
}
```

`WarningSource` holds unit, bank, world position, outward axis, linear RGB, current level and intact state. All `ms` values are warning-clock milliseconds. A call to `command` with both lights off and a tone set is refused. An unknown unit, tone or controller is also refused, and an unknown service or bank is refused by `equip`. Each refusal gives one warning that names the value, never silence.

**What this item uses, and its fallback while the provider is missing**

| Provider | Use | Fallback |
|---|---|---|
| `vehicle-lights` (spec finished, not built) | Bind rows through `bindEquipment`; write lens emission through its keyed warning banks; read supply | Set emission on lens meshes named in `equip`, with supply always on |
| `vehicle-framework` (spec finished, not built) | Lamp and speaker sockets, body velocity, condition, driver, windows | A fixture vehicle with fixed sockets and full condition |
| `vehicle-audio` (no spec) | Ordinary horn, and a shared cabin factor if it defines one | The game has no horn today. Use the 410 and 510 Hz two-tone horn planned in `traffic-driver-ai`, and this spec's cabin values |
| `audio-system` (built) | `register` one source per voice with an `Instrument` | None required |
| `audio-mix-and-priorities` (built) | Roles `danger` and `environment` | None required |
| `junction-control-and-signal-timing` (built) | Signal state, through `network.at(site)`, `controllerAt` and `aspect(movement, role)`. Check that the site exists first, because an unknown one can fall through to the primary controller | None required |
| `traffic-driver-ai` (spec finished, not built) | Vehicle ahead, distance to junction, and moving the crew's vehicle | Lane distance from `src/traffic.ts`. Nothing drives a crew yet, so test units follow a fixed profile |
| `perception` (built) | `emit` for residents' hearing | None required |
| `offscreen-city-simulation` (built) | Pose and speed of remote units | None required |
| `emergency-dispatch` (no spec) | Urgency, quiet approach and scene, through `situation` | Test commands only; no invented calls |

None of the items in the next two lists has code yet, and most have no spec. `rules-of-the-road` and `traffic-driver-ai` have finished specs only. Each hook below is what this item offers them, not a connection that works today.

**Hooks for items that depend on this one**

- `emergency-light-washes` calls `sources` each frame and draws the coloured light on walls, trees, snow and wet roads. This item does not register flashing records with `night-light-rendering`. That registry rebuilds its index after every patch, so flashing ten banks per unit through it would be costly. The washes item needs a moving batch path.
- `photosensitivity-safeguards` installs one filter through `soften`. It applies to lens, glint and washes together.
- `yielding-to-emergency-vehicles` calls `warningAt` with a driver's position and registers its own manoeuvre with `traffic-driver-ai`. It also reads mode Block or Work for the move-over rule.

**Hooks for related items**

- `police-vehicle-fleet`, `fire-apparatus`, `paramedic-vehicles`, `tow-trucks`, `municipal-service-fleet` and `snow-clearing-fleet` call `equip` with their lamp and speaker sockets.
- `police-response`, `fire-response` and `paramedic-response` call `situation`. `job-paramedic` and `job-tow-truck-driver` put the player in the seat and use the same panel.
- `rules-of-the-road` reads `sirenSinceMs` and mode to test a claimed exemption.
- `traffic-driver-ai` can use `warningAt` for its rule that a chase ends when a siren is within 60 m. Its spec has no other siren rule.
- `visual-sound-indicators` and `vehicle-hud` use `read` and the caption events.

**Migration.** The current game has no siren or light-bar code to replace. The road sounds in `src/sound.ts` keep their own Doppler calculation until `vehicle-audio` replaces them. There is no saved light or siren state to convert. The `lights` and `siren` flags in `tools/things/offscreen-city-simulation/work.mjs` are only a test's call payload. The simulation's unit classes are police, fire, ambulance, plow, garbage, courier and repair. Map ambulance to paramedic, plow to snow and repair to service. There is no tow class, so tow trucks stay local until one is added.

## Coverage

The item covers every vehicle in Waterloo and Kitchener whose fleet item supplies warning lamps. Each vehicle is equipped by service, so no list of coordinates is stored.

| Service | Real scope | Where units appear |
|---|---|---|
| Police | Waterloo Regional Police, and Provincial Police on the highway | Patrol zones, divisions and calls |
| Fire | Waterloo's four stations and Kitchener's seven, from the `fire-response` entry | Stations and calls |
| Paramedic | 87 vehicles, 62 of them ambulances | Thirteen stations, hospitals and calls |
| Tow, municipal, utility | All vehicles their fleet items define | Work sites, yards and roads |
| Snow | All vehicles their fleet item defines | Plough routes in snow or ice |
| Volunteer | Residents who belong to a township department | Roads between their home or work and the township |

Volunteers belong to Woolwich, Wellesley, Wilmot and North Dumfries, outside most of the map. A green lamp is therefore uncommon. It appears only when `resident-model`, which has no such mark today, marks a person as a volunteer and that person is called. Never scatter green lamps among ordinary traffic. If no such resident exists, the game shows none and the coverage tool reports that fact.

The tool `node tools/things/emergency-lights-and-sirens/coverage.mjs` lists every defined vehicle model with a warning emitter. It reports missing sides, wrong colours, a siren on a tow or volunteer vehicle, and a blue lamp facing forward on anything except police or a snow vehicle. Zero errors are required. Campus special constables, school buses and rail-crossing lights are not equipped here.

Echo works wherever `public/assets/campus.json` has building outlines and heights, which currently means 2,391 buildings. New map tiles join by supplying the same outline and height.

## Art direction

This item has no models of its own. Fleet items make the bars, lenses and speakers. Lens emission must keep its colour at full brightness in daylight, and must not turn white at the centre except in a white lamp. The glint is a soft round dot without rays or a lens-flare pattern. The panel's buttons glow only for functions that are on.

There is no reduced version of a pattern. Near and far units use the same level at the same time. All glints share one instanced draw, two triangles per bank. Lenses belong to the vehicle's mesh. Batched and individual glints may differ by at most 1 code value per colour channel.

## Milestones

```json
[
  {"title":"Flash programmes, service colours and lamp output","goal":"A fixture vehicle for every service shows its correct colours and modes from the warning clock, at any frame rate, with glints visible at distance, pause, save, power loss and broken lamps handled. Delivers walk.emergencyLab and its capture adapter."},
  {"title":"Siren tones with travel delay and Doppler","goal":"Wail, yelp, phaser and air horn are synthesized live, change without clicks, arrive late with distance and shift pitch correctly for a moving unit and a moving listener."},
  {"title":"Echoes from real facades and cabin sound","goal":"Up to two echoes per nearby siren come from actual building walls with the right delay, direction, level and pitch, and closed vehicles muffle the sound."},
  {"title":"Player panel and crew switching","goal":"The player can work lights, siren and air horn while driving, and crews choose lights and tones from junctions, blocked lanes, red lights, arrival and cancellation. Adds the K, U and Y keys to the help list and to the capture harness's allowed keys."},
  {"title":"Every service across the map, hooks and cost","goal":"All supplied fleets in both cities are equipped and audited, dependent items can read, soften and react to warnings, off-screen units keep phase and can be heard, residents hear a siren once, and a crowded scene meets the cost limits."}
]
```

## Acceptance checks

These checks were worked out from code, map data and published equipment figures. None has been run. The build machine is Ralph, the Apple silicon Mac mini.

**Shared setup.** The capture harness exists. `walk.emergencyLab` does not. Milestone 1 delivers it for local test builds with `reset`, `vehicle`, `at`, `command`, `advance`, `state`, `levels`, `restart`, `record` and `dispose`. Milestone 2 adds `render`, milestone 3 `listener` for cabin and room fixtures, and milestone 4 `seat` and `crew`. No emergency vehicle model exists, so every check up to 14 uses plain fixture vehicles from the lab.

- *Sound.* The harness records no audio. `render` runs the shipped instruments in an `OfflineAudioContext` with 2 channels at 48,000 samples per second, as `acoustic-qa.ts` does for the audio service.
- *Case fields.* Use seed 317, a viewport of 800 × 500 at 56°, language en-CA and time zone America/Toronto. One tick is 1/60 s. Condition D has `when` "2026-06-16T12:00:00-04:00" and `sky` "Clear". Condition S has `when` "2026-12-14T21:00:00-05:00" and `sky` "Snow". The harness holds the game clock still, so patterns run from the warning clock.
- *Start.* The harness has the gates `game`, `fonts`, `terrain` and `pose`, and gates that an adapter supplies. The lab registers an adapter through `registerCapture`. Add `emergency-lights-and-sirens/ready` to the case's `wait` list. That moment is 0 ms.
- *Restart.* `restart` saves, then runs `host.stop()` and `host.start()`. Lab fixtures vanish with the old session, so the lab creates them again with the same unit ids before anything is read.
- *Defaults.* Phase hash offset and rate variation are 0 unless a check says otherwise. Ambient traffic is removed unless named. Heights are above local ground.

- **Place L**, Lester Street: listener at x 569.025, z −454.580, ear 1.60 m, yaw 0.164, facing a unit at x 565.56, z −475.50. That unit point is 460 m along drive 26 in `campus.json`, whose direction is (−0.4791, −0.8778).
- **Place C**, Columbia Street West: listener at x −986.386, z −225.623, ear 1.60 m, yaw −2.686, facing drive 0. The closest lane point is 2,100 m along the drive and 7.00 m away. The nearest building wall is 106.8 m from the listener.
- **Wide camera**: a `fixed` camera 45 m above the listener, pitch 1.2 rad down, same yaw, recorded separately from the player camera. By geometry it covers the ground from about 5 m behind the listener to 52 m ahead.

Both listener points are outside every building outline and road surface in the map data. L is beside a driveway and C is about 2 m from a footpath. Terrain, trees and framing at both have not been seen.

1. **Milestone 1, normal view.** At L in D, set a police unit to Respond at 0 ms, facing the player. Read levels at 50, 125, 200, 300, 450, 600 and 850 ms. Expect left red lit, none, left, none, right blue with front white, right with white, and left. For 600 ms the right double pulse runs from 575 to 675, and the white single from 400 to 760. Save a player image at each time. The images must agree with the levels.
2. **Milestone 1, service colours and wide view.** At L in S, place one fixture of each of the seven services along drive 26, 8 m apart from 452 to 500 m. They then lie 12 to 59 m ahead of the player. Move the wide camera 15 m forward so that it covers them all. Run 1,600 ms with Block for police, fire and paramedic, Work for tow, service and snow with `working:true`, and Courtesy for the volunteer. Record the wide camera and the player, and read `levels` and `sources` for units that a nearer one hides. Every service must show only the colours in the table. White must be 0 throughout. The snow unit alone shows a blue beacon, and the volunteer alone shows green.
3. **Milestone 1, frame-rate edge.** Sample Respond over 8,000 ms at 30, 60 and 120 frames per second. There are 10 cycles, so each left bank must total 10 × 200 = 2,000 ms of light within 0.1 ms in all three runs. For the frame from 90.00 to 106.67 ms expect 0.60 ± 0.01. The game never passes a long frame, because it limits a frame to 84 ms. Test the cap by calling `level(unit, 'frontLeft', 0, 2500)` directly. Only 2,400 to 2,500 ms may count, which is phase 0 to 100, so expect full level.
4. **Milestone 1, interruption.** Start Respond at 0 ms. Pause at 210 ms for 5 real seconds, resume, save at 450 ms, use the lab's `restart` and read at 450 ms before advancing. The left bank stays lit throughout the pause. After the restart the unit is pending until the lab equips the same id. Then the right bank is lit and the origin is unchanged. Also save one row whose id is never equipped and one with tone `hilo`. The first stays pending through a second save, the second loads as off with one warning, and every other feature still runs. Break one right lens at 500 ms and cut supply at 850 ms. At 600 ms the other right banks remain lit. At 860 ms every level is 0 and the switch still reads on.
5. **Milestone 1, distance.** At C in S, put a snow unit in Work 150 m from the camera with its beacon lit. At least 2 adjacent pixels, the glint's minimum width, must be bluer than the unlit image by 8 code values or more. By calculation the glint emits 8 × (0.94 ÷ 2)² = 1.77 units and about 15% passes the snow haze, leaving 0.27. Whether that gives 8 code values after exposure is not known, so measure it first. If it does not, raise the glint floor, not the tolerance. Move a building fixture between them and require no difference.
6. **Milestone 2, tones.** Render each tone for 8 s from a stationary unit at 8 m, without echoes or reverberation. Measure 2 wail cycles, 29 full yelp cycles and 173 full phaser cycles, since 8,000 divided by 4,000, 272.73 and 46.15 gives 2.00, 29.33 and 173.33. Lowest and highest fundamentals must be 725 and 1800 Hz within 1%. Wail must reach 1142.4 Hz within 1% at 900 ms after emission starts. Peak level must be 7 ± 0.5 dB above the bottom of the sweep before filtering. The air horn must have peaks at multiples of 65 Hz from 325 to 2,990 Hz. No sample step at a tone change may exceed the largest step within steady tones by more than 5%.
7. **Milestone 2, Doppler and normal view.** At C in D, drive an ambulance along drive 0 at a constant 20 m/s from 2,000 m to 2,200 m, arriving abreast at 5.0 s and ending at 10.0 s. Put its speaker at ear height and replace the tone with a steady 1800 Hz calibration signal. For sound emitted at 0, 5 and 10 s expect 1911.2, 1800.0 and 1701.1 Hz, each within 0.5%. For these pitch readings, use separate runs that freeze the unit's position at 2,000, 2,100 and 2,200 m for 1,000 ms while keeping its reported velocity at 20 m/s. Read the pitch from 500 to 1,000 ms after the sound arrives, more than five of the 96 ms time constants, so that the smoothing has settled. Those sounds arrive 292, 20 and 292 ms after emission, within 10 ms. Record player and wide videos with wail in a second run.
8. **Milestone 2, jump edge.** At C, teleport the sounding unit 200 m between two ticks, then teleport the player. The pitch ratio must stay between 0.94 and 1.07 throughout, and each jump must fade for 20 ms. Turn the siren off with the unit 100.24 m away and require sound to continue for 292 ± 20 ms.
9. **Milestone 3, echo and normal view.** At L in D, use a stationary siren at ear height, 21.21 m away. Exactly two echoes must be chosen:

| Building id | Path L | Delay after direct | Combined gain | Side |
|---|---|---|---|---|
| 1200703036 | 34.04 m | 12.83 ÷ 343 = 37.4 ms | 0.7 × 8 ÷ 34.04 = 0.165 | right, pan +0.57 |
| 204014207 | 36.96 m | 15.75 ÷ 343 = 45.9 ms | 0.7 × 8 ÷ 36.96 = 0.152 | left, pan −0.96 |

   The direct gain is 8 ÷ 21.21 = 0.377. Allow 1 ms, 0.3 dB and 0.05 pan. Then give the unit a velocity of 15 m/s along the drive while holding its position. Expect ratios of 0.9603 direct, 0.9751 and 0.9777 for the echoes, within 0.002.
10. **Milestone 3, open ground and wide view.** Repeat the pass at C. The shortest reflected path in the pass is 192.2 m, off building 148285604 with the unit at 2,051 m along the drive. It is 142.7 m longer than the direct path. With the unit abreast the shortest is 274.5 m. Both exceed the 85 m extra limit, so the echo count must be 0 for the whole pass. Record the wide camera with debug lines and require no reflection lines.
11. **Milestone 3, room and cabin edge.** At L, put the listener in a closed vehicle fixture and compare this item's own voice gain, before the mixer, with the open air. Expect 0.25 within 0.01, then 0.50 with a window open. Move the listener into an interior fixture and require zero echo voices within 160 ms, which is up to 100 ms for the next choice plus the 60 ms fade. This item's gain there must be 1.0 and the mixer's indoor factor 0.5, not both halved.
12. **Milestone 4, player controls.** At C in D, use the lab's `seat` to make the player the driver of a police fixture, because today the player can drive only parked cars. `tools/things/capture-harness/schema.mjs` rejects K, U and Y until this milestone adds them. Press K at 0 ms and U from 1,000 to 1,100, tap the horn, Y, from 2,000 to 2,100, hold it from 3,000 to 4,000, hold U from 5,000 to 6,000, then press K at 7,000. Expect Respond from 0, wail from 1,100 because a short press acts on release, yelp from 2,100, air horn from 3,250 to 4,000, yelp again, phaser from 5,400 to 6,000, yelp again, and everything off at 7,000. Each edge may be late by one tick, 16.7 ms. Record player and wide videos.
13. **Milestone 4, crew rules.** At C in D, use a lab road with a red signal and its line at 300 m. No crew driver exists, so the lab moves the unit on a fixed profile and this check tests only the switching. Decisions run every 250 ms, so each change may be up to 250 ms late.
    - *Approach.* The unit starts at 0 m at 20 m/s with an urgent order. Expect yelp when 5 × 20 = 100 m remain, at 10.0 s. It brakes at 3 m/s² from 232.3 m at 11.617 s and stops at 299 m at 18.283 s, since 20² ÷ 6 = 66.7 m and 20 ÷ 3 = 6.667 s. Expect Clear, yelp and one air horn burst of 1,200 ms after the stop. The siren has sounded for longer than 2,000 ms, so the exemption may be claimed at once.
    - *Late siren.* In a separate run the order becomes urgent when the unit is already stopped at the line. The claim must come no sooner than 2,000 ms after the siren began.
    - *Blocked lane.* Reset with no junction, the unit at 2 m/s and a stopped car 10 m ahead. Expect wail first, then phaser and Clear between 2.0 and 2.25 s.
    - *Cancel.* Cancel the order and expect both off 1,000 ms later.
14. **Milestone 4, arrival and wide view in S.** At L, move a fire unit along a lab profile to its ordered scene. After 500 ms below 0.3 m/s expect silence and Block, with white at 0. Empty the driver's seat and require no change for 60 s. Then run a second case whose `when` is "2026-12-14T02:00:00-05:00", because the harness sets the clock only from that field. On an empty lab road at 12 m/s, expect Respond without siren until 150 m before a junction, then wail, then yelp and Clear at 60 m, which is 90 ÷ 12 = 7.5 s later. Record both views.
15. **Milestone 5, coverage.** Run the coverage tool over all installed models. Require zero errors and list each service without a supplied fleet as "waiting", not as passed. No fleet is installed today, so the first run would list all seven services as waiting. For each emergency service that is installed by then, drive one unit from its base to one address in Waterloo and one in Kitchener in D, and take a player and a wide image on each route. If none is installed, do the same with a fixture unit of each siren service on drives 26 and 0.
16. **Milestone 5, off-screen edge.** The harness holds the game clock, so the real off-screen simulation would not move. Use `walk.cityServices`, present only on localhost with `?qa`, which runs a separate simulation on its own clock. The lab reads units from it instead of the real service. Its `register` takes the lab's adapter and `step` advances it beside the warning clock. Start an ambulance 700 m from the player, command wail and order it towards the player. There must be no voice beyond 512 m. Within 512 m the siren must sound from the remote pose. When the unit becomes a real vehicle, mode, tone and phase must match within one tick, and there must be one direct voice, not two. During the drive use both `restart` controls, the lab's and the simulation's, and require the same after the lab equips the id again. In a second run make the adapter's `clear` return false, and require silence once the unit is within 100 m.
17. **Milestone 5, dependent hooks.** Install a filter that returns half of each level and require lens, glint and `sources` all to halve. Remove it and require exact original levels. At L, `warningAt` must return the unit at 21.21 m with `seen` and `sounding` true, and `seen` false when a wall fixture stands between. Run the siren for 10 s with two air horn bursts and require exactly one perception event of kind `siren` with `R` 512. At 61 s require a second. A subscriber that throws must not stop another from being called. Compare batched and individual glints in D and S and require a difference of no more than 1 code value per channel at each of the 400,000 pixels.
18. **Milestone 5, cost.** At L in S on Ralph, place 12 units with all ten banks equipped, in Respond, with sirens on. Take 3 paired runs of 600 frames with and without this item. The median added update time must be at most 0.6 ms and the median added frame time at most 1.0 ms. Added draw calls must be at most 2 and glints at most 12 × 10 × 2 = 240 triangles. There may be no more than 8 siren voices. The time limits are chosen, not measured, as 5% of the performance budget's 20 ms laptop frame, with 0.6 ms of that for updates. Time one 512 m `emit` separately, because it runs at most once a minute per unit. The builder must measure it with the usual residents before setting its limit. The whole scene must also pass its own frozen limits.

## Out of scope

- Models, materials and mounting of light bars, grille lamps, beacons and speakers, which belong to the vehicle fleet items.
- Coloured light on buildings, snow, trees and wet roads, which belongs to `emergency-light-washes`.
- How drivers pull over, freeze or move across, which belongs to `yielding-to-emergency-vehicles`.
- Which unit goes to a call and how urgent it is, which belong to `emergency-dispatch` and the response items.
- The complete flash-safety option, which belongs to `photosensitivity-safeguards`.
- Ordinary horns, engines, tyres and back-up beepers, which belong to `vehicle-audio` and the fleet items.
- Hi-lo and mechanical siren tones, public address speech and police radio. The want line does not ask for them.
- Building fire alarms and burglar alarms, which belong to `alarms-and-security-sounds`.
- Traffic-signal pre-emption. `junction-control-and-signal-timing` gives no such grant today.
