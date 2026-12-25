# Underwater and swimming sounds

## Summary

When the player's ears go below the surface, everything they hear turns dull and narrow within a tenth of a second, and bubbles and a heartbeat come in close. When their ears come up, the water drains off, the world returns and they gasp according to how much breath they used. At the surface each hand that enters the water makes its own splash, breaths follow the turn of the head, and a wet player drips after climbing out. Indoor pools, outdoor pools, lakes, ponds and creeks each have their own reverb and splash character. The item is a new Thing on the existing audio system and mixer, with one small addition to the mixer graph so that the player's own underwater sounds stay clear while the rest is muffled. It only makes sound. It never changes movement, breath, damage or saves.

## References

Pages were read on 24 December 2026. No footage was played or timed for this spec, so no value below is claimed to come from a video. Nobody has listened to the recordings listed here.

**Games**

- [Ironwail `snd_mix.c`](https://github.com/andrei-drexler/ironwail/blob/master/Quake/snd_mix.c), a maintained source port of the Quake engine, commit of 11 January 2026. Its underwater effect moves at 4 per second, so it takes 0.25 s to arrive and 0.25 s to leave. Its low-pass moves 1/12 of the way per sample at 44,100 Hz, which is a cutoff near 611 Hz falling 6 dB per octave.
- [Fortnite players hear underwater sound on land](https://www.dexerto.com/fortnite/epic-responds-bizarre-fortnite-bug-forces-players-underwater-1336123), Dexerto, 3 March 2020. A bug left sound "muffled" as though the player were swimming underwater. So Fortnite, the direction page's model for swimming, muffles its mix below water. It gives no numbers.
- No source was found for how GTA V filters sound underwater, so this spec makes no claim about it.

**Hearing and water**

- [Human hearing under water](https://sciencedaily.com/releases/2022/05/220524100521.htm), University of Southern Denmark, 24 May 2022, on [Sørensen and others, Hearing Research 420](https://doi.org/10.1016/j.heares.2022.108484). Hearing under water was best at 500 Hz, at 71 dB. People misjudged direction by up to 90°. Hence the narrow stereo image.
- [Sound in a swimming pool](https://www.mdpi.com/1424-8220/22/3/1162), Misiurewicz and others, Sensors 22(3), 3 February 2022. Underwater echo in real pools fell into the noise after about 0.25 s, with a time constant near 0.125 s and many strong reflections. A 60 dB decay is 6.91 × 0.125 = 0.86 s.
- [Reduce natatorium noise](https://www.aquaticsintl.com/?p=9604), Aquatics International, 14 April 2015. An untreated pool hall averages 6 to 8 s of reverberation at 500 Hz, and a good target is 1.5 to 2 s.
- [Diving reflex](https://en.wikipedia.org/wiki/Diving_reflex), Wikipedia. A real heart slows by 10 to 25% under water. The rising heartbeat here is a deliberate departure, because it tells the player that breath is running out.
- [Front crawl stroke rates](https://pmc.ncbi.nlm.nih.gov/articles/PMC6942486/). The search result gives about 39 to 41 cycles a minute for national-level swimmers. The page itself would not open. The game's 51.7 is brisk, and the sounds follow its arms.

**Recordings to consider**

| Page | Licence | Length and date | Possible use |
| --- | --- | --- | --- |
| [felix.blume, water splash](https://freesound.org/s/434978/) | CC0 | 13.5 s, 19 Jul 2018 | Small splashes |
| [lurpsis, jumping to a lake and swimming](https://freesound.org/s/444015/) | CC0 | 42 s, 22 Oct 2018 | Lake entry and strokes |
| [blaukreuz, jump from about 3 m](https://freesound.org/s/195877/) | CC0 | 24 s, 1 Aug 2013 | Large splash |
| [InspectorJ, pool jump](https://freesound.org/s/352105/) | CC BY 4.0 | 4 s | Pool splash |
| [thaighaudio, hydrophone bubbles](https://freesound.org/s/349885/) | CC0 | 45.5 s, 12 Jul 2016 | Exhaled bubbles |
| [felix.blume, bubbles under a pool](https://freesound.org/s/209459/) | CC0 | 240 s, 2 Dec 2013 | Bubble clouds |
| [Kinoton, underwater ambience](https://freesound.org/s/393819/) | CC0 | 311 s, 24 May 2017 | Underwater bed |
| [Benboncan, stethoscope heartbeat](https://freesound.org/s/62912/) | CC BY 4.0 | 63.7 s, 11 Nov 2008 | Heartbeat |
| [dripping water](https://freesound.org/s/343763/) | CC BY 4.0 | 59 s | Drips on a hard floor |
| [kevp888, indoor pool](https://freesound.org/s/582428/) | CC BY 4.0 | 204 s, 6 Aug 2021 | Comparison only |

Pages 42142 and 176590 are non-commercial and must not be used.

**Existing work this uses:** `design/specs/audio-mix-and-priorities.md` and its code, `design/specs/sound-asset-pipeline.md`, `src/things/audio-system/`, `src/physics.ts`, `src/life.ts` and `src/interiors.ts`.

**Dependencies with no spec yet:** `surface-swimming` and `diving-and-breath` have only wishlist entries. The game already has a basic swim and a short arcing dive in Silver Lake. This item works fully with those. The hooks for both owners, and what happens until they arrive, are under Interfaces.

## Player experience

The player runs off the sand at Silver Lake. As the water takes their weight there is a splash. Each hand slaps and pulls, left then right, and each time the head turns there is a quick breath in. Holding Sprint makes the slaps closer together and a little louder, with a steady kick behind them.

They press Space. A sheet of water flies off the body, the hands spear in, and then the world folds down. Traffic on Erb Street, the wind and the music on a nearby speaker become a dull murmur without a clear direction. A cloud of bubbles rushes past both ears, crisp and close. A moment later the head breaks through, water streams off and the high sounds return over a third of a second, the way ears clear.

With a longer dive the bubbles thin out. After about two seconds there is a heartbeat, soft and slow. It gets faster and firmer as breath runs down, so the player knows without looking at anything. Coming up with plenty left earns a short breath. Coming up with nothing left earns a long, ragged gasp and a heart that takes four seconds to settle.

At the PAC pool every sound has a bright tail that hangs in the hall. The same dive in Columbia Lake sounds open and flat. A foot in Laurel Creek slaps thin water over stones. After climbing out, water pours off, then drips patter on the tile, slower and slower, for about half a minute. On grass they are nearly silent.

Nothing here must be heard to play. The breath display belongs to `diving-and-breath`, and one caption covers the heartbeat. With sound off, movement, breath and rewards are the same.

## Behaviour and numbers

"Chosen" marks a starting value with no measured source. A listening pass may change a chosen gain by up to 3 dB and a chosen time by up to 25%. Gains are linear factors on recordings mastered at −24 LUFS, applied before the mixer, whose underwater row then takes effects to 0.5.

### When the ears are under water

The ear is the character's, at body height plus 1.6 m, as the mixer defines it. The camera does not matter, even when it is in the air.

1. This Thing calls `Mix.water('underwater-and-swimming-audio', sample)`. The sample returns the height in metres of the still water surface where the body is swimming, and `undefined` when the body is not in water.
2. In Silver Lake today it returns `silverLevel`, −6.267 m, while `Walker.swimming` is true. That gives exactly the mixer's present answer: an ear at −6.268 is under, and −6.267 or −6.266 is in air.
3. The mixer alone decides the `underwater` flag. This item reads the flag and never keeps its own. It never applies the mixer's underwater factors again.
4. Ear depth d is the surface height minus the ear height, and is at least 0.

There is no dead zone on the flag, because the filter below smooths repeated crossings. One-shot entry and exit sounds have a minimum gap of 0.25 s for each kind (chosen).

### What the muffling does

All world sound except this item's own close sounds passes through two low-pass filters in series, each 12 dB per octave, making a 24 dB per octave fourth-order Butterworth. In Web Audio their Q values are −5.33 and 2.32 dB. The slope is steeper than Ironwail's 6 dB so that consonants, tyre hiss and birds go (chosen).

**Cutoff under water** = 450 + 400 × e^(−d / 1.5) Hz (chosen, set around the 500 Hz best hearing frequency and Ironwail's 611 Hz).

| Ear depth, m | 0 | 0.15 | 0.5 | 1 | 2 | 3 | 10 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cutoff, Hz | 850 | 812 | 737 | 655 | 555 | 504 | 451 |

The cutoff can never leave 450 to 850 Hz while under, however deep the water. Depths that are not finite are treated as 0.

| Tone | Loss from the filter at 0.15 m | At 3 m |
| --- | ---: | ---: |
| 250 Hz | 0.0 dB | 0.0 dB |
| 1,000 Hz | 8.0 dB | 23.8 dB |
| 4,000 Hz | 55.4 dB | 72.0 dB |

These are 10 × log10(1 + (f / fc)^8). The mixer's 0.5 for effects adds a further 6.0 dB at every frequency.

**Stereo width.** Split left and right into middle and side. Under water the side is multiplied by 0.25 (chosen, from the direction errors above). A sound only in the right ear at level 1 becomes left 0.5 − 0.125 = 0.375 and right 0.625. It leans right by 4.4 dB but cannot be placed.

**Timing.** Let x be the natural log of the cutoff. It starts at ln 18,000 when the flag first turns on. Each update, including the one that sees the flag change, moves x towards its target by the fraction 1 − e^(−dt / τ), where dt is that update's game time. The path is then the same at any frame rate when compared at equal game time since the flag changed. Width uses the same rule. Parameters ramp over 20 ms, as every other level in the audio system does.

- Going under, τ is 0.02 s. From 18,000 Hz towards 800 Hz the cutoff is 2,515 Hz after 0.02 s, 934 Hz after 0.06 s and 817 Hz after 0.10 s.
- Coming up, τ is 0.12 s, which is the ear-clearing sweep. From 800 Hz it is 1,934 Hz after 0.04 s, 4,652 Hz after 0.10 s, 9,997 Hz after 0.20 s and 13,941 Hz after 0.30 s.
- Within 1% of 18,000 Hz, about 0.7 s after surfacing, set the cutoff to half the sample rate. The filter then passes everything unchanged.

Ironwail's quarter-second in each direction is too slow here. The present dive keeps the ears under for 0.22 to 0.27 s, so the sound would start to return before it ever arrived.

Interface sounds are never filtered, so menus stay readable. Speech, music, radio, vehicles, ambience and other people's effects all are. A phone call is in the world and is muffled too.

### The close layer

Bubbles, heartbeat, the underwater bed and the player's own underwater strokes are heard through the body, so they skip the low-pass and the narrowing. They still obey the effects volume, the mixer's factors, mute, pause and the limiter. They also pass through the later `world` stage that `hearing-stun-effects` will use.

They feed a small convolver that gives the water itself a size. The voice's normal reverb send is 0.

### Kinds of water

| Kind | Where | Reverb in air: delay, decay, wet | Underwater room: decay, wet | Splash character |
| --- | --- | --- | --- | --- |
| `indoor` | PAC and WMRC halls | 0.024 s, 2.4 s, 0.22 | 0.86 s, 0.30 | Bright, hard slap |
| `outdoor` | Public outdoor and back-yard pools | the default outside: 0.032 s, 0.24 s, 0.08 | 0.86 s, 0.30 | Bright, no hall |
| `lake` | See the rule below | 0.055 s, 0.35 s, 0.05 | 0.25 s, 0.12 | Full, with a soft tail |
| `pond` | See the rule below | the default outside | 0.18 s, 0.10 | As lake, 0.85 of the gain |
| `creek` | Streams, spillways and rivers | 0.018 s, 0.18 s, 0.10 | 0.15 s, 0.10 | Thin slap over stones |

- The indoor decay is chosen between a treated 1.5 to 2 s and an untreated 6 to 8 s. Compared with the game's ordinary room, at 0.9 s and 0.24, the tail holds √((0.22² × 2.4) / (0.24² × 0.9)) = 1.50 times the level, or 3.5 dB more. The underwater pool decay comes from the pool measurements. The rest is chosen.
- Indoor reverb applies to anyone standing or swimming in the hall or its gallery, whether wet or not. The room zones are wider than the halls, so clip them. In PAC level 1 the hall is room x of 23.785 m or more, because the zone runs 1.8 m past the glass divider into the corridor. In WMRC level 1 it is room x of 104.85 m or less and room z of 70.18 m or less, because the zone also covers the universal change room. Test the active building, its level and the ear's position. It covers every bus that has a reverb send. Register it with `AudioService.profile` at priority 10. `public-swimming-pools` may replace it at priority 20.
- Lake and creek reverb applies outdoors when the ear is inside the water's outline or within 2 m of it, at priority 5. A stream is stored as a line and a width, so its outline is half the width to each side. The other two kinds register nothing in air.
- Kind is decided in this order, ignoring capital letters in names, because the map says "Laurel Creek spillway": an explicit kind from the water's owner, then a stream line or a name containing "Spillway" is `creek`, then a name containing "Stormwater", "Sediment" or "reflecting" is `pond`, then an area of 2,000 m² or more inside the outer ring is `lake`, and anything else is `pond`.
- Splash character changes the recorded set and a shelf above 2,500 Hz: +2 dB for pools, 0 for lakes and ponds, −3 dB for creeks (chosen). It never changes when a sound plays.

### Strokes, kicks and treading

Sound follows the arms that are drawn. In `src/life.ts` the left hand enters when `armPhase` passes an even multiple of π, and the right on odd multiples. Each update compares the old and new count of whole π. A jump of more than one step plays only the latest, which prevents a burst after a slow frame.

| Movement | Speed, m/s | One hand every | Cycles a minute |
| --- | ---: | --- | ---: |
| Swim | 2.75 | π / (2.5 + 1.06 × 2.75) = 0.580 s | 51.7 |
| Sprint | 4.65 | π / (2.5 + 1.06 × 4.65) = 0.423 s | 71.0 |
| Tread water | 0 | no hands, a swish every π / 2.5 = 1.257 s | |

- **Hand entry**: gain 0.20 + 0.05 × speed, so 0.34 swimming and 0.43 sprinting. Clamp speed to 0 to 8. Place it 0.75 m ahead of the head and 0.28 m to that hand's side, on the surface. Each take is 0.5 s and holds both the slap and the pull. Vary gain by ±1.5 dB from a seeded draw, and never play one take twice running.
- **Kick**: one 4 s loop at the feet. Gain is 0.10 + 0.0526 × (speed − 2.75), clamped to 0 to 0.22. That is 0.10 swimming, 0.20 sprinting and 0 standing still. It changes over 0.15 s.
- **Tread**: gain 0.12, on each multiple of π of `swimPhase` while the body floats at less than 0.30 m/s. A swimmer who lets go glides, so the first swish comes 0.8 to 2.1 s later.
- The hand, kick and tread sounds need full `swimDepth` and no dive. While the depth is between 0 and 1, the player is wading in, and steps belong to `surface-footstep-foley`.

### Breaths at the surface

These are quiet and neutral, from one set for every player, because the game has no player voice key today. `src/things/voice-pipeline/effort.ts` already prepares player breaths, but only from reviewed `breath.<voiceKey>` recordings owned by `player-voice-efforts`, and none exist. That item will use that path and take these sounds over.

- One breath in per arm cycle, as `armPhase` passes 0.25π in each 2π. The head is turning clear of the water at that point, since it is up while sin(`armPhase`) is above 0. Gain is 0.22 swimming and 0.34 sprinting.
- One breath out, as bubbles at the lips, as the phase passes 1.2π, at gain 0.10.
- Swimming makes a breath in every 1.160 s and sprinting every 0.846 s. Treading makes none until 3 s have passed, then one every 3.5 s at gain 0.10 (chosen).

### Entering, leaving and diving

A body entering water calls one function with its speed.

**Splash gain** = the larger of 0.10 and min(1, (v / 8)^1.5), then × 1.0 feet first or × 0.5 hands first, where v is the downward speed in m/s on the update before contact. Both `Walker` and the player controller's `step.ts`, which moves the body on land, set the vertical speed to 0 on contact. So keep `vy` from the previous update.

**When the built-in entry fires.** `Walker.swimming` is the wrong signal. It turns true at the shore while the feet are still 0.98 m above the water, and in a fall only when they are 1.29 m below it, which from the 1.72 m boardwalk would give 9.64 m/s instead of 7.37. Entry is the first update where `player.y` is below `silverLevel` over a point where `physics.swimmable(x, z)` is true, when the previous update was above it or outside the water. The speed is the previous update's downward `vy`, and 0 when the body was already swimming or wading. An arrival by teleport or load below the level is not an entry.

| Entry | Fall, m | Speed √(2 × 15.8 × fall) | Set | Feet-first gain |
| --- | ---: | ---: | --- | ---: |
| Slipping in | below 0.07 | below 1.5 | none, a swish at 0.10 | 0.10 |
| Low board, 1.087 m | 1.087 | 5.86 | medium | 0.63 |
| Boardwalk | 1.72 | 7.37 | medium | 0.88 |
| High board, 3.136 m | 3.136 | 9.95 | large | 1.00 |
| WMRC tower, 5.21 m | 5.21 | 12.83 | large | 1.00 |

Speeds from 1.5 up to 4 use the small set, 4 up to 8 medium, and 8 or more large. Each lower limit is included. The floor of 0.10 holds up to 8 × 0.10^(2/3) = 1.72 m/s, so a faster entry is never quieter than a slower one. The pools are solid today, so their rows wait for their owner. Board and tower heights are above the deck, so the real fall adds the drop from deck to water. The boardwalk has railings, so its row needs a fall that clears them. A walk down the beach has almost no fall and gets the swish.

For other bodies and objects, multiply by √(mass / 70), held between 0.25 and 2. A 0.45 kg ball gives 0.080, so it uses 0.25. A 1,500 kg car gives 4.63, so it uses 2. The final gain never exceeds 1.5.

**The present dive.** Space gives a short leap of 1 s with a fixed arc, so its two splashes have fixed gains (chosen): 0.30 for the water thrown off at launch, when `dive` jumps to 1, and 0.38 for the hands at 0.53 s, when it falls past 0.47. The feet stay below the water level throughout, so the entry rule adds nothing.

**Under.** When the flag turns on:

- A cloud of bubbles, 1.2 s, gain 0.25 + 0.35 × min(1, downward ear speed / 6). It fades over 0.12 s if the ears come up first.
- The underwater bed, a 4 s loop, fades in over 0.3 s once the ears have been under for 0.40 s (chosen to be longer than the present dive). Its gain is 0.10 + 0.10 × min(1, speed / 5), so 0.10 still and 0.20 at 5 m/s or more.
- Breathing out: a string of bubbles first at 1.2 s, then every 3.2 s ± 0.4 s from the seeded draw, gain 0.24. It stops when breath is below 0.1.
- Each underwater stroke makes a soft whoosh with fine bubbles at gain 0.18, on the stroke event from `diving-and-breath`. Until that exists there are no underwater strokes.

**Up.** When the flag turns off:

- A sheet of water off the head, gain 0.30 + 0.05 × min(6, upward ear speed), at once.
- A breath 0.12 s later. If the ears were under for less than 1.0 s it is a puff at 0.15. Otherwise it is a gasp of gain 0.20 + 0.40 × (1 − b), where b is the breath left from 0 to 1.

| Breath left | Gasp | Length | Gain at the limits |
| --- | --- | ---: | --- |
| above 0.6 | short | 0.5 s | 0.20 to 0.36 |
| above 0.25, up to 0.6 | medium | 0.9 s | 0.36 to 0.50 |
| 0.25 or less | long | 1.6 s | 0.50 to 0.60 |

A new gasp replaces an old one over 20 ms. Going under again stops any breath in the same way. A gasp also holds back the next surface breath until it ends.

### The heartbeat

Breath left, b, comes from `diving-and-breath`. Until that exists, b = 1 − seconds under / 15, never below 0, and it refills to 1 over 4 s in air. The 15 s is from that item's wishlist entry. This stand-in drives sound only. It never hurts anyone, limits a dive or shows on screen.

- **Rate** = 66 + 66 × (1 − b) beats a minute, from 66 to 132.
- **Silent above 0.9.** At 0.9 or less the gain is 0.10 + 0.35 × (0.9 − b) / 0.9.
- **Two thumps a beat.** The second follows by 0.30 × √T s, where T is the beat length, at 0.7 of the gain. The 0.30 is chosen.

| Breath left | Beats a minute | T, s | Gap, s | Gain |
| ---: | ---: | ---: | ---: | ---: |
| 0.9 | 72.6 | 0.826 | 0.273 | 0.100 |
| 0.5 | 99.0 | 0.606 | 0.234 | 0.256 |
| 0.25 | 115.5 | 0.519 | 0.216 | 0.353 |
| 0 | 132.0 | 0.455 | 0.202 | 0.450 |

Keep a running phase and beat each time it passes a whole number, so a change of rate never skips or doubles a beat. Phase starts at 0 when the ears go under. With the stand-in, 15 s under gives 23 beats, the first at 1.73 s and the last at 14.67 s.

After surfacing the rate follows b as it refills, and the gain at that moment falls in a straight line to 0 over 4 s. From empty, that is (528 − 132) / 60 = 6.6 beats. Going under again within 4 s cancels the fall and continues the phase.

At least a quarter of the heart recording's energy must lie between 120 and 250 Hz, so a laptop speaker can play it (chosen).

One caption, "[Heart pounding]", appears on the first beat at which b is 0.25 or less in a dive. Only that beat carries the caption's `textKey`, and it has no position, so the caption shows no direction. It does not repeat until the ears have been in air.

### Water running off

When the player leaves the water after swimming:

1. Water pours off for 0.9 s, gain 0.30 × wetness.
2. Drips follow at 8 × e^(−t / 9) a second, times wetness, where t is seconds since leaving. They stop when the rate is below 0.2.

From fully wet this stops at 9 × ln 40 = 33.2 s, with 7 drips by 1 s, 20 by 3 s, 48 by 10 s and 70 in all. Running changes the 9 to 6, and gives 46 drips in 22.1 s. When the pace changes, start the new curve at the present rate. All rates are chosen.

Wetness is 1 after full swimming depth. `clothing-wear-dirt-and-wetness` will supply it. Wading that never becomes swimming leaves wetness 0 here, and wet shoes belong to footsteps.

Each drip has gain 0.10 × the floor's factor, at the feet, up to 0.3 m to either side.

| Floor from `floorType` | Tile | Paving | Asphalt | Grass and sand | Carpet |
| --- | ---: | ---: | ---: | ---: | ---: |
| Factor | 1.0 | 0.7 | 0.6 | 0.12 | 0.1 |

A wooden dock uses 0.9 when its owner reports wood. Entering water, a car or a menu that pauses the game stops the drips. A car ends them for good, since the seat takes the water.

### Other people and things

Residents, dogs, balls and boats use the same `splash` and `stroke` functions with their own position. At most 4 of these play at once, nearest first, within 25 m. They pass through the normal world path, so a diver hears them dull. Residents do not swim today.

### One dive, from key to calm

This is the present dive with swimming speed held, worked out by running the game's `Walker` class with the real map in a script at 60 updates a second. The ranges cover 40 different moments of the surface bob.

| Time, s | Body | Sound |
| ---: | --- | --- |
| 0 | Space accepted | Launch sheet 0.30. Hand and kick sounds stop |
| 0.27 | Ears highest, about 1.15 m above the water | Wind and world clear |
| 0.53 | Hands enter | Splash 0.38 |
| 0.65 to 0.67 | Ears go under | Mixer steps in 20 ms, filter falls, bubble cloud 0.38 |
| 0.71 to 0.73 | | Cutoff below 1,000 Hz |
| 0.88 to 0.93 | Ears come up | Cloud fades, water sheet 0.40 to 0.43, filter opens |
| 1.00 | Dive ends | Puff 0.15. Arms start again and hand sounds follow them |
| 1.2 | | Cutoff near 14,000 Hz |
| 1.6 | | Everything unfiltered |

The ears are under for 0.22 to 0.27 s, at most 0.18 m deep, so no heartbeat, bed or breathing out can sound in this dive. The ears sink and rise at 1.9 to 2.5 m/s, so the sheet is about 0.30 + 0.05 × 2.2 = 0.41 and the cloud 0.25 + 0.35 × 2.2 / 6 = 0.38.

A second press before the dive has fallen below 0.13 is refused by `Walker`, and makes no sound here.

### Voices and priority

| Sound | Most at once | Role |
| --- | ---: | --- |
| Hands or underwater strokes | 2 | player |
| Kick, or underwater bed | 1 | player |
| Breath, gasp or breathing out | 1 | player |
| Splash, sheet, bubble cloud, pouring | 2 | player |
| Heart | 1 | player |
| Drips | 3, only out of water | player |
| Other bodies and objects | 4 | environment |

The most possible is 7 of the player's own and 4 others, 11 of the mixer's 48 voices. When this item is over one of its own limits, the oldest sound of that row fades over 20 ms. When the mixer refuses a voice, drop that sound. A shot expires 0.10 s after its event.

## States and edge cases

- **Sound off or muted.** Strokes, breath and wetness keep their state, nothing is queued, and turning sound on joins at the present state with no old splash.
- **Pause, blur or hidden page.** Heart phase, breath refill, drips and bubbles stop with the game. On return they go on from the same phase.
- **A slow frame.** The game limits a frame to 0.084 s, and only `walk.step` in a test can pass more. One update of 0.5 s still plays at most one hand, one heartbeat, one drip and one breath.
- **Fast travel, loading or respawn.** The filter opens at once, without the 0.12 s sweep. The audio system drops one-shots on a teleport but keeps loops, so this item stops its own loops, and everything is silent within 20 ms. Wetness is 0 and b is 1. Detect the jump by a change of `generation` in the player controller's `readMotion()`. Do not use `Walker.onTeleport`: it is a single slot that the controller already holds. If the new place is under water, the filter is set to its underwater value at once and no entry splash plays.
- **Surfacing under a dock or ice.** The flag follows the ear and the still water height.
- **Dive cancelled by a wall or a ragdoll.** The flag still follows the ear. `Walker.acceptSwim` after a ragdoll receives no vertical speed and sets it to 0. If the feet cross the level on that update, use the downward speed this item measured from the ear's height on the update before, limited to 0 to 25 m/s.
- **Knocked out or drowned.** The owner of that state takes the camera and the mix. This item stops heart, breath and bubbles when `player-activity-state` no longer reports a swimming body, and keeps the filter while the flag is on.
- **Menus.** A paused menu freezes everything. A phone or map that does not pause leaves it running.
- **In a vehicle.** The cabin's own muffling still applies. `vehicles-in-water` can report a flooded cabin through `body`. Until then a car never turns the flag on.
- **Ice.** `lake-and-pond-ice` owns cracking. An ear under ice is under water.
- **Falling into water that cannot be swum in.** Nothing enters today, because all water except Silver Lake stops the player. Creeks are at most 1.10 m deep in their spec, below the 1.29 m where swimming starts in `design/specs/shorelines-and-docks.md`, so a creek has splashes and reverb but no swimming.
- **A kind changes while swimming**, as at a lake outlet: the profile crossfades, and the next sound uses the new set.
- **Missing recording.** That one sound is silent and is reported once through the pipeline. The filter, width and reverb need no recordings and always work.
- **The filter cannot be built.** `AudioService` throws when an insert factory throws, and on a later engine start it silently forgets the insert. So the factory catches its own error, joins its input straight to its output, keeps the mixer's level drop and reports once. It is then still installed and tries again when the engine next starts.
- **Bad data from a hook.** A sample that throws or is not finite is ignored for that update. After 60 bad updates in a row the hook is released, reported once and replaced by the built-in reading.
- **Setup fails.** One feature that throws during setup stops the whole game from starting, because the host stops every feature and `main.ts` stops the load. So setup does only what cannot fail in normal use: it takes the water provider, the insert and the profiles. The map, sets and buffers are read later, inside `try`. An error thrown from `update` makes the host release this Thing and leaves the rest running.
- **Two owners want one hook.** The second call throws and the first continues.
- **No room for a set.** While `ambience-campus-interiors` changes rooms it may hold 22,000,000 decoded bytes, and with 15,000,000 here the pool's 32,000,000 is passed. A refused set stays silent and is asked for again every 5 s while the player is near water.
- **Late load.** A set that finishes loading after its event does not play for that event.
- **Engine restart.** The audio system runs the insert factory again before sound starts, and the factory begins at the present cutoff and width. Sets need a new lease after a restart.
- **Sound never turned on.** No audio engine exists until the player turns sound on. State still runs without one.
- **Stop.** Releasing the Thing removes the water provider, the insert, two pool profiles and two outdoor profiles, every voice, listener and buffer lease. The mixer then goes back to its own Silver Lake test.
- **Save and reload.** Nothing is saved. A player who reloads starts dry with full breath in this item.

## Interfaces

New code goes in `src/things/underwater-and-swimming-audio/` as `index.ts` (rules with no browser parts), `filter.ts` (the insert) and `thing.ts`, which the build finds by itself. It requires `audio-system`, `audio-mix-and-priorities`, `sound-asset-pipeline`, `player-activity-state` and `player-controller`. Required features update first, so its update runs after the audio system commits the listener pose and the mixer sets the flag. A sound can follow its cause by one update.

### What others can call

```ts
type Kind='indoor'|'outdoor'|'lake'|'pond'|'creek'
type Body=Readonly<{surface:number,kind?:Kind,speed:number,style:'crawl'|'breast'|'tread'|'under'}>
interface WaterAudio{
  read():Readonly<{under:boolean,depth:number,kind?:Kind,breath:number,wetness:number,cutoff:number,width:number}>
  subscribe(fn:(e:{type:'under'|'up'|'enter'|'leave',at:number,under:number,breath:number})=>void):()=>void
  body(owner:string,sample:()=>Body|undefined):()=>void
  breath(owner:string,sample:()=>number):()=>void
  wetness(owner:string,sample:()=>number):()=>void
  efforts(owner:string):()=>void
  kind(owner:string,water:string|number,kind:Kind):()=>void
  stroke(e:{point:Point,side:-1|1,speed:number,under:boolean,own:boolean}):boolean
  splash(e:{point:Point,speed:number,mass:number,kind?:Kind,hands?:boolean,own:boolean}):boolean
}
```

- `body`, `breath`, `wetness` and `efforts` each have one holder. The returned function gives the hook back and may be called twice.
- While `body` is held, the built-in reading of `armPhase` stops and strokes come only from `stroke`.
- While `efforts` is held, this item plays no breath in, breath out at the surface, puff or gasp. It still sends `up` with the breath left. Bubbles and heartbeat stay here.
- `stroke` and `splash` return false when the sound is refused, off or out of range. The caller goes on either way. Listeners run after the update, each in its own `try`.
- `at` is the frame's `elapsed` game time in seconds, which runs with sound off. `under` is seconds under water. Only a shot's `expires` uses the audio engine's own clock.

### Who fills the hooks

| Item | Hook and fallback |
| --- | --- |
| `surface-swimming` | `body` and `stroke`. Until then, `Walker` in Silver Lake |
| `diving-and-breath` | `breath`, `body` with style `under`, `stroke`. Until then the 15 s stand-in, for sound only |
| `water-bodies-system` | `kind`, and surface heights through `body`. Until then the name and area rule |
| `public-swimming-pools`, `backyard-features` | `kind`, and a pool profile at priority 20 |
| `player-voice-efforts` | `efforts`, and the voice key for breaths |
| `clothing-wear-dirt-and-wetness` | `wetness`. Until then the simple rule above |
| `water-entry-and-exit`, `diving-board-jumps` | `splash` with their own speed. This item then skips its built-in entry for 0.25 s |
| `vehicles-in-water`, `water-spray-and-splash-effects`, `small-watercraft`, ball and dog owners | `splash` |

`hearing-stun-effects` keeps the mixer's `world` stage, which this item does not take.

### Existing code this touches

| Code | Change |
| --- | --- |
| `src/things/audio-system/graph.ts` | Six channels feed a new unity node `air`, which feeds the present `world` node. `insert` accepts a third stage, `'water'`, between `air` and `world`. Each channel gains a second output, `near`, with the same level ramp, that joins at `world`. The water factory receives the summed `near` signal as a fourth argument, for its small convolver only |
| `src/things/audio-system/index.ts` | `Source` accepts `medium:'near'`, which picks the second output and refuses a reverb send above 0 |
| `src/things/audio-mix-and-priorities/index.ts` | `insert` passes its stage on, so only the type and its test change: it accepts `'water'`, with one lease like the others |
| `src/main.ts` | Loopback-only `walk.waterAudioQA`, found by city as `walk.windQA` is |
| `tools/things/audio-mix-and-priorities/check.mjs`, `milestone.mjs` and `routes.mjs` | Call `walk.waterAudioQA.yield()` after every load, reload and `audioQA.reset()`, since each makes a new provider. The live provider would otherwise override the flags they set by hand |
| `tools/things/subtitles-and-captions/inventory.mjs` | It throws "Unclassified source" for any new sound. Name this item's files: one caption for the heart, and one exclusion, that the player's own swimming sounds repeat what the player is doing. Other bodies' splashes need their owner's caption |
| `src/things/localized-text-system/messages.ts` | One `sound` message, `underwater-and-swimming-audio.heart`, with its French text or a row in `tools/things/localized-text-system/fr-CA-pending.json` |
| Sound pipeline manifest and credits | New rows, written by the pipeline's own tool |

With no water insert the new node has gain 1, so output is the same as today. `tests/audio-system.test.mjs`, `audio-mix-and-priorities.test.mjs`, `sound.test.mjs`, `subtitles-and-captions.test.mjs` and `silver-stroke.test.mjs` must pass. Only a test that counts graph nodes may change its number.

### Recordings and rights

The pipeline takes one-shot sets of 4 to 8 real takes, mono at 48 kHz, −24 LUFS within 1 and at most −2 dBTP, and refuses files over 4 s.

| Set | Takes × seconds | Total, s |
| --- | --- | ---: |
| Hand entry; creek slap | 8 × 0.5; 4 × 0.5 | 6.0 |
| Splash small; medium; large | 5 × 1.0; 4 × 1.6; 4 × 2.0 | 19.4 |
| Kick loop; underwater bed | 1 × 4.0; 1 × 4.0 | 8.0 |
| Tread; underwater stroke | 4 × 0.9; 4 × 0.6 | 6.0 |
| Water sheet; pouring off | 4 × 0.8; 4 × 0.9 | 6.8 |
| Bubble cloud; breathing out | 4 × 1.2; 4 × 1.0 | 8.8 |
| Heart | 4 × 0.5 | 2.0 |
| Breath in; breath out | 6 × 0.5; 4 × 0.5 | 5.0 |
| Gasp short; medium; long | 4 × 0.5; 4 × 0.9; 4 × 1.6 | 12.0 |
| Drip hard; drip soft | 8 × 0.15; 8 × 0.15 | 2.4 |

The total is 76.4 s. At 96 kbit/s that is about 917,000 bytes. Decoded it is 76.4 × 48,000 × 4 = 14,668,800 bytes, with a limit of 15,000,000. The shared pool is 32,000,000, and settled campus interiors may hold 14,000,000 of it, so both fit then. A file being trimmed counts about twice, so load one file at a time, at most 1,540,000 bytes more. Use the pipeline's scope `portable:underwater-and-swimming-audio`. Do not call its `owners`, which replaces one list for the whole game. Kick and bed have one take each and cannot use `select`, which needs 4 to 8. Pass this item's own cues to the pipeline's `observe`. The pipeline refuses to load before the player first turns sound on, so ask again after that. Load the sets when the player comes within 40 m of water they can enter, and release them 60 s after they are over 60 m away and dry.

The pipeline approves a new recording only when its whole manifest is reviewed, and today that manifest is pending. Until it is reviewed, keep candidates outside `public`, build and check with generated buffers through `waterAudioQA`, leave the recorded pack unregistered and report the missing rows. Do not add an exception. Such a build still has the muffling, the width, the reverb and the generated heartbeat: two short sine thumps with harmonics at 60, 120 and 180 Hz.

### Test controls

`walk.waterAudioQA` exists on a local address with `qa` in the query. Milestone 1 makes it, `node tools/things/underwater-and-swimming-audio/check.mjs --through N --out DIR` for N from 1 to 5, and `render`, an offline copy of the graph driven by the same code. Model `check.mjs` on the mixer's `check.mjs`: its own Playwright page with `?qa`, the frame loop frozen, `walk.step` for time, and a click on `#audio`.

The capture harness of `design/specs/capture-harness.md` takes the pictures. It never turns sound on and records silent video, so no sound number comes from it. Event times are game time from `trace()`, waveforms come from `render`, and speed is measured outside the harness, which replaces `performance.now`.

| Control | From milestone |
| --- | ---: |
| `visit(name)`: go to a pose below on its own floor. `walk.go` alone puts P on level 2, because that is the building's entrance level | 1 |
| `hold(depth or null)`: report a water surface this far above the ear, so the mixer's flag and the filter both respond while the body stays where it is | 1 |
| `read()`, `trace()`: state, and every event with its game time, gain, set and refusal. While the filter moves, also the cutoff and the game time since the flag changed | 1 |
| `render(input, seconds, script)`: samples through the offline graph | 1 |
| `yield()`: release the water provider and return a function that takes it back | 1 |
| `pair(eye, target)`: an independent camera for one picture, returning an undo | 1 |
| `buffers(on)`: generated test sounds in place of recordings | 2 |
| `splash(event)`, `seed(n)` | 2 |
| `breath(value or null)`: pin b | 3 |
| `kind(value or null)`, `wet(value)` | 4 |
| `fail(name)`, with `update` to throw from the update; `restart()`, a new audio engine under running features, as in the mixer's `recover`; `audit()`, `bench(n)` | 5 |

## Coverage

The rule for kinds was run by script on 24 December 2026 over `public/assets/campus.json`, which has 54 water areas and 27 stream lines. Areas are those of the outer ring, with islands not taken off.

| Kind | Count | Members |
| --- | ---: | --- |
| `lake` | 8 | Columbia 123,901 m², Silver 24,939, Laurel 7,514, Clair 7,464, Strauss 2,393, and unnamed areas of 8,967, 3,800 and 3,493 |
| `pond` | 45 | Three stormwater ponds, one sediment cell, three Perimeter pools, and 38 others, the largest 1,150 m² |
| `creek` | 28 | 27 stream lines and the Laurel Creek spillway |
| `indoor` | 2 halls | PAC with 2 tanks, WMRC with 5 |
| `outdoor` | 0 | None in the data yet. Owners register theirs |

- Indoor areas are the zones the rooms already name: "PAC swimming pool" and its "Pool gallery", and the two "Swimplex" zones and the WMRC "Pool gallery". Match the building, the level and the label, and clip as above.
- Of all these, only Silver Lake can be swum in today. The rest get reverb now, and strokes and splashes as soon as their owners open the water.
- Kitchener's Victoria Park Lake, the Grand River and any water that `water-bodies-system` adds use the same rule. `audit()` must list every water body with one kind and no blanks.

## Art direction

This item has nothing to see: 0 meshes, 0 triangles, 0 draw calls, 0 textures and no meter.

The sound should be close and physical rather than musical. The world under water is dull and wide awake, not a drone. Bubbles are small and quick. The heartbeat is felt more than heard and has no reverb of its own beyond the water. Breaths are neutral, with no voice, word or pain in them. Every recording is close and dry, because the hall is added by the game. A swimmer going steadily for a minute should not notice a repeat.

## Milestones

```json
[
  {"title":"The world goes dull under water and clears at the surface","goal":"Add the water stage, the depth-led low-pass, the narrow image and the live water provider, so a dive in Silver Lake muffles the whole mix and surfacing opens it again."},
  {"title":"Strokes, kicks, breaths and splashes follow the swimmer","goal":"Play hand entries from the arm phase, kicks, treading, surface breaths, and entry, launch and surfacing splashes scaled by speed in Silver Lake."},
  {"title":"Bubbles, heartbeat and gasps tell how much breath is left","goal":"Add the close underwater layer with its own room, the breath-led heartbeat with one caption, breathing out, and three lengths of gasp on surfacing."},
  {"title":"Pools, lakes, ponds and creeks sound different, and swimmers drip","goal":"Classify every water body, register the pool, lake and creek reverbs, choose the splash character by kind, and run the pouring and dripping by floor."},
  {"title":"Every water body, failure and hook is covered within budget","goal":"Audit all water, prove failures, restarts and hook handover, deliver or report the recordings and their rights, and meet the voice, memory and time limits."}
]
```

## Acceptance checks

None of these checks has been run. The poses come from the map, the room layouts and other specs, and nobody has looked at them. Coordinates, floors and obstacles were tested against the map and room code by script. Times come from the arithmetic above and from the `Walker` script with the real map. Every sound needs this item's code, so before milestone 1 only the mixer's level drop and the present movement exist.

Use a fresh desktop case with viewport 1280 × 720, `seed` 12345, `sky` Clear, `when` `2026-07-15T13:00:00-04:00` and 60 updates a second for pictures. For sound use this item's `check.mjs` with the same viewport and seed, the same input, and generated buffers from milestone 2 on. Poses are east, south, yaw and pitch in metres and radians. Forward is (−sin yaw, −cos yaw).

| Pose | Player | Independent camera, eye to target |
| --- | --- | --- |
| B, Silver Lake beach | (1075.7175, 397.1314), yaw 3.7428, pitch 0.18 | (1068, 0, 410) to (1084, −6, 409) |
| L, open Silver Lake | (1100, 430), yaw −1.571, pitch 0.1, after 3 s to float | (1120, 6, 470) to (1080, −6.3, 420) |
| P, PAC deck, level 1 | (−314.7916, −315.7403), yaw 2.8504, pitch 0.1 | (−317.3, 4.7, −317.9) to (−315.18, 2.22, −314.25) |
| W, WMRC deck, level 1 | (745.7286, 625.7817), yaw 0.5329, pitch 0.1 | (749.36, −0.3, 625.15) to (744.39, −2.5, 624.60) |
| R, Laurel Creek in the park | (376.34, 362.84), yaw −2.6726, pitch 0.15 | (394, 1.5, 366) to (380, −5, 376) |

P and R are in `movement-test-courses.md` and `creeks-and-streams.md`. W is at room (80.151, 67.9) by the game's layout function, which also gives P. It is inside the "Swimplex" zone, clear of obstacles and faces the tanks, 2.28 m from the deck door.

1. Milestone 1 at B uses the mixer's own input: W from 0.04 to 3.52 s and Space at 2.32 s. The flag turns on once at 2.32 + 0.65 = 2.97 s and off at 3.23 s, each within 0.10, and stays on for 0.18 to 0.30 s. Take the player view 0.10 s after the flag turns on, with the head under, and at 3.40 s, with it out. The wide view at both times shows the same body in the lake.

2. Milestone 1 at B reads the cutoff in the same dive. It is below 1,000 Hz within 0.08 s of the flag, and between 780 and 900 Hz just before it turns off. It passes 4,000 Hz between 0.05 and 0.13 s after, 13,000 Hz by 0.35 s, and is at half the sample rate by 0.80 s. Repeat at 30 and 120 updates a second. The cutoffs in the traces agree within 5% where the recorded game time since the flag changed is equal, for the 0.6 s after surfacing.

3. Milestone 1 renders tones of 250, 1,000 and 4,000 Hz on the effects bus with `hold(0.15)`. After 0.5 s the losses are 6.0, 14.0 and at least 45 dB, each of the first two within 0.7. At `hold(3)` the 1,000 Hz loss is 29.8 dB within 1.0. An interface tone is unchanged within 0.1 dB. A 250 Hz tone only in the right ear comes out with right 4.4 dB above left, within 0.3. With `hold(0)` and the flag off, all outputs match a graph with no water stage within 0.0001.

4. Milestone 1 tests the edges. Ears at −6.268, −6.267 and −6.266 give under, air and air. Alternate the ear across the surface every update for 2 s: there is no click above −60 dBFS in a render of silence and no thrown error, and the flag follows every change. Teleport from under water with `visit('P')`: the filter is open on the first update and nothing of the lake is heard after 20 ms. Install a unity `world` insert as well: both work, and removing either leaves the other. Run the mixer's own `check.mjs 1` and `check.mjs 2`, each with an output folder outside the project and with the `yield()` calls added. Both must pass.

5. Milestone 2 at L holds W for 10 s. The feet are already below the level on arrival, so no entry splash plays. From rest there are 16 hand entries within 1, the first at about 0.8 s, alternating left and right, and once settled they are 0.580 s apart within one update. Each is within one update of `armPhase` passing a multiple of π. Hold Sprint for another 10 s: they are 0.423 s apart, 23 or 24 of them. Gains are 0.34 and 0.43 before the ±1.5 dB variation. Take the same input through the capture harness, with stills at the tick of one left and one right entry from the trace. In the player view that hand is at the water. The wide view shows the same hand forward.

6. Milestone 2 at L compares breath with the head. In 10 s of settled swimming there are 8 or 9 breaths in, 1.160 s apart. Each falls while the head is turned clear, between 0 and π of the arm cycle. Release every key and let the body glide. The last hand entry is within 0.40 s, when `moving` drops below 1. The kick is silent within 0.65 s, 0.45 s of slowing and a 0.15 s fade. The first swish comes 0.8 to 2.1 s after release. From 1.5 s on they are 1.257 s apart within 0.05.

7. Milestone 2 at L sends feet-first `splash` events for a 70 kg body at 0, 1.49, 1.5, 4, 7.37, 8 and 17.8 m/s, 0.5 s apart. The sets are swish, swish, small, medium, medium, large, large. The gains are 0.10, 0.10, 0.10, 0.35, 0.88, 1.00 and 1.00 within 0.01. Hands first at 8 gives 0.50. A 0.45 kg ball at 8 gives 0.25, and a 1,500 kg car gives 1.50. Send six objects at once from 5 to 30 m: four play and the nearest win. Then hold W and press Space: the launch sheet is on the same update, the hands at 0.53 s within 0.03, and no hand sound plays until the dive ends.

8. Milestone 3 at L uses `hold(2)` for 15 s, then `hold(null)`, with no breath owner. There are 23 heartbeats, the first at 1.73 s and the last at 14.67 s within 0.05. Beats are 0.606 s apart within 0.02 at 7.5 s. Breathing out starts at 1.2 s, comes 2.8 to 3.6 s apart and stops after 13.5 s. The caption appears once, on the first beat with b at 0.25 or less, between 11.2 and 11.8 s. On release a long gasp starts at 0.12 s with gain 0.60, and six or seven beats fade out over 4.0 s. The player view and the wide view show a player swimming on the surface throughout, because `hold` moves only the ear used for sound.

9. Milestone 3 pins breath at 1, 0.9, 0.61, 0.6, 0.26, 0.25 and 0 with `hold(1)` for 2 s each, then surfaces. The heart is silent only at 1. Rates are 66 + 66 × (1 − b) within 1%. Gasps are short, short, short, medium, medium, long and long. Surface after 0.99 s and after 1.01 s: the first is a puff and the second a gasp. Go under again 1 s into a long gasp: it stops within 20 ms and the heart goes on without a double beat.

10. Milestone 3 renders bubbles at `hold(3)` beside a test noise in the world. Between 2,000 and 8,000 Hz the bubbles lose no more than 6.5 dB, which is the mixer's 0.5, while the noise loses at least 50 dB. After the bubble source stops, its tail falls 60 dB in 0.86 s within 0.10 for `indoor`. Alternate the ear across the surface every update for 2 s: there are at most 9 clouds and 9 water sheets, because each needs a 0.25 s gap. Repeat the present dive from B: there is one cloud, no bed, no breathing out and no heart. Take the wide view of B from outside the water at the moment of the cloud.

11. Milestone 4 uses `visit('P')`, which must report level 1 and the zone "PAC swimming pool", and plays a one-sample test click on the effects bus. The response in use has a delay of 0.024 s, a decay of 2.4 s and wet 0.22. Its tail energy is 3.5 dB above the ordinary room's within 0.5. For the door, start on level 1 at (−318.1773, −289.2470), yaw 2.8504, and hold W for 2.4 s to (−319.38, −285.22) in the corridor. The response changes to the ordinary room as the ear passes the divider after 1.4 m, and crossfades in 0.12 s. At W, turn to yaw 3.6745 and hold W for 2.6 s: the same happens after 2.3 m. In the level 2 galleries at (−313.2330, −292.7761) in PAC and (740.3894, 636.7100) in WMRC the pool response applies. At (108, 58) in WMRC's room coordinates, in the change room, it does not. The player views and the wide views show the pool hall at P and at W, with the player on the deck.

12. Milestone 4 stands at R, 13 m from the creek centre, where the outside response applies. The stream is stored 7.6 m wide, so its outline is 9.2 m ahead. Hold W: after 7.2 m, which takes 7.2 / 1.93 + 0.15 = 3.9 s within 0.3, the ear is within 2 m and the response becomes 0.018 s, 0.18 s and 0.10. Today the player is stopped by the water about 11.4 m along, and the response stays. Send one splash at 3 m/s with each of the five kinds. They share the gain 0.23, except the pond at 0.20. Energy above 2,500 Hz is highest for the pools and lowest for the creek, by 5 dB within 1. Take both views at R.

13. Milestone 4 at B holds W for 4 s, turns to yaw 0.6012 and holds W until `swimming` is false, about 7.3 s from the start. Pouring starts within one update of that. Release W. With the player standing still there are 7 drips by 1 s, 20 by 3 s, 48 by 10 s and 70 in all, each within 1, and none after 33.2 s. For running, stand on the grass at (1072.15, 380.64), yaw 0, call `wet(1)`, and hold W and Sprint while turning the yaw by 0.6 a second. That is a circle 7.75 m in radius with no obstacle in it. It gives 46 drips within 2, ending by 22.1 s. Repeat with `visit('P')` and `wet(1)`: `floorType` returns tile and drips have factor 1.0. On the beach it returns grass today, so tile drips have 1.0 / 0.12 = 8.3 times the gain. Go back into the lake at 5 s and the drips stop at once.

14. Milestone 5 runs `audit()`. It lists 8 lakes, 45 ponds, 28 creeks and 2 indoor halls with 7 tanks, and no body without a kind. Areas of 1,999.9 and 2,000 m² in a copy become a pond and a lake. Every new sound source has a caption or a written exclusion, and the caption inventory runs without "Unclassified source".

15. Milestone 5 breaks things, one at a time, in the player view at L with W held: a missing hand set, a filter that will not build, a breath sample that throws, a second `body` owner, and an engine restart with the ears under. Swimming speed and position match a clean run exactly. Each fault is reported once, and the filter once for each failed start. The game reaches the ready state in every case. The filter fault is raised at first start and again at a `restart()`: both times the world passes through unfiltered. Clear it, and the next `restart()` brings the filter back. After a restart the cutoff is under water at once. With b at 0.5 under `hold(2)`, open the map menu, call `walk.freeze(false)` so the ordinary frame loop runs, wait 10 s, freeze and close it: b and heart phase are the same on return. Do the same on land with `wet(1)`: the drip count goes on from where it was. Hand over `efforts`: breaths stop, bubbles and heart go on, and `up` still arrives. Take the wide view during the missing hand set. Use `fail('update')`: the host releases this Thing, 0 of its voices, leases, listeners and profiles remain, the rest of the game goes on, and the mixer's own Silver Lake test works again.

16. Milestone 5 measures performance outside the capture harness. Nothing here has been measured yet. First record a build without this item on the same machine. The browser's clock is too coarse for one update, so `bench(10000)` times them in groups of 100 and divides. It runs updates at L with every sound active and four others splashing. The median is at most 0.05 ms and the 99th percentile of the groups at most 0.20 ms on the desktop reference machine (chosen). This item never holds more than 11 voices or 15,000,000 decoded bytes, plus one file in loading. The audio thread's load with the filter on rises by at most 2 points of 100 (chosen). Ten minutes of diving every 5 s leaves no growth in nodes or buffers. The scene counters are the same as in a build without this item: 0 triangles, 0 draw calls and 0 textures.

17. Milestone 5 has a listening pass on headphones, laptop speakers and a phone, by someone who did not build it. Play at B a dive, 60 s of swimming, a 15 s stand-in dive and the walk out, then a stroke at P and at L, each with and without this item. They must tell under from above without looking, name the pool and the lake, say when breath is nearly gone, hear the heart on the laptop, and report no click, repeat or fatigue. Check every recording's page, licence and credit. If the manifest is still pending, list the sets that are missing and do not call the recordings delivered.

## Out of scope

- Swimming and diving movement, buoyancy, breath limits, drowning and rescue: `surface-swimming`, `diving-and-breath` and `job-lifeguard`.
- Water depth, level and flow: `water-bodies-system`. The sound of waves, fountains and running creeks: `ambience-parks-and-water`, the creek and lake items and `ambience-director`.
- The chatter, whistles, pumps and visitors of a pool: `public-swimming-pools`.
- The player's own voice and breathing in character: `player-voice-efforts`.
- Steps in puddles and shallow water: `surface-footstep-foley`. Wet cloth and shoes: `clothing-wear-dirt-and-wetness`.
- Visible splashes, bubbles, drips, lens drops and underwater fog: `water-spray-and-splash-effects` and the water items.
- Ringing ears after a blast: `hearing-stun-effects`. Engines, sinking cars and boat hulls: `vehicles-in-water` and `small-watercraft`.
- New volume sliders, mixer factors or any change to the mixer's underwater row.
