# Yard and maintenance machine sounds

## Summary

Every tool a resident uses outdoors gets its own sound, with a start, a running sound that follows the work, and a stop. The powered tools are push and ride-on mowers, string trimmers, leaf blowers, hedge trimmers, pressure washers, chainsaws and snowblowers. The hand tools are metal shovels, plastic shovels and ice choppers. Each sound comes from a tool in somebody's hands, at that tool's position, and stops when the person stops. The item is a pack of recordings and a small service called `machines` that plays them.

Today the only yard machine in the game is a battery mower at four Waterloo houses, and it is silent. Milestone 1 gives those four mowers sound. The other tools play through the same service when `yard-and-driveway-work` and the job items put them in residents' hands. The sound asset pipeline's release is still `pending`, and it cannot take a new recording in that state (see Shipping the recordings). Until a reviewed release exists, every machine is silent in the normal game. Checks before milestone 4 use generated test tones, and milestone 4 uses staged files that stay out of `public`.

## References

Pages were read on 24 December 2026.

**How loud the tools are**

- [Hazardous exposures and engineering controls in the landscaping services industry](https://doi.org/10.1080/15459624.2024.2439810), Alexander, Graydon, Pena, Feng and Beamer of NIOSH, published online 2 January 2025, [full text](https://stacks.cdc.gov/view/cdc/208645). It gives mean levels at the worker's ear for each task. Take the levels and the gap between battery and gas tools. The values are in the profile table below. Its shovelling figure is for landscape work with other noise around, so it is not used for snow.
- [The science behind electric vs gas leaf blowers](https://www.finehomebuilding.com/2025/02/24/the-science-behind-electric-vs-gas-leaf-blowers), Fine Homebuilding, 24 February 2025. It reports a 2018 study with 67 to 77 dBA for gas blowers and 57 to 67 dBA for electric ones at 50 feet. Take the 10 dB gap as a cross-check.

**Which tools people here own**

- [Household outdoor equipment, 2019](https://www150.statcan.gc.ca/n1/daily-quotidien/211019/dq211019b-eng.htm), Statistics Canada, 19 October 2021. Mowers were 78% gasoline, 18% electric or battery and 7% manual. String trimmers were 59% electric and 43% gas, leaf blowers 69% and 32%, chainsaws 23% and 80%. In large cities 54% of households used a mower and 43% a trimmer. Nationally 21% used a leaf blower. Shares add to more than 100 because some homes own two.
- [Blowing snow](https://www.statcan.gc.ca/o1/en/plus/2626-blowing-snow), Statistics Canada, 3 January 2023. In Ontario 28% of households had a snowblower, 88% of them gas and 13% electric.
- [Time to cut the green green grass of home](https://www.statcan.gc.ca/o1/en/plus/944-time-cut-green-green-grass-home), Statistics Canada, 11 May 2022. About one city household in ten had a chainsaw.

**When they may be used**

- [City of Waterloo Noise By-law 2025-028](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/noise-bylaw/), in force 1 June 2025. Schedule 1 item 11 bans domestic tools "other than snow removal" from 21:00 to 07:00, and to 09:00 on Sundays. Section 6(3) exempts snow clearing needed for safety.
- [Kitchener Municipal Code Chapter 450, Noise](https://lf.kitchener.ca/WebLinkExt/DocView.aspx?dbid=0&id=1412627), February 2024, and the [city's noise page](https://www.kitchener.ca/bylaws-and-enforcement/noise-complaints-and-exemptions/). There are no set hours for domestic tools. A general rule against disturbing noise applies all day, and 450.9.9 exempts snow clearing needed for safety.

**How they run**

- [Honda HRN216VKAA manual](https://manualshive.com/en/manual/honda/hrn216vkaa/2156463?page=18). The governed top speed is about 2,950 to 3,100 rpm. Take the pitch of a gas mower. A single-cylinder four-stroke fires once per two turns, so 3,000 rpm is a 25 Hz beat.
- [Shovelling snow](https://www.ccohs.ca/oshanswers/ergonomics/shovel.html), Canadian Centre for Occupational Health and Safety. It recommends about 15 scoops a minute, and gives 18 to 21 as the most efficient rate. Take the stroke spacing.

**Recordings to consider**

A script measured the loudness and pulse rate of the public previews marked "measured". Nobody has listened to any of these for this spec, and a preview is not a licence to ship the file. Each source still goes through the pipeline's rights review.

| Tool | Page | Licence, length, date | What it gives |
| --- | --- | --- | --- |
| Gas mower | [Pagey1969 566047](https://freesound.org/people/Pagey1969/sounds/566047/) | CC0, 48 s, 3 Apr 2021 | Measured. Four rope pulls 3.2 to 3.5 s apart, 23 to 24 Hz running, 1.2 s run-down |
| Gas mower | [straget 408203](https://freesound.org/people/straget/sounds/408203/) | CC0, 87 s, 5 Nov 2017 | Measured. Cutting at 22 to 24 Hz |
| Battery or corded mower | [mudflea2 704936](https://freesound.org/people/mudflea2/sounds/704936/) | CC0, 294 s, 5 Oct 2023 | Measured. 0.8 s spin-up, tone falling from 129 to 110 Hz, 0.7 s run-down |
| Reel mower | [ursenfuns 440594](https://freesound.org/people/ursenfuns/sounds/440594/) | CC0, 6 s, 17 Sep 2018 | Reel click |
| Ride-on mower | [DerrickMckinnon 755028](https://freesound.org/people/DerrickMckinnon/sounds/755028/) | CC BY 4.0, 65 s, 17 Sep 2024 | Measured. Starter, then steady 26 to 27 Hz 1.2 s later. No stop |
| Battery trimmer | [LiezelDippenaar 707540](https://freesound.org/people/LiezelDippenaar/sounds/707540/) | CC0, 6.7 s, 30 Oct 2023 | Measured. 0.5 s spin-up, 1.1 s run-down |
| Trimmer | [designerschoice 808827](https://freesound.org/people/designerschoice/sounds/808827/) | CC BY 4.0, 247 s, 27 May 2025 | Start, run and stop |
| Gas blower | [bmccoy2 518142](https://freesound.org/people/bmccoy2/sounds/518142/) | CC BY 4.0, 22 s, 14 May 2020 | Measured. Pulls about 0.9 to 3.5 s apart, 0.4 s to full level |
| Gas blower | [m1a2t3z4 131623](https://freesound.org/people/m1a2t3z4/sounds/131623/) | CC0, 20 s, 18 Oct 2011 | Measured. About 0.8 s run-down |
| Gas hedge trimmer | [shanedk 397664](https://freesound.org/people/shanedk/sounds/397664/) | CC0, 52 s, 15 Jul 2017 | Measured. Idle 12 dB below running, 0.4 s between them, 145 to 151 Hz, 1.0 s run-down |
| Electric hedge trimmer | [designerschoice 858914](https://freesound.org/people/designerschoice/sounds/858914/) | CC BY 4.0, 53 s, 15 Jun 2026 | On, run and off |
| Pressure washer | [Therancher01 610802](https://freesound.org/people/Therancher01/sounds/610802/) | CC0, 263 s, 6 Dec 2021 | Measured. Steady 30 Hz, which is 3,600 rpm for a four-stroke |
| Gas chainsaw | [Stefan021 431741](https://freesound.org/people/Stefan021/sounds/431741/), [kyles 637359](https://freesound.org/people/kyles/sounds/637359/) | CC0, 33 s and 20 s, 3 Jun 2018 and 9 Jun 2022 | Measured. Pull, cut, 1.0 s run-down in both |
| Snowblower | [keltar 184410](https://freesound.org/people/keltar/sounds/184410/) | CC0, 10 s, 10 Apr 2013 | Measured. 2.0 s run-down. Too short for a loop set |
| Snow shovel | [kjy883 177094](https://freesound.org/people/kjy883/sounds/177094/) | CC BY 3.0, 161 s, 3 Feb 2013 | Measured. Median 4.15 s between long pushes that last about 2.25 s |
| Metal snow shovel | [jobel0092 268056](https://freesound.org/people/jobel0092/sounds/268056/) | CC0, 35 s, 24 Mar 2015 | Measured. Median 1.90 s between short jabs into icy snow |

No free recording was found of a snowblower's whole start and stop, a shovel stated to be plastic, or an ice chopper close up. Milestone 4 has these recorded for the project.

**What the game does now.** `src/yard-life.ts` places a resident and `public/assets/mower.glb` at four houses when it is a dry, warm day from April to October. The model has a battery hatch and a motor shroud, and no engine. Its source is `tools/mower.py`. `yard-and-driveway-work`, `tools-and-yard-equipment`, `shovelled-walks-and-driveways`, `job-landscaping`, `job-snow-clearing` and `gig-work` are wishlist entries with no code. `daily-routine-planner` has a spec and no code. `held-props-and-grips` already has a shovel grip.

## Player experience

A player walks a side street on a warm Saturday afternoon. A thin electric whine comes from somewhere to the right, behind a house. Past the corner of the house it opens up and gets clearer, and there is a resident pushing a mower. The note sags as the blade bites on each straight pass and lifts as the mower turns. When the resident finishes, the note drops away in under a second and the street is quiet.

On another street someone pulls a cord. The engine coughs and dies. Three seconds later they pull again, and it catches. Their hand moves on each pull that the player hears.

In January, the morning after a storm, there is a snowblower down the block and, closer, a metal shovel scraping bare asphalt at an uneven pace. Next door the shovel is plastic, and it hisses and knocks. Someone chops at the ice on their steps.

A bad version of this has mowers that play from nowhere, a loop that restarts when the player turns around, an engine that appears at full speed, and gas engines on a battery tool. None of those may happen. Every machine heard can be walked to and seen. The player sees no prompt, meter or label, and never has to hear anything to finish a task.

## Behaviour and numbers

"Chosen" marks a starting value with no measured source. A listening pass may move a chosen gain by up to 3 dB.

### Profiles, loudness and reach

The level is what the operator hears, taken as 1 m from the machine.

The gain formula is `G = 0.177 × 10^(0.7 × (L − 12.04 − 70) / 20)`. The 12.04 dB is the drop from 1 m to 4 m, because every machine uses the mixer's `r = 4` m. The 0.7 compresses the range so that a chainsaw does not hide speech, and it matches the campus interior pack, where 70 dBA is 0.177. At L = 72 the result is 0.079. At L = 98.5 it is 0.667.

The reach is `R = clamp(d45 / 0.75, 30, 240)` rounded to 10 m, where `d45 = 10^((L − 45) / 20)` is where the machine falls to 45 dBA, chosen as a quiet daytime street. The mixer starts its final fade at 0.75 R. The upper limit of 240 m is chosen to bound how many machines are considered. The lower limit of 30 m is chosen so a hand tool carries across a street.

| Profile | L, dBA | Source of L | G | R, m |
| --- | --- | --- | --- | --- |
| `mower-reel` | 70 | chosen, blade click only | 0.067 | 30 |
| `mower-battery` | 82.0 | NIOSH, 10 samples | 0.176 | 90 |
| `mower-gas` | 91.4 | NIOSH, 69 samples | 0.376 | 240 |
| `rideon-gas` | 91.4 | same row, mostly riding mowers | 0.376 | 240 |
| `trimmer-battery` | 87.9 | NIOSH, 24 samples | 0.284 | 190 |
| `trimmer-gas` | 93.0 | NIOSH, 152 samples | 0.428 | 240 |
| `blower-battery` | 86.4 | NIOSH, 39 samples | 0.252 | 160 |
| `blower-gas` | 96.9 | NIOSH, 157 samples | 0.586 | 240 |
| `hedge-battery` | 87.1 | NIOSH, 9 samples | 0.266 | 170 |
| `hedge-gas` | 94 | chosen, 1 dB above the gas trimmer | 0.464 | 240 |
| `washer-electric` | 80 | chosen, below the battery mower | 0.150 | 70 |
| `washer-gas` | 90 | chosen, near the gas mower | 0.336 | 240 |
| `chainsaw-battery` | 81.1 | NIOSH, 11 samples | 0.164 | 90 |
| `chainsaw-gas` | 98.5 | NIOSH, 30 samples | 0.667 | 240 |
| `snowblower-electric` | 84 | chosen, above the battery mower | 0.207 | 120 |
| `snowblower-gas` | 91 | chosen, same engine class as the gas mower | 0.364 | 240 |
| `shovel-metal` | 80 | chosen, steel on asphalt | 0.150 | 70 |
| `shovel-plastic` | 72 | chosen, 8 dB below metal | 0.079 | 30 |
| `ice-chopper` | 84 | chosen, steel striking ice | 0.207 | 120 |

At distance d the mixer multiplies G by `4 / max(4, d) × clamp(4 × (1 − d / R), 0, 1)`. A battery mower gives 0.176 at 4 m or less, 0.0440 at 16 m, 0.0104 at 67.5 m and 0 at 90 m. The audio system then applies walls, doors, glass and the cabin of a car. A solid wall is strength 1, which multiplies the gain by 0.25. This item adds no rule of its own for those.

Air takes the top off a distant machine, and the mixer does not model that. Each powered voice has one low-pass filter at `16,000 × sqrt(20 / max(20, d))` Hz. That is 16,000 Hz up to 20 m, 8,000 Hz at 80 m and 4,619 Hz at 240 m. The curve is chosen.

### The states of a powered machine

There are four states: `off → starting → running → stopping → off`. An engine that is running has a load from 0 to 1. State times count play time, `frame.elapsed`, which stands still while the game is paused. Voices are scheduled on the audio clock. If the two drift apart by more than 50 ms (chosen), the service seats the voice again at the right point.

| Family | Start | Time from catch to full speed | Run-down |
| --- | --- | --- | --- |
| Gas mower | Rope pulls 3.3 s apart (measured 3.2 to 3.5) | 0.9 s (measured) | 1.2 s (measured) |
| Gas trimmer, blower, hedge trimmer, chainsaw | Rope pulls 2.0 s apart (chosen inside the measured 0.9 to 3.5) | 0.4 s (measured on the blower) | 1.0 s (measured on the hedge trimmer and chainsaws) |
| Gas washer and snowblower | Rope pulls 3.3 s apart, as the mower | 0.9 s, as the mower | 1.2 s and 2.0 s (snowblower measured) |
| Ride-on mower | Starter motor for 1.0 s (chosen) | 1.2 s (measured) | 1.5 s (chosen, larger engine than a push mower) |
| Battery mower | Switch | 0.8 s (measured) | 0.7 s (measured) |
| Battery trimmer, blower, electric snowblower | Switch | 0.5 s (measured on the trimmer) | 1.1 s (measured on the trimmer) |
| Battery hedge trimmer and chainsaw, electric washer | Switch | 0.2 s (chosen, little spinning mass) | 0.3 s (chosen, same reason) |
| Reel mower | None. The click follows walking speed | 0.3 s | 0.3 s |

**Pulls.** A cold rope start takes 1, 2, 3 or 4 pulls with odds 60, 25, 10 and 5 in 100. These odds are chosen. The two mower recordings needed four and seven pulls, which would be tiresome as a habit. The draw is `random(home + 7919 × 8 + occurrence)` from `src/geo.ts`, where `occurrence` is the number the job's owner gives. An engine stopped less than 10 minutes ago (chosen) starts on one pull. The engine catches 0.35 s after the last pull begins (chosen, the length of the pull). For two pulls on a gas mower the times are pull 0.00 s, pull 3.30 s, catch 3.65 s and full speed 4.55 s.

**Load.** Load is set by whoever moves the tool. It changes at a maximum of 1 per 0.4 s, from the measured hedge trimmer. The running sound blends an unloaded loop at `cos(load × π / 2)` with a loaded loop at `sin(load × π / 2)`. The unloaded loop is 3 dB quieter (chosen). Loading also lowers the pitch: by 4% for gas engines, from the measured 24 to 23 Hz and 151 to 145 Hz, and by 10% for battery and electric tools, chosen inside the measured 15% fall. At load 0.5 a battery tool plays at 95% rate.

**Idle.** Gas trimmers, blowers, hedge trimmers, chainsaws, snowblowers and ride-on mowers idle when load is exactly 0 and the owner has released the throttle. Idle is 12 dB below running, from the hedge trimmer. Other machines have no idle and hold the unloaded loop.

**Keeping a loop from sounding like one.** The unloaded loop is 3.7 s long, the loaded one 3.9 s and the idle one 3.5 s. All fit the pipeline's 4 s limit for a short clip. Playback rate wanders by `0.6% × sin(2π × 0.11 × t + a) + 0.6% × sin(2π × 0.07 × t + b)`, so it never leaves ±1.2%. The phases a and b come from the job's ID. These values are chosen.

**Washer trigger.** Load 1 is the spray and load 0 is the pump running on bypass. The owner sets it from the trigger.

### Hand tools

A hand tool makes no sound between contacts. Its start is the blade set down on the ground, its running sound is one scrape or chop for each contact, and its stop is the blade knocked clean and set aside.

- The owner calls `stroke` at the frame the blade touches. The scrape starts at once, mixed for the listener's position in that frame, because the audio system commits its pose before this Thing updates.
- A stroke lasts as long as the blade stays down, from 0.15 to 2.5 s. A lift fades the scrape over 80 ms (chosen). A longer push ends with the recording at 2.5 s. An ice chop is a single hit and ignores length.
- Strength from 0 to 1 sets gain at `0.6 + 0.4 × strength` of G.
- `bare` is blade on asphalt or concrete. `packed` is blade in snow. The chopper has only `ice`.
- Suggested spacing for the activity owner is 4.0 s for a push of a full driveway pass, which is 15 a minute, and 1.9 s for short jabs at ice. Below 0.4 s between contacts, the later stroke is refused. A tool has two stroke sources and uses them in turn, so it never holds more than two voices. A new contact fades the previous scrape as a lift does.
- Eight takes per stroke set play through the pipeline's `assets.select`, so the same take does not repeat until all eight have played. Each stroke needs a new occurrence object. The service passes every audio cue to `assets.observe` and calls `cancel` for a stroke that never sounds. Without that the pipeline keeps the first choice undecided and gives no take for the second stroke.
- Pulls, catches, starts and stops do not use `select`, because one start takes several clips in advance. Their take is a seeded draw that skips the take used last.

Metal and plastic never share a take. Plastic shovels must have their own recordings, not filtered metal ones.

### Which power source

The sound follows the tool model that is drawn. If the model says battery, it sounds like a battery tool. Only an owner choosing which model to give a household uses the draw below.

`power(home, tool)` draws once from `random(home + 7919 × k)` against the Statistics Canada shares, where k is the tool's number. The same home always gets the same answer.

| Tool | k | Weights | Homes in the present map |
| --- | --- | --- | --- |
| Mower | 1 | gas 78, battery 18, reel 7 | 1,197, 271, 102 |
| Trimmer | 2 | battery 59, gas 43 | 921, 649 |
| Blower | 3 | battery 69, gas 32 | 1,071, 499 |
| Hedge trimmer | 4 | battery 59, gas 43 (trimmer shares, chosen) | 959, 611 |
| Pressure washer | 5 | electric 70, gas 30 (chosen, no survey found) | 1,059, 511 |
| Chainsaw | 6 | gas 80, battery 23 | 1,216, 354 |
| Snowblower | 7 | gas 88, electric 13 | 1,353, 217 |

The counts are what the draw would give if all 1,570 homes and terraces owned the tool. Ownership is decided by `tools-and-yard-equipment`. The rates to use are 54% for mowers, 43% for trimmers, 21% for blowers, 10% for chainsaws and 28% for snowblowers. A ride-on mower is only for a site with at least 2,000 m² of mown grass (chosen, about four city lots), for grounds crews and for landscapers.

### Hours

`advise(tool, city, instant)` tells an activity owner whether a job may start.

| City | Tool | Allowed |
| --- | --- | --- |
| Waterloo | Not for snow | 07:00 up to 21:00, and 09:00 up to 21:00 on Sunday |
| Kitchener | Not for snow | The law sets no hours. Advice uses the Waterloo hours and marks them as courtesy |
| Both | Snowblower, shovel, ice chopper | Any time |

07:00:00 is allowed and 21:00:00 is not. The sound never enforces this. If a resident mows at 22:00, the player hears it, and the job is marked `outsideHours` so `bylaw-enforcement` can act.

### The four mowers in the game now

The service asks `YardLife` which of the four mowing yards are working. A new read-only method, `YardLife.working(p, c, sample)`, returns each active yard's home, position, heading and whether the mower is drawn. It needs the player `p` because `pass` runs on `p.elapsed + home % 17`. It uses the same `choreTime` and `pass` functions as `update`, for mowing yards within 122 m (the 90 m reach plus 32 m) instead of 65 m. A drawn mower returns the model's own position. Nothing else in `YardLife` changes.

`update` checks the weather at the yard through `sample('yard', …)`, and `environment-state` keeps the last such reading as a record that its tests read. The service must therefore build its own sampler from `environment-state.at` and the exported `receipt` function, which give the same values and record nothing.

- The profile is `mower-battery`, because that is the model. The sound comes from 0.35 m above the ground at the mower's position.
- Each lap is 13.854 m at 0.81 m/s, or 17.10 s. Load is 1 on the two 3 m straights and 0.4 on the two turns (chosen, less uncut grass under the deck).
- `YardLife` draws the mower only within 65 m, and the sound reaches 90 m. From 65 to 90 m the sound plays from the computed position, and the same mower is there when the player arrives. Within 65 m the mower must be drawn. A start waits up to 2 s (chosen) for the model to load and plays once it appears. The model is fetched only when a yard is first both active and near, and its load time has not been measured. After 2 s the sound joins the running mower when it appears, and never plays if it fails to load. If a drawn mower disappears while the yard still counts as working, the sound stops after 2 s.
- The hand car wash at the fifth yard uses a sponge and stays silent. Its water belongs to `yard-and-driveway-work`.

`YardLife` never loads a mower again after a failure, so that yard stays silent until the page reloads. When `yard-and-driveway-work` replaces these yards, it opens its own sessions and the binding is deleted.

### How many at once

At most six powered machines and two hand tools have voices. At most three different powered profiles and one hand-tool profile are loaded at once. These limits are chosen to fit the memory below. The mixer has 48 voices for the whole game. Machines are ranked every 0.25 s (chosen) by the gain they would have at the player, walls included. Voices go down that list in order. A machine whose profile would be the fourth one loaded is skipped. When all voices or profiles are taken, a machine keeps its place until another is 20% louder for 1 s, so voices do not flicker. The newcomer then replaces the quietest. An outgoing profile releases its clips before the incoming one starts loading. A machine without a voice still runs through its states and joins in when it gets one.

### Memory and size

| Part | Clips | Seconds |
| --- | --- | --- |
| 7 rope-start profiles: 4 pulls of 1.0 s, 4 catches of 1.5 s, 4 stops of 2.5 s | 84 | 140.0 |
| Ride-on: 4 starts of 2.0 s, 4 stops of 2.5 s | 8 | 18.0 |
| 7 switched profiles: 4 starts of 1.0 s, 4 stops of 1.5 s | 56 | 70.0 |
| 6 idle, 16 unloaded and 15 loaded loops | 37 | 138.7 |
| 5 stroke sets of 8, up to 2.5 s | 40 | 100.0 |
| 3 set-down sets of 4 at 0.6 s, 3 knock-clean sets of 4 at 1.0 s | 24 | 19.2 |
| **Total** | **249** | **485.9** |

At 96 kbit/s, 485.9 s is 5,830,800 bytes. Clips load only when a job comes within reach plus 32 m (chosen, about 20 s of walking).

A rope-start machine holds 11.1 s of loops, up to four pulls, one catch and one stop, 19.1 s in all. At 48,000 samples and 4 bytes that is 3,667,200 bytes. A shovel on one surface holds 26.4 s, or 5,068,800 bytes. The most this item can hold is 3 × 3,667,200 + 5,068,800 = 16,070,400 bytes, which is half of the pipeline's 32,000,000 byte local pool. These are bytes at rest. While an MP3 decodes, the pipeline reserves about twice its decoded size, so the service loads at most two clips at a time. If the pipeline still refuses a clip for `budget`, that profile stays silent and is tried again after 30 s.

**Shipping the recordings.** The pack tool refuses a new recording marked `pending`. It allows that only for the five sounds the game already has. Adding any reviewed recording changes the release's revision, and the game then refuses those five as well while they are pending, which would silence the whole game. The recordings can therefore ship only in a release marked `reviewed`, with all five old sounds approved too. That approval belongs to `sound-asset-pipeline`. Until then the masters and encoded files stay in the staging folder, outside `public`, because the pack and caption tools both fail on a sound file in `public` that the release does not list. The release manifest is bundled into the game's code, and 249 rows of about 900 characters add about 0.2 MB before compression. Milestone 4 measures the real figure.

## States and edge cases

**One job from start to end, seen from every side**

| Moment | What happens | Who can see it |
| --- | --- | --- |
| The planner proposes or reserves a chore | No sound | Nobody |
| The resident arrives and the owner calls `open` | Clips start loading if the job is within reach plus 32 m | `machines.active()` lists it as `off` |
| `start` | The service returns the pull, catch and full-speed times | `starting` event. The activity owner moves the hand to those times |
| Pull | Pull sound at that time | `pull` event |
| Catch | Catch sound, then loops | `running` event at full speed, with `joined` false |
| `load`, `move` | Follow within one frame | Snapshot |
| `stop` | Run-down from the current speed | `stopping`, then `off` |
| `close` | Clips released, voice freed after a 20 ms fade | Removed from the list |

**Changes of mind**

- `stop` before the engine catches cancels the later pulls. The pull already playing finishes.
- `stop` while speeding up runs down in proportion. At half speed a battery mower takes 0.35 s.
- `start` during a run-down on a switched tool turns it round from the current speed. On a rope tool it waits for `off` and then takes one pull.
- `stop('stall')` cuts the run-down to 0.5 s and bends the pitch down 15% (both chosen). It covers an engine choked by deep snow or grass.
- Calling `stop` or `close` twice does nothing the second time.

**Arriving, leaving and jumping**

- A player who comes into reach of a running machine hears it running. No start is played, and `running` is sent with `joined` true. The same goes for fast travel, loading a save, a time change, turning the sound on and a page that was hidden.
- A start is played only when the service saw the change. For the YardLife mowers this means the previous look was no more than 2 s of play earlier, on the same date, with the clock ahead by one minute or less. Otherwise it joins the running sound. The same test decides whether a mower that finishes gets its run-down.
- Travel or a clock jump that ends the job stops the sound with the mixer's 20 ms fade and no run-down.
- Pausing stops the context and the player's elapsed time together. While the game is paused, or its page is hidden, no Thing updates. Resuming carries on from the same point.
- A machine that ends while it has no voice plays no run-down later.

**Weather and people**

- When rain makes `choreTime` false, `YardLife` removes the mower at once. The 0.7 s run-down plays from the last position. `YardLife` does not say why a yard stopped, so the service reads the local weather. Rain gives the reason `rain` and anything else gives `done`. `yard-and-driveway-work` should have the resident switch off first.
- If the operator is hit, flees or fights, the owner calls `stop('interrupted')`. If the owner vanishes without a call, the service closes the job when its person is no longer drawn within 65 m for 2 s.
- The player can operate a tool through the same session. Inside 4 m the gain stays at G.
- Indoors, a machine outside is heard through the audio system's wall, glass and door rules. Opening the door changes it at once. Underwater and in a car the existing bus rules apply.

**Loading and rights**

- If clips arrive after `start`, the visible work carries on. The sound joins at the right point with a 0.25 s fade (chosen).
- If the job ends before the clips arrive, the result is dropped and its lease released. Each job has a serial number, and a result with an older number is ignored.
- The pipeline refuses to load anything while the sound is off, so clips load when it is turned on.
- If one clip of a profile fails, the whole profile is silent and one warning is logged. The service tries again after 30 s (chosen) while the job is still in reach. It never plays half a machine, such as a loop with no stop.
- If a licence is withdrawn while playing, the voice stops within the 20 ms fade. The person keeps working. The mixer does not do this for a sound built in code, so the service listens for the pipeline's `revoked` notice and stops the voice itself.
- While the pipeline has no approved release, every profile reports `unavailable` and nothing plays.
- `host.stop()` closes every job, returns every clip and removes the binding. Starting again takes new clips and joins whatever is running. A reset of the audio device also needs new clips.
- An error in this Thing's `setup` would stop every Thing and the game's start, because the host rolls all of them back. `setup` must not throw or wait for a clip. If `yardLife` or a clip is missing it logs one warning and offers the service with no sound. An error in `update` removes this Thing and the ones that require it until the host restarts, and other Things carry on. Each job is updated inside its own error guard so one bad job closes alone.

Nothing is saved. All of it comes from the people who are working.

## Interfaces

Code goes in `src/things/seasonal-machine-sounds/`, tools and tests in `tools/things/seasonal-machine-sounds/` and, once the release is reviewed, recordings in `public/assets/things/seasonal-machine-sounds/`. The Thing requires `audio-system`, `sound-asset-pipeline`, `game-clock` and `environment-state`. It must not list `daily-routine-planner` until that Thing exists, because an unknown ID stops every Thing from starting.

**The service, `machines`**

- `open({id, owner, person, home, city, profile, point, drawn})` returns a session. `city` is `waterloo` unless given, and sets `outsideHours`. A second open with the same `id` throws. `drawn()` returns whether the person and tool are being drawn now.
- `session.start({occurrence, pulls})` returns `{pulls, catch, running}` in seconds from now. An owner with its own animation may pass its own pull times, and the service then uses those.
- `session.load(x, throttle)`, `session.move(point)`, `session.stroke({surface, length, strength, point})`, `session.lift()`.
- `session.stop(reason)`, where the reason is `done`, `rain`, `stall`, `interrupted` or `travel`, and `session.close()`.
- `active()` lists every open job with its profile, state, position, reach and `outsideHours`.
- `power(home, tool)`, `advise(tool, city, instant)` and `subscribe(fn)` for `starting`, `pull`, `running`, `stroke`, `stopping` and `off`. An error in one listener is logged and does not reach the others.

Bad input throws before anything is changed: an unknown profile, a load outside 0 to 1, a position that is not a finite number, or a stroke on a powered profile.

**How it uses the mixer.** Each powered machine is one `AudioService` source with an `{instrument}` asset, started with `loop: true`. Its `programme` returns seconds of play since `start`. That lets the mixer drop and restore the voice without restarting the engine. The instrument builds the pull, catch, loops and stop inside that one voice, and resolves `ended` after the run-down. Strokes are single shots, and the mixer drops one that is asked for while the sound is off. Every `move`, `setGain` or `start` makes the mixer work out all its sources again, so each frame's changes go inside one `audio.batchLevels` call. All use the `effects` bus, role `ordinary`, priority 0 and `r = 4`. Recordings are mastered to the bus target of −24 LUFS and at or below −2 dBTP. The mixer reads a source's rights and loudness record once, when it is registered, and throws if the rights are not approved. So a real profile passes one fixed record, that of its unloaded loop or first stroke, after the service has checked the rights of every clip in it. Test tones pass no record. Clips are held through `assets.prepare` with a `portable:` scope for the profile.

**Who decides on a conflict.** The activity owner decides whether a job happens, where, and when it starts and stops. The tool's model decides the profile. This item decides timing between pull, catch and full speed, and all levels. The audio system decides walls, voices and buses. The pipeline decides whether a recording may play.

**Existing code this touches**

| Code | Change | How it keeps working |
| --- | --- | --- |
| `src/yard-life.ts` | Adds `working(p, c, sample)` | `choreTime`, `pass`, `update` and the five yards are unchanged |
| `src/main.ts` | Puts `yardLife` in a `WeakMap` keyed by `city`, exported by this Thing, beside the existing `worlds.set(city, …)`, and adds a `machineQA` getter to `walk` | A Thing's context has no `yardLife`. The Things update runs after `yardLife.update` in a frame, so position is current |
| `tests/yard-life.test.mjs`, `tests/household-play.mjs`, `tests/environment-state.test.mjs`, `tests/resident-model.test.mjs` | Unchanged | They use the unchanged functions and actors |
| `src/things/exposure-and-tonemapping/qa.ts` | Unchanged | It replaces `yardLife.update` with an empty function. Mowers already shown stay visible and still, so `working` returns that fixed position and the sound stays on the model. A yard that starts later is never drawn, so it is silent within 65 m |
| `src/things/character-animation/owners.ts` | Unchanged | It lists `yard-life` as an owner of a resident's pose, and this item moves no one |
| `tools/things/subtitles-and-captions/inventory.mjs` | Three edits | See Captions |

`residential-driveways` keeps the four mowing sites and the wash, so its spec needs no change.

**Captions.** The inventory reads all of `src` and rejects any sound source it does not know. This item needs a branch for its `register` calls, its instrument file in the list allowed to call `createBufferSource`, and later the released files in the reviewed list. `node tools/things/subtitles-and-captions/check.mjs` runs it. `npm test` does not. List the sources as excluded, with the reason "Ordinary yard work with a visible operator, no instruction or warning". A quest that needs the player to notice a machine supplies its own caption.

**Items that will use this**

- `daily-routine-planner` lists this item as a reader of confirmed starts, pauses and stops. Its events reach here through the activity owner, not directly, so one job cannot sound twice.
- `yard-and-driveway-work`, `job-landscaping`, `job-snow-clearing`, `gig-work` and `quest-neighbour-errands` open sessions.
- `tools-and-yard-equipment` puts a `profile` on each tool model. Until it does, only the battery mower has a model.
- `shovelled-walks-and-driveways` can follow `stroke` events to clear snow at the contact.
- `ambience-residential-streets` has a draft spec that also gives the four `YardLife` mowers a sound. Two sounds for one mower would be wrong. This item owns those four and all real yard work, and that item keeps the inferred mowers behind houses. When both exist, that item must skip its authored mowers, read `active()` and never infer a mower at a home listed there. It can find this service through the exported `WeakMap` without requiring it. This is a request to that item, and its draft already names this one as the owner of mower recordings and real yard work.
- `bylaw-enforcement` reads `outsideHours`. `night-soundscape` can count on no yard tools after 21:00 unless someone breaks the rule.

A query of the wishlist found no item with a direct dependency on this one.

**Test controls.** `walk.machineQA` exists only on the local test page with `?qa`. Adding `&machines=unbound` there withholds `yardLife` from the service.

- `bank('tones')` makes a synthetic set for all 19 profiles in the page, in `tools/things/seasonal-machine-sounds/qa.ts`, as the mix item's test file does. Each part has its own pitch, so a recording shows which part plays. `bank('candidates')`, from milestone 4, reads staged recordings from the check's own server. Both stand in for the pipeline's loading and rights notices, including `withdraw(id)`. A host restart drops the bank, so the check loads it again.
- `bench(list)` opens jobs at given positions with a fixed profile, occurrence, pull count and load. It draws a plain post at each position in the test page only.
- `halt(true)` closes every job and stops the service from looking for work, and `halt(false)` starts it again. The host can stop all Things or none, so comparisons use this.
- `script(steps)` runs timed calls on the service's clock. `snapshot()` returns every job's state, load, position, gain and loaded bytes. `events()` returns the ordered list with times.
- `fail(assetId, seconds)` delays or rejects one clip of the loaded bank. `render(profile, script)` runs one machine through an offline audio context and returns level and pitch each 10 ms.

## Coverage

The service covers any position in both cities and has no list of places. Today's map holds only Waterloo. A script over `public/assets/campus.json` counted 1,474 buildings of style `home` and 96 of style `terrace`, 1,570 in all, up to 1,548 m from the origin. Of these, 1,067 are inside the edge the player can reach (`insideWorld` in the game's map code) and 503 are outside it. New Waterloo and Kitchener areas are covered as their homes are added. When the city of a place is not known, the Waterloo hours apply.

At first four yards make sound. Running `choreTime`'s own draw for every day from 1 April to 31 October 2026 gave 448 mowing days out of 856 yard-days if every day were dry and warm. That is about two mowers a day of 40 minutes each. The two nearest of the four yards are 279.8 m apart.

Once the activity items exist, these numbers bound what a street can sound like. In the present map a home has a median of 31 homes within 120 m, counting itself, and at most 76. At 54% ownership, that is about 17 mowers. If each home mows once a week for 40 minutes inside a 30-hour span of likely hours, the average is 17 × 40 / 1,800 = 0.38 mowers running. A player should hear a mower often on a summer weekend and rarely two together. The 40 minutes is from the game and the 30 hours is chosen.

| Clause of the request | Where it is covered |
| --- | --- |
| Push mowers | Three profiles, milestones 1 and 2 |
| Ride-on mowers, trimmers, blowers, hedge trimmers, pressure washers, chainsaws | Milestone 2 |
| Snowblowers, metal and plastic shovels, ice choppers | Milestone 3 |
| Start-up, running and stopping for each | Same milestones, real recordings in milestone 4 |
| Tools residents use through the year | Hours and power draw here. The season and the resident belong to `yard-and-driveway-work` |

## Art direction

Nothing visible is added in the normal game. The item adds no models, textures, lights or draw calls, and no particles for exhaust, snow or spray. The sound must agree with what is drawn: a battery model never sounds like an engine, a rope pull is heard with the hand moving, and a scrape is heard with the blade on the ground. The posts that `bench` draws exist only on the test page.

Recordings should be close, dry and free of birds, traffic, wind and voices, because the game supplies those itself. Record on asphalt and concrete driveways and on a mown lawn. Capture a whole job in one take so that start, run and stop come from the same machine. Do not take any sound from another game.

## Milestones

```json
[
  {
    "title": "Machine sound service and the four mowers already in the game",
    "goal": "Add the machines service, its test controls and the synthetic tone set, then give the four YardLife mowers start, running and stop sounds that follow the mower and never play without it."
  },
  {
    "title": "Every powered summer tool with start, load and stop",
    "goal": "Build the mower, ride-on, trimmer, blower, hedge trimmer, pressure washer and chainsaw profiles in gas and battery form, with rope pulls, idle, load, stall and restart working on the test bench."
  },
  {
    "title": "Snow tools, hand tools, power draw and hours",
    "goal": "Build the snowblower profiles and contact-driven shovels and ice choppers, and answer which power source a home has and whether a tool may be used at a given hour in each city."
  },
  {
    "title": "Real recordings for all 19 profiles",
    "goal": "Source or record, review, master and stage all 249 clips with full rights, including the snowblower, plastic shovel and ice chopper that no free recording covers, and pass a listening review. They ship when the release is reviewed."
  },
  {
    "title": "Whole map, many machines at once and final budgets",
    "goal": "Prove the service at every home inside the playable edge with crowded streets, voice and memory limits, captions listed and all frame costs inside budget."
  }
]
```

## Acceptance checks

Milestone 1 adds `tools/things/seasonal-machine-sounds/check.mjs`, modelled on `tools/things/audio-system/check.mjs`. It runs on Ralph in Chrome with Metal at 960 × 540, pixel ratio 1, muted output and fresh storage. It starts its own server, answers `/conditions` with no weather report, opens the page with `?qa` and seeds `Math.random` with 12345. It then waits for `walk.things.ready`, clicks `#audio` and waits for `walk.sound.engine.ready` and a running audio context.

The capture harness cannot time sound. It runs the game on a virtual clock while the audio context runs on real time. So timed checks use the page's normal frame loop, and only silent stills may use the harness. "Pin" means `walk.clockQA.pin(Date.parse(time), sky)` with an Ottawa time such as `2026-07-04T17:29:00-04:00`. It sets the date, minute and sky and holds that minute, while the player, residents and mowers keep moving. Changing `Date.now` alone is not enough. Sky is Clear unless stated, which gives 19 °C.

Before a step starts, `machineQA.bank('tones')` has resolved and every clip it names is ready. Go to a pose with `walk.go`. For a still from another camera, freeze the game, set `walk.chase.camera` and call `walk.render()`. Gains come from `audioQA.record()` and `audioQA.trace()`. Gains must match within 2% and times within 50 ms unless a check says otherwise. Hide the page by making `document.hidden` true and sending `visibilitychange`.

Positions are metres east and south, and camera angles are radians. Camera heights are the game's own height value, not height above the ground. The gains and wall strengths below were worked out by running the game's own `pass`, `transfer` and `Geometry.trace` functions on the map data for one full lap. They have not been run in a browser. The trace had walls and no window glass, trees or hedges. The live game may give glass a strength of 0.5, so each check takes the wall strength from the live `Geometry.trace` and compares gain with the formula. The numbers here are the expected values with walls only.

Named poses:

- **A**, near yard 219955608: (642.15, −531.82), yaw 0.785, pitch 0.15.
- **D**, behind that house: (616.98, −551.13), yaw −2.094, pitch 0.15.
- **P**, on a lawn: (449.00, −705.94), yaw 0, pitch 0.15. The bench position **M** is (449.003, −722.94) on a driveway, 17.07 m from the player's ear. The player starts at P for every bench check.
- **Wide 1**: eye at (650.84, −508.49), height 26.0, yaw 0.524, pitch 0.197, field of view 56°.
- **Wide 2**: eye at (452.00, −691.00), height 20.0, yaw 0.211, pitch 0.298, field of view 56°. Its lines to M, the second bench point in check 11 and P are clear of buildings in the map data.

1. **Milestone 1, normal view.** Stand at A. `YardLife` has this yard working on 4 July 2026 from 17:30 up to 18:10. Pin 17:30 until the mower is drawn, so that its model is loaded, then pin 17:29 and wait for `active()` to be empty. Record 2 s and expect no machine events. Pin 17:30. Expect one `mower-battery` job, `starting` within 0.25 s with the mower drawn, and `running` with `joined` false 0.8 s later. Then record 18 s, which covers a 17.10 s lap. The distance goes between 13.76 and 18.36 m, so gain must stay between 0.0383 and 0.0512 with wall strength 0. Load is 1 for 2 × 3 / 0.81 = 7.4 s of the lap and 0.4 for the rest, within 0.5 s. In 10 stills over the lap the mower is on screen. No building hides it in the map data. If a tree or hedge does, move A along the street and work out the gains again.
2. **Milestone 1, wide view.** With the player at A and the mower running, freeze the game at 10 moments of a lap and take a still at Wide 1 for each. The sound's position is within 0.05 m east and south of the drawn mower each time. At each moment render once more after `machineQA.halt(true)`, without advancing the game. Draw calls and triangles are equal.
3. **Milestone 1, stopping.** Stay at A. Pin 18:09 and expect it still running. Pin 18:10 and expect `stopping` within 0.25 s with reason `done`, and `off` 0.7 s after that, from the last position. In a second run pin 17:40, wait for `running`, then pin 17:40 again with the sky Rain. Expect the same stop with reason `rain`. In a third run pin 19:00 from 17:40. Expect the voice to end within 50 ms with no run-down, because the clock jumped.
4. **Milestone 1, edge case for walls and distance.** Pin 17:45 and stand at D. One wall is in the way for the whole lap, so gain is between 0.0095 and 0.0130. Stand at (687.41, −486.56), 77.7 to 82.3 m away. The mower is not drawn, and gain is between 0.0029 and 0.0050. Stand at (698.02, −475.95), more than 92 m away. Gain is 0. At each place compare the gain with the live wall strength.
5. **Milestone 1, edge case for joining.** The game always opens at its first place, so load the page, load the tone bank, pin 17:45 and go to A. The first machine event must be `running` with `joined` true, and no `starting`. Turn the sound off for 5 s and on again, travel to P and back, and hide the page for 5 s. Each return joins the running sound with no start. Delay the clips by 3 s with `fail` and expect silence, then the running sound. Reject one loop and expect a silent mower that still moves, with one warning. Reload with no bank and the ordinary pending release, and expect the job in `active()`, no machine sound and no error. Reload with `?qa&machines=unbound` and expect every other Thing to start.
6. **Milestone 2, normal view.** Pin 18 July 2026, 13:00, when none of the five yards is working, at P. Bench each of the 13 powered summer profiles and the reel mower at M in turn, with load 1. Expected gains are 0.176 × 4 / 17.065 = 0.0413 for `mower-battery`, 0.0881 for `mower-gas` and `rideon-gas`, 0.0666 and 0.1003 for the battery and gas trimmers, 0.0591 and 0.1374 for the blowers, 0.0624 and 0.1088 for the hedge trimmers, 0.0352 and 0.0788 for the electric and gas washers, 0.0384 and 0.1563 for the chainsaws, and 0.0157 for `mower-reel`. Each result has its running tone, and the post at M is on screen.
7. **Milestone 2, wide view.** With the player at P and the camera at Wide 2, bench a gas mower at M with two pulls. Start at 0 s and stop at 30 s. Expect pulls at 0.00 and 3.30 s, a catch at 3.65 s, `running` at 4.55 s and `off` at 31.2 s. The post marks M in the still, and the sound's position equals it.
8. **Milestone 2, load and pitch.** Use `render` for `hedge-gas` and `mower-battery`. Set load 0 with the throttle released, then load 1, then load 0.5. The hedge trimmer's idle is 12 dB below load 1, within 0.5 dB, and it takes 0.4 s to change. At load 1 the pitch is 96% of the unloaded pitch for gas and 90% for battery, plus or minus the 1.2% wander. At load 0.5 the battery mower is at 95%. No step between two samples is larger than the largest inside a steady loop.
9. **Milestone 2, edge cases.** At P with a gas mower at M and four pulls, call `stop` at 4 s. The 1.0 s pull that began at 3.30 s finishes, `off` comes at 4.30 s, and the pulls at 6.60 and 9.90 s never play. Start a battery mower and stop at 0.4 s, half speed, and expect `off` 0.35 s later. Restart it during a run-down and expect no gap. Stall a gas chainsaw and expect `off` in 0.5 s. Call `stop` and `close` twice and expect no extra event. Open two jobs with one ID and expect the second to throw while the first keeps playing.
10. **Milestone 3, normal view.** Pin 15 January 2027, 10:00 (offset −05:00), at P, with 0.15 m of snow from `walk.environmentQA.replacePins('machines-check', {snowDepthM: 0.15})`. At M, run a metal shovel on `bare` with 10 strokes 4.0 s apart, 2.0 s long and strength 1. Expect one set-down, 10 scrapes with gain 0.0352, and one knock-clean. The first eight scrapes use eight different takes, and the ninth repeats the first. Repeat with plastic and expect 0.0185. An ice chopper gives 0.0485. The snowblowers give 0.0485 for electric and 0.0853 for gas.
11. **Milestone 3, wide view.** With the camera at Wide 2, run a gas snowblower at M and a plastic shovel on the asphalt at (442.00, −722.94). Both posts are in the still. From P the shovel is 18.45 m away and its gain is 0.079 × 4 / 18.45 = 0.0171. Move the player to (449.00, −680.94). The shovel is now 42.6 m away, past its 30 m reach, and its gain is 0. The snowblower is 42.03 m away and its gain is 0.364 × 4 / 42.03 = 0.0346. With the posts left in place, `halt(true)` changes no draw call.
12. **Milestone 3, edge cases for strokes.** Lift after 0.6 s and expect silence by 0.68 s. Hold a push for 4 s and expect the scrape to end at 2.5 s. Send two strokes 0.3 s apart and expect the second refused. Send a stroke to a mower and expect it to throw. At strength 0, gain is 0.6 of the full value.
13. **Milestone 3, hours and power draw.** In Waterloo, a mower is refused at 06:59 and allowed at 07:00 on Monday 6 July 2026, refused at 08:59 and allowed at 09:00 on Sunday 5 July, and allowed at 20:59 and refused at 21:00 on both. A snowblower and a shovel are allowed at 03:00. Kitchener gives the same answers marked as courtesy. A bench job forced to run at a pinned 22:00 sounds and has `outsideHours` true. Over all 1,570 homes, `power` returns the exact counts in the power table.
14. **Milestone 4, normal view.** Load the staged recordings with `bank('candidates')` and repeat checks 1 and 10 at the same poses with the same gains. Two reviewers, each a person or an agent that can take in audio, listen to each of the 19 profiles from start to stop as heard at P, from a file the check records from the mixer's output. Each must name the tool type and say whether it is gas or battery. Both must be right for all 16 powered and reel profiles, and must tell metal from plastic in 10 of 10 mixed strokes.
15. **Milestone 4, wide view.** With the player at A and the camera at Wide 1, record 60 s of the mower and one still. The reviewers must not be able to point to a loop repeat, a click or a jump at a load change.
16. **Milestone 4, edge case for rights and files.** The pack tool, run on the staging folder, reports 249 clips, 19 profiles and no missing licence, credit or review. The pipeline measures loudness per take set: each set played end to end is −24 LUFS within 1 LU, each take is within 3 LU of its set, and every clip is at −2 dBTP or lower. The profile's data holds a trim for each part so that pulls, catch and loops join at the right level. The 96 kbit/s MP3 files total 5,830,800 bytes plus up to 5% for headers and padding (chosen), and no file is over 1,000,000 bytes. An optional Opus copy is counted apart. Withdraw one licence while its loop plays. The voice stops within 50 ms and the job stays open. In the normal game, with the present release, the five old sounds still play and `public` holds no machine recording. Report the size a full release would add to the bundled manifest.
17. **Milestone 5, normal view and crowded street.** At P on 18 July 2026, 13:00, bench 12 gas machines on a circle of 60 m around the player. Machine 0 is due north and each next one is 30° further clockwise, in the order mower, trimmer, blower, hedge trimmer, washer, chainsaw, twice. Six have voices and three profiles are loaded. The six must be the ones the ranking rule gives when the test applies it to `Geometry.trace` itself. With walls only, they are chainsaws 5 and 11, washers 10 and 4, and blowers 8 and 2, though the order of equal machines may differ. Move mower 0 to M. Its gain is 0.0881 and nothing at 60 m can pass 0.667 × 4 / 60 = 0.0445, so it has a voice 1 s plus its loading time later. The loaded profiles are then mower, chainsaw and washer, and the blowers are silent. Clear the bench and place seven gas mowers at places 0, 1, 2, 3, 4, 7 and 8, all behind one wall in the map data. One has no voice, which is number 1 there. Move it to 58 m, about 3% louder, for 5 s and expect no swap. Move it to 45 m, a third louder. It takes the quietest one's voice after 1 s and joins the running sound.
18. **Milestone 5, wide view across the map.** `tools/things/seasonal-machine-sounds/sweep.mjs` runs in Node over the map that `tests/world.mjs` loads, because no player can visit every home in a check. For each of the 1,067 homes and terraces inside the playable edge, it opens a battery mower at the building's centre, puts a listening point 16 m south, and works out the gain with the game's own `Geometry.trace` and `transfer`. Every job must open, report a finite gain and close, and the count opened must equal the count closed. It lists the 503 homes outside the edge as not reachable. Then, in the page at A, pin 17:45 on 4 July and take Wide 1 stills of one frozen moment before and after `machineQA.halt(true)`. Do the same at P with Wide 2. The two images of each pair match pixel for pixel.
19. **Milestone 5, edge case for memory and cleanup.** Start three rope-start profiles with four pulls and one shovel at once. Loaded bytes must not pass 16,070,400, and no more than two clips load at once. Travel to (−750.42, 696.33) in Beechwood, 1,845 m away. Within 1 s there are no machine voices and no leases held by this item. Then go to A, pin 17:45 on 4 July and call `walk.things.stop()` then `await walk.things.restart()` 10 times, loading the tone bank again after each pair. Exactly one job and one voice remain, and source counts match the first run.
20. **Milestone 5, performance.** Use the first scene in check 17. Time 600 service updates in one span and expect 60 ms or less in total, which is 0.1 ms each, with ranking, wall tests and the mixer work they cause included. Timing them together avoids the browser's coarse timer. Run the same span with no jobs and expect 6 ms or less. Both limits are chosen and nothing has been timed. Milestone 1 must first record the cost of the audio system's own update at P, one `Geometry.trace` and the load time of the mower model and a rope-start profile. If the limits cannot hold, rank less often before lowering the number of voices. The captions check, `npm run check` and `npm test` all pass, and the caption inventory lists the new source as excluded with its reason.

## Out of scope

- Who does yard work, when and for how long, and all body movement: `yard-and-driveway-work` and `daily-routine-planner`.
- Tool models, fuel, batteries, storage and ownership: `tools-and-yard-equipment`.
- Cut grass, cleared snow and trimmed hedges: `lawn-grass-system`, `shovelled-walks-and-driveways` and the hedge items.
- City plows, sidewalk plows, salt trucks and street sweepers: `municipal-service-sounds`. Contractors' trucks: `landscaping-and-snow-contractor-rigs`.
- Jackhammers, nail guns and site equipment: `construction-site-sounds`.
- Water splashing from a washer or hose, twigs and logs falling, and general impacts: `material-impact-sounds` and the activity owner.
- Beds of distant neighbourhood noise: `ambience-residential-streets`.
- Fines, complaints and neighbours' reactions: `bylaw-enforcement`.
- Damage from tools or thrown stones: the job and combat items.
