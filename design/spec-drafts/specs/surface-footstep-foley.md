# Footsteps for every surface, shoe and gait

## Summary

Every footstep in Waterloo and Kitchener sounds like the ground under it, the shoe on the foot and the way the foot came down. The eighteen wanted surfaces, six kinds of footwear and four actions (walking, running, landing and scuffing) are all covered. Each step joins two short recordings that start together, one of the ground and one of the sole. Metal is split into solid plates and open grates, so 19 ground banks and 18 sole banks give 19 × 6 × 4 = 456 combinations. Residents use the same banks and the same rules, so people crossing the Arts Quad are heard as separate feet at their own places and speeds. The current grass, sand and stone recordings stay in the game as the fallback when a bank has not loaded.

## References

- [Turchet, "Footstep sounds synthesis", Applied Acoustics 107, 46–68](https://www.lucaturchet.it/PUBLIC_DOWNLOADS/publications/journals/Footstep_sounds_synthesis.pdf), online 17 July 2015. The model separates the ground from the shoe. Listeners told solid, aggregate, liquid and hybrid grounds apart very well, and recognised solid surfaces better in dress shoes than in sneakers. Dress shoes were not significantly distinguished from boots, nor high heels from dress shoes. Joining copies of one footstep sounds mechanical (section 4). Take the two-layer design, varied takes and the hard pairs of shoes.
- [Visell and others, "Sound design and perception in walking interactions", International Journal of Human-Computer Studies 67, 947–959](https://www.mcgill.ca/mpcl/files/mpcl/visell_2009_jhumcompstud.pdf), 2009. Walking runs at 75 to 125 steps per minute, and one step holds a heel strike, a toe slap and sliding friction. Take the whole-step recording, not a single click.
- [CIMSS, University of Wisconsin, page on squeaking snow](https://cimss.ssec.wisc.edu/wxwise/squeak.html), undated, read 23 December 2026. Snow warmer than about −10 °C partly melts under the shoe and makes no squeak. Colder crystals are crushed and squeak. Take the −10 °C point for the full squeak.
- [Koja Scripts, GTA V clothing audio presets](https://docs.kojascripts.com/cloth-tool/about-the-tool/audio-presets), page updated 13 October 2026. In this third-party modding guide the clothing on the legs carries a footstep sound for trainers, boots or dress shoes. Take the rule that the outfit picks the shoe sound.
- [Designing Sound, interview with Jeffrey Whitcher on Red Dead Redemption](https://designingsound.org/2010/08/20/red-dead-redemption-exclusive-interview-with-audio-director-jeffrey-whitcher/), 20 August 2010. Foley took a week-long session and thousands of sounds, for all the human characters. Take the scope: residents get the same care as the player.
- [Character animation](character-animation.md) counted the walk in [this GTA V clip](https://tenor.com/view/lspd-walking-gta-v-video-game-grand-theft-auto-v-gif-17883189), 23 July 2020, 72 frames at 10 frames per second: 1.10 s per cycle, so 0.55 s per step, with the first plant at 0.30 s. No footage was timed for this spec, because the drafting computer cannot play video.
- [Freesound licence guide](https://freesound.org/help/faq/), read 23 December 2026. CC0 is free to use. Attribution licences need title, creator, link and licence. Non-commercial and Sampling+ files cannot be used here.
- [Nox Sound, Essentials Series](https://nox-sound-design.itch.io/essentials-series-sfx-nox-sound), CC0, read 23 December 2026. It lists 479 footsteps on 13 surfaces, mostly mono at 48 kHz and 24 bits. This is the first source for the ground banks.
- CC0 sole candidates, licences read on each page on 23 December 2026: [high heels on tile, 753288](https://freesound.org/s/753288/), 5 September 2024, with an added reverb on the marble part that rules that part out; [leather shoes on concrete, 205748](https://freesound.org/s/205748/), 6 November 2013; [sandals on parquet, 209057](https://freesound.org/s/209057/), 29 November 2013; [sneakers shuffling, walking, jogging and running on marble, 544602](https://freesound.org/s/544602/), 16 November 2020, with city noise to avoid; [shoe scrapes on concrete, 329514](https://freesound.org/s/329514/), 24 November 2015.
- Candidates whose licence must still be read before use: [barefoot on tile, pack 12585](https://freesound.org/people/SpliceSound/packs/12585/), 19 August 2013, and [eighteen kinds of footwear on concrete, pack 16790](https://freesound.org/people/sturmankin/packs/16790/), 28 April 2015.

## Player experience

I walk from the asphalt of a parking lot onto a concrete walk and then onto pavers. The asphalt is dull and slightly gritty, the concrete is cleaner and harder, and the pavers tick faintly at the joints. On the lawn the hard contact is gone, leaving a soft press and a swish. On gravel each step crunches and spreads. On a wooden deck I hear the hollow space underneath, and on a metal stair the plate rings briefly.

When I run, the steps are shorter, harder and closer together. When I jump down, both feet arrive as one heavy landing. When I stop hard or turn back at speed, the sole scrapes once. If I change into boots, dress shoes, heels or sandals, the next step uses them.

After rain a thin splash joins the step, and a puddle gives a real slap of water. On a mild winter day snow gives way quietly. On a January morning at −15 °C it squeaks. Slush is wet and heavy, and ice is hard and thin with a small slip in it.

On the Arts Quad I hear people around me. Someone passes on my left and I can follow their feet behind me after they leave the screen. When they stop to talk, their steps stop.

In a good version I can name the ground with my eyes closed. In a bad version two steps in a row are the same recording, a shoe clicks on snow, steps start late, a crowd sounds like rain on a roof, or people behind the camera walk in silence.

There is no prompt, button, meter or added wait, as in GTA V.

## Behaviour and numbers

Every value here is chosen for this item unless a source is given.

### One contact, one sound

1. A contact is one foot meeting the ground once. It makes one cue, holds one mixer voice and is counted once.
2. The cue contains one sole recording, one or two ground recordings and at most one water film. All start on the same sample.
3. The cue starts in the frame that reports the contact, with zero delay. If the mixer has no place for it, the step is lost and never queued, because a late step is worse than a missing one.
4. The takes, ground and shoe are fixed at contact. A change of shoe or weather affects the next contact.
5. If several causes report the same foot in one frame, one wins in this order: landing, scuff, run, walk.

### Where contacts come from

|Actor|Source now|Source after `locomotion-gaits`|
|---|---|---|
|Player walking and running|`Sound.tick`: a change of `floor(phase / π)` while grounded above 0.275 m/s|its step event, one for each plant|
|Player landing|`Sound.landing`, called by jump-and-landing with weight 0.25 soft, 0.5 crouch or roll, 0.85 hard, 1 injury or down|the same|
|Player scuff|the two rules below|its `pivot` cause, which replaces both rules|
|Resident|a change of `floor(phase / π)` for a person in `crowd.selected`, with the phase worked out as below|the same, or its resident step event if it offers one|

Residents must not be driven by rendered foot plants. In `Crowd.tick` in `src/crowd.ts` a resident more than 17 m away and behind the camera is skipped before posing, so plant events stop there and the feet would fall silent. At that skip the walk phase and the floor height have not been worked out yet. The hook therefore has two call sites and runs once per resident per frame: just before the skip's `continue`, with the route position, and just after the pose input `q` is built, with the final position. At the skip it works out the phase as the pose code does:

- on a route, `m.phase·2π / (1.62·scale)`, with `scale` the body's `group.scale.y`, and `m.moving`;
- guided, `guided.phase` and `guided.moving`;
- evacuating, `elapsed·6` and moving 1, with the crowd's own `elapsed`, which includes the offset for each id;
- in an encounter, `f.phase` and `f.speed`.

Route residents enter `crowd.selected` with `y` 0, so at the skip the height is `plan.floor(x, z)`, asked only when a step falls due. `crowd.find` replaces the list with new copies every 0.228 s, so step numbers are kept by resident id, never on the object. An id absent for two searches is forgotten.

Residents in a lift, hidden by an encounter or held by physics make no steps. Bodies made by other features, such as the station officers and people inside an activity, are not in `crowd.selected`. They stay silent, as they are now, until their owner calls `step`.


- A resident's first sample, a phase that goes backwards, a move of more than 1 m in one frame, a change of guidance or a change of person in the pool sets the step number and makes no sound.
- If one frame crosses two step boundaries, only the later one sounds. More than two is treated as a jump and is silent.
- A resident with `moving` at or below 0.04, or held in conversation by `crowd.hold`, makes no steps. This covers seated, talking, studying, paused and counter residents.

Until `locomotion-gaits` exists, the player scuffs in two cases. The first is a fall in speed from 4.5 m/s or more to below 2.0 m/s within 0.30 s while grounded. In `src/physics.ts` a release from 5.8 m/s passes from 4.5 to 2.0 m/s in about 0.07 s by calculation, so a hard stop qualifies. Easing from the run to the walk takes about 0.33 s over the same range, and a stop from the 1.93 m/s walk starts too slow, so neither scuffs. The second is a turn of travel direction of more than 100° within 0.25 s at 2.0 m/s or more. A player cannot scuff again for 0.60 s.

A small share of ordinary walking steps also drag. The chance for each step is 1 in 40 in sneakers, boots, dress shoes and heels, 1 in 8 in sandals and zero barefoot. A loose sandal drags more often than a laced shoe. Such a step plays the scuff take in place of the walk take.

### Walk or run

A step uses the run take when speed reaches 2.6 m/s and returns to walk takes at 2.3 m/s or below. Between those speeds it keeps the last choice. The gap stops a jog on the boundary from flickering. The current walk is 1.93 m/s and the run 5.8 m/s. Residents use run takes when the crowd's `running` value is 1, which means they are fleeing, or in an encounter in run or fight mode.

Level follows the existing blend `u = smooth(2.3, 5.4)` of speed from character animation, which is 0 while walking and 1 at the run.

### Takes

|Bank|Walk|Run|Landing|Scuff|Takes|Seconds|
|---|---|---|---|---|---|---|
|Ground|8 × 0.50 s|8 × 0.40 s|4 × 0.80 s|4 × 0.70 s|24|4.0 + 3.2 + 3.2 + 2.8 = 13.2|
|Sole|7 × 0.50 s|7 × 0.40 s|5 × 0.80 s|5 × 0.70 s|24|3.5 + 2.8 + 4.0 + 3.5 = 13.8|

- The counts stay inside the four to eight takes the sound pipeline allows. Ground and sole counts share no common factor, so a walk repeats a pair only after 8 × 7 = 56 steps and a landing after 4 × 5 = 20.
- Each action of each bank is one mono file with its takes in equal slots. No file exceeds 4.0 s, which is one pipeline chunk. A shorter performance ends in its own recorded tail inside its slot. The pipeline's start and end check compares the first and last 20 ms of the decoded file with the master, so the first slot must begin and the last slot must end with recorded signal, not digital silence.
- The pipeline's `set(id)` offers one take per delivery, and only the built-in `hard` and `soft` sets have slots. This item therefore builds its own `Takes` value for each file, with `slot` 0 to count − 1, and passes that to `select`. Each delivery is entered as `set: 'single'`. That label skips the pipeline's own check for four to eight different takes, so this item's build check does it instead: the right count, a different source span for each take and each take within 3 LU of its set.
- Takes advance in order for each actor and set. Residents start at take `resident id mod count`, so neighbours do not step in unison.
- Playback rate is `1 + 0.04·(2ρ − 1)`, with ρ drawn from 0 to 1 for each contact. The range 0.96 to 1.04 is close to the spread the game uses now. Residents also carry a fixed factor from 0.95 to 1.05 drawn from their id. The extremes are 0.912 and 1.092.

### Level

The cue gain keeps the current formula, multiplied by 1.6. The six current hard recordings measure −19.891 LUFS together (`tools/things/sound-asset-pipeline/README.md`) and new sets are mastered at −24. The difference of 4.1 dB is a factor of 1.60, so the player's feet keep their present place in the mix. The factor belongs to the new banks only. The old recordings used as a fallback keep the gain that `Stage.foot` gives them now.

```
gain = 1.6 · (0.136 + 0.072·u + 0.109·landing + 0.024·ρ2) · weight · action · actor
```

`landing` is the weight given to `Sound.landing`, and 0 for other contacts. `weight` is 1, or 0.5 for the settling and turning steps of `locomotion-gaits`. `action` is 0.8 for a scuff and 1 otherwise. `actor` is 1 for the player and 0.7 (−3.1 dB) for residents, chosen so the player's own feet stay readable in a crowd. With ρ2 = 0.5 the player's values are:

|Contact|Gain|
|---|---|
|walk|1.6 × 0.148 = 0.2368|
|full run|1.6 × 0.220 = 0.3520|
|standing hard landing, weight 1|1.6 × 0.257 = 0.4112|
|running landing, weight 1|1.6 × 0.329 = 0.5264|
|walking scuff|0.2368 × 0.8 = 0.1894|

### Ground table

Gains are in decibels on the two layers inside the cue. The low-pass filter acts on the sole. Response picks which sole bank plays: hard for mineral ground, hollow for boards and metal over air, soft for ground that gives way. Values are chosen from the character each ground should have, and the soft grounds hide the sole.

|Ground bank|Ground dB|Sole dB|Sole low-pass Hz|Response|
|---|---|---|---|---|
|`asphalt`|−3|0|9000|hard|
|`concrete`|−4|0|11000|hard|
|`pavers`|−3|0|10000|hard|
|`gravel`|+1|−8|5000|soft|
|`grass`|−2|−6|4000|soft|
|`leaves`|+1|−8|4500|soft|
|`mud`|0|−9|3000|soft|
|`wood`|0|−2|8000|hollow|
|`tile`|−4|0|12000|hard|
|`carpet`|−6|−8|2500|soft|
|`metalPlate`|0|−2|12000|hollow|
|`metalGrate`|0|−4|12000|hollow|
|`sand`|−3|−10|3000|soft|
|`shallowWater`|+1|−12|2500|soft|
|`puddle`|0|−3|8000|hard|
|`freshSnow`|−1|−12|2500|soft|
|`packedSnow`|0|−8|4000|soft|
|`slush`|0|−8|4000|soft|
|`ice`|−3|−2|10000|hard|

Other material names map onto these banks: `stoneDust` uses gravel at −5 dB with the ground layer low-passed at 5000 Hz, `turf` uses grass at −3 dB and 3000 Hz, `bed` uses leaves at −2 dB, and dry `dirt` uses sand at −3 dB and 2500 Hz. Dirt crosses to mud by the softness `s` from ground-material-behaviour, which for dirt is `0.5·smooth(0.5, 0.9, wetness)`. Crossing gains are the square roots of the shares.

### Footwear table

|Footwear|Ground dB added|Sole dB added|What the sole bank must contain|
|---|---|---|---|
|`sneakers`|0|0|rounded heel, soft toe slap, no click|
|`boots`|+2|+1|low, heavy heel and a stiff sole|
|`dress`|0|+1|sharp leather heel and a separate toe tap|
|`heels`|−3|+2|one narrow, high tap and a much quieter toe|
|`sandals`|−1|0|flat slap and the strap striking the heel|
|`bare`|−4|−4|skin pat, no hard attack|

At the loud extreme, boots on gravel give ground +3 dB and sole −7 dB, with power 1.995 + 0.200 = 2.195, or +3.4 dB. At the quiet extreme, bare feet on carpet give −10 dB and −12 dB, with power 0.100 + 0.063 = 0.163, or −7.9 dB. Heels on tile give −7 dB and +2 dB, with power 0.200 + 1.585 = 1.784, or +2.5 dB. The loudest running landing is then 0.5264 × 1.48 = 0.78 of full scale before distance. Any chance overlap of peaks is held by the existing safety curve at the end of the mixer.

### Which shoe

1. Read the sole and revision for that actor from the reader registered with `useShoes`. No such reader exists today. `clothing-layer-system` is a spec only, and when it is built it registers one that returns the committed `sole` from its `outfitFor`. The types of the `footwear` item, which has only a wishlist entry, map as follows: sneakers and indoor trainers to `sneakers`; leather boots, Chelsea, winter, rain and work boots to `boots`; dress shoes and loafers to `dress`; heels to `heels`; sandals, slides and hospital clogs to `sandals`; no shoe to `bare`. Skates make no cue here.
2. If there is no reader, or it has no sole for this actor, use `sneakers`. This matches what is drawn. `tools/models.py` lines 136 to 173 build the student and all seven street residents with the same laced shoe and rubber sole.
3. During a change of clothes the old shoe plays until the outfit is committed. A commit at the same instant as a contact counts as before it. A change makes no step.

If left and right soles differ, each foot uses its own.

### Which ground

The answer is chosen in this order, and the first that applies wins:

1. A forced test value.
2. The highest-priority reader registered through `refineGround`, for example a grate, a leaf drift or a puddle.
3. `ground-material-behaviour.at(contact)`, once it is built. Its kind, wetness, cover, slush, ice and softness are used unchanged.
4. The fallback in this item, described next. Only this works today, because `ground-material-behaviour` is not built.

When rule 3 is available, rule 4 is not consulted, so there are never two answers. Carpet is always `carpet`, even beside an outside door, because room identity wins over terrain.

The fallback follows the same order as rules 3 to 7 of ground-material-behaviour. It asks at the foot, 0.15 m to the side of the body, where today's call asks at the body's centre.

1. In a room, `floorType` gives carpet or tile.
2. Take the support from `ctx.ground.surfaces.supportsAt(x, z)` whose height is nearest the foot. `contactAt` accepts only 0.001 m of difference and can return nothing on ground the player stands on. A boardwalk deck carries `material: 'wood'`, which decides.
3. If the foot is more than 0.30 m (chosen, below one storey and above one step) from that support, or there is no support, look for a `bridge` row in `campus.json` whose centreline is within half its width. Its tag decides.
4. Otherwise read the drawn part's name. `line-N` is `streets[N]`, `area-N` is `areas[N]` and `patch-N` is `streetPlan.patches[N]`. Use its tag only where the drawn ground agrees. On code 5 (asphalt) only gravel, pebblestone, compacted, metal and wood count. On code 4 (paving) metal means pavers. On codes 3 and 4 mud, grass, sand, dirt, ground and unpaved are ignored. `paved` is always settled by code. A `survey-N` part of code 1, 2 or 7 uses the smallest tagged area that contains the point.
5. Otherwise use the code from the support, or from `ground.surface(x, z)`: 1 grass, 2 leaves, or dirt in a garden area, 3 concrete, 4 pavers, 5 asphalt, 6 bed, 7 grass, 8 tile, 0 concrete. That call can throw "Missing cover query" while a map page is not loaded. Catch it, use concrete and mark the row `ready: false`.

The nearest tagged street row would be wrong. At PAVERS the foot is 0.05 m from the centre of `line-1154`, which is tagged metal but drawn as paving, and GRAVEL and LOT are tagged areas with no street row at all.

### Weather on the ground

The values come from the receipt that `Sound.tick` and `Sound.landing` already obtain with `sample('foot', …)` from `src/things/environment-state/local.ts`. It carries `wetness`, `ice`, `snowDepthM`, `celsius` and `indoor`, and it also answers on bridges, where `surface-weather-layer.sample` returns null. Residents use the same sampler at their own foot. Let `w` be wetness, `i` ice and `c = clamp(snowDepthM / 0.03, 0, 1)`, as ground-material-behaviour defines them. The four shares are:

```
ice    = i
slush  = (1 − i) · c · w
snow   = (1 − i) · c · (1 − w)
ground = (1 − i) · (1 − c)
```

They always add to 1. The two largest are kept and scaled to add to 1, and each plays at the square root of its share. A share below 0.02 is dropped. On an equal share the weather wins over the plain ground, in the order ice, slush, snow. The strongest set supplies the sole gain, filter and response.

- With `w` 0.5, `c` 0.5 and `i` 0.5, the shares are ice 0.5, slush 0.125, snow 0.125 and ground 0.25. Ice and ground remain at 0.667 and 0.333, with gains 0.816 and 0.577.
- **Film.** On every ground except carpet, tile indoors and `shallowWater`, add a puddle take at gain `0.5·w·(1 − c)·(1 − i)`. Full wetness gives 0.5, or −6 dB. Below 0.05 it is left out. When the puddle bank is itself the ground, no film is added.
- **Puddles and shallow water.** Standing water of depth `d` crosses from the ground to `puddle` between 0.002 and 0.006 m, and from `puddle` to `shallowWater` between 0.02 and 0.04 m, both linearly by share. Above 0.30 m this item makes no step, and `wading-and-mud` or the swimming owner takes over. No current service supplies a depth, so until `puddles-and-pooling` or `wading-and-mud` registers a reader, only the film is heard outside tests.
- **Fresh or packed snow.** `snow-cover-accumulation` decides through a reader. Until then snow is packed on asphalt, concrete, pavers, wood and metal, which people walk on, and fresh on all other ground.
- **Cold.** Snow is recorded cold. At or below −10 °C it plays unchanged. At or above −2 °C, the point ground-material-behaviour uses, the snow layer is low-passed at 3000 Hz and lowered by 6 dB. Between them the decibels are linear and the filter is geometric from 3000 to 12000 Hz, so −6 °C gives −3 dB and 6000 Hz.
- **Wet leaves.** The leaf layer falls by `5·w` dB and its low-pass goes geometrically from 10000 to 2500 Hz, so dry leaves crunch and wet ones mat.

### Residents in the mix

A walking resident at 1.4 m/s, a round figure chosen just below the 1.436 to 1.483 m/s of the routes in `src/paths.ts`, takes a step every 0.81 / 1.4 = 0.579 s, or 1.73 steps per second. The desktop limit of 43 residents, less any that `crowd.reserved` holds for other features, gives 74 steps per second. At 0.5 s each that would hold about 37 of the mixer's 48 voices, which would crowd out other sounds. The rule is therefore:

- The 12 nearest walking residents within 32 m have one cue per step at the foot. A resident holds one voice. A new step releases the last one over the mixer's normal 20 ms if it is still sounding.
- All other walking residents within 32 m play into at most four group voices, one for each world quadrant around the listener (north, east, south and west, split at the diagonals). Each step still picks its own ground, shoe, take and rate. The group voice sits at the average position of its members and is updated every 0.228 s, when `crowd.find` runs. If the mixer takes a group voice away, its steps are marked `dropped` until the mixer admits it again, and none is saved for later. Each step inside it is multiplied by the ratio of the mixer's distance gain at the true foot to the gain at the group point, limited to 0.25 to 4.
- Membership of the 12 has a 1 m margin: an outsider must be 1 m nearer than the farthest member to take its place. This stops people at equal range from swapping.
- Residents hold at most 12 + 4 = 16 voices, a third of the pool. They use the `effects` bus and the role `ordinary`, which ranks 10, below the environment (15), the programme (20), the player (25), speech addressed to the player (30) and danger (40). They must not carry the crowd flag, because the mix policy rejects it on that bus.
- The player holds at most two voices. A third contact releases the oldest.

Reach is 32 m with full level inside 2 m, the current footstep values. Doors, walls, glass and floors act through the audio system's existing room and obstruction routes. This item adds no filter for them.

### Order of events

1. A key press starts movement. This item does nothing at the press, during the hold or at the release.
2. The foot meets the ground. In that frame the contact source reports side, position, speed and cause.
3. Ground, shoe, weather and takes are fixed. The event goes to `onStep` listeners once, whether sound is on, off or full.
4. The cue is started. The player's contact and the residents' contacts of a frame both come before the audio service commits in `host.update`, so they are admitted in that frame. The mixer admits it and both take cursors advance, or it is refused and neither advances.
5. The recording ends by itself after 0.40 to 0.80 s. Stopping the player does not cut it.

A jump has no steps between take-off and landing, a missed foothold has none until the body lands, and getting up from a fall has none, because jump-and-landing says rising is not a shoe strike. Its spec also says a down uses the body's sound alone, but `flight.ts` line 307 calls `Sound.landing` with weight 1 for a down as well as for an injury. Both therefore make one landing here until its owner separates them. A ragdoll fall that never passes through that line makes none.

### What a contact does to each body

The sound is the only effect on the foot and on the ground. Grip, prints, splashes and noticing belong to other items.

## States and edge cases

- **Off.** Before sound is enabled no bank is requested. Contacts still update step numbers and still reach `onStep`, so turning sound on does not release a burst.
- **Setup.** A feature whose setup throws stops every feature and the map, and one whose `update` throws is released. So setup only stores its hooks and never loads, leases or throws. A failure inside the item is caught, reported once and followed by `suspend`, and the old footsteps play. `ctx.onCleanup` removes the hooks, readers, observer and leases.
- **Starting.** On enable the service asks for the `footsteps` lease from the audio system and, when that service exists, `foot-layer` from ground-material-behaviour. It then loads the first banks.
- **Lease refused.** The audio system's `replace` throws "Family already replaced". Catch it, release whichever was obtained, leave the present footsteps working and stay silent. Try again at the next enable or a call to `resume`. Never run half the system.
- **Bank not ready.** For the player, use this order: the walk take of the same bank with the wanted action's gain; then the present `hard` or `soft` recording, with the filter and gain `Stage.foot` gives it now. It plays in our own cue, because our lease blocks the old one. The player is never silent because of loading. For a resident, use the same walk take, then a ready bank with the same response, then stay silent. Every substitution is marked in the trace.
- **Late load.** A file that arrives after its need has ended goes to the store or is dropped. It never plays an old step.
- **Recordings not approved.** The pipeline will not load a delivery whose review is pending. That bank counts as not ready, so the substitutions above apply.
- **Audio engine reset.** The pipeline's leases close with the engine. Treat it as `suspend` followed by `resume`.
- **Failed load.** Retry once after 5 s, then again only when the area changes.
- **Stopped and restarted.** `suspend` ends our cues in 20 ms, frees both leases and drops pending loads. The old footsteps return from the next contact. `resume` starts again with a new generation number, and results from an earlier generation are ignored.
- **Travel.** A teleport drops all sounding steps, as the mixer does now, and sets every step number without a sound.
- **Pause and menus.** Movement stops, so contacts stop. The mixer handles tails.
- **Vehicles, seats and swimming.** No contacts. The first foot out of a car is an ordinary step.
- **Stairs.** Each tread is one contact with that tread's material. The filler ramps under stairs are not a surface of their own.
- **Lifts and moving floors.** The cue starts at the foot and follows the floor part if it moves.
- **Boundaries.** A foot is on one ground. The heel position at contact decides, so nothing flickers while standing across an edge.
- **Reload.** Nothing is saved.
- **Time, weather and season.** Only the measured ground state matters. Indoors there is no snow.
- **Tab in background.** On return, steps are set to the current phase and no missed contact plays.

## Interfaces

### Provided

The feature `surface-footstep-foley` lives in `src/things/surface-footstep-foley/` and is added to the feature list in `src/main.ts`. A later feature lists it in `requires` and calls `ctx.get('surface-footstep-foley')`, which throws for anything not listed there. Its QA control is `walk.foley`, a new getter on the `walk` object in `src/main.ts`, which exists only on localhost with `?qa`. Nothing below exists today.

- `step(contact)` takes `{actor, side, point, speed, gait, landing, weight, cause, level, room, seed, time}` and returns the chosen result, or a reason it was silent.
- `onStep(owner, fn)` gives the same contact with `{ground, shares, footwear, action, revision}` and returns a remover. It fires once per contact, before the cue starts.
- `groundAt(contact)` returns `{banks, shares, response, gains, ready}` without making a sound.
- `layer(ground, action, occurrence)` returns a ready ground take as an instrument with no sole. `combat-and-body-foley` is the one direct dependent item. It uses this for falling bodies, `groundAt` for the surface class, and `onStep` to time clothing and gear with the feet.
- `useShoes(owner, reader)` gives the sole and revision for an actor. One reader at a time. A second is refused with an error to its caller.
- An unknown ground, shoe, action or cause passed to any function throws a `RangeError` that names it.
- `onStep` listeners run inside the frame, so they copy the event and return. One that throws is reported once and does not stop the others. The audit times them apart from our code.
- `refineGround(owner, priority, reader)` lets `fallen-leaves`, `puddles-and-pooling`, `wading-and-mud`, `snow-cover-accumulation`, `slush-and-dirty-snow`, `ice-and-snow-footing` and `outdoor-stairs` name the bank, depth or packing at a point. The highest priority wins, then the owner's name in ASCII order. A reader that throws is ignored for that contact and reported once.
- `scuff(actor, side, strength)` lets `ice-and-snow-footing` sound a slip. Strength from 0 to 1 becomes `weight`.
- `suspend()`, `resume()` and `audit()`.

### Used

- **Audio system:** `register` with an instrument, `replace('footsteps')`, `observe`, positions, rooms and the 48-voice pool. While we hold the lease, any cue marked with the family `footsteps` is blocked, including one of ours. Our cues therefore carry no family.
- **Audio mix:** role `player` or `ordinary`, bus `effects`.
- **Sound asset pipeline:** `prepare`, `select`, `admit`, `cancel`, rights and credits. `select` remembers one take per occurrence, and `observe` commits only the occurrence whose key matches the cue. A two-layer cue therefore needs one occurrence for each layer: the cue's own key, and that key with `/ground-a`, `/ground-b` or `/film` added. On the start event the service calls `admit` for each with the event's sequence. On a refusal it calls `cancel` for each. Takes are passed as our own slotted sets, described under Takes. Take cursors are cleared only all together, so residents use 64 actor names, `resident-` and the id modulo 64.
- **Ground surfaces:** `ctx.ground.surfaces`, which is undefined when it is not installed. Then only `floorType` is used. **Environment state:** the `foot` receipt, for wetness, snow depth, ice and temperature.
- **Character animation:** speed blend and phase. Its plant marker carries no surface, shoe or speed today, so those are read from their own services. Using it for sound would be a second trigger.
- **Clothing layer system** and **wardrobe generator:** the sole and revision at contact, through `useShoes`, with the sneaker fallback above while they are not built.
- **`requires`** may name only features that are built: `audio-system`, `audio-mix-and-priorities`, `sound-asset-pipeline`, `ground-surfaces` and `environment-state`. A missing one stops the whole game from starting. `ground-material-behaviour`, `locomotion-gaits` and the clothing and weather items are not built. Whichever of the pair is built second makes the connection.

### Who decides

|Question|Owner|
|---|---|
|Did a foot land?|`Sound.tick` and `Sound.landing` now, `locomotion-gaits` later|
|What is the ground, its wetness and grip?|`ground-material-behaviour`|
|How far away is a step noticed?|`ground-material-behaviour` and `perception`. This item adds no factor.|
|Which recordings play?|this item|
|Which sound survives a full mixer?|`audio-mix-and-priorities`|

`ground-material-behaviour` also adds a synthesised ground layer inside `Stage.foot`. If it is built first, `foot-layer` stops that layer while ours plays. If it is built second, its layer finds the lease already held. In both orders one ground layer is heard, and its layer returns if we suspend.

### Changes to existing code

`Sound` in `src/sound.ts` gains an optional `steps` field, set by this item's setup and cleared by its cleanup. `Sound.tick` calls it for each contact before it tests `e?.active`, and `Sound.landing` calls it before its `if(!this.engine?.active)return`. The hook receives the walker, side, foot position, speed, weight, room, ground and coatings receipt. `Stage.foot` cannot hold the hook, because it runs only while sound is on and gets no speed, level or room. If the hook accepts, `Stage.foot` and the 97 Hz accent are skipped. If there is no hook or it declines, the present code runs unchanged. The accent already does not play for jump-and-landing, because `Sound.landing` sets `grounded` first.

`engine.footsteps` rises today only when the old cue starts. The service raises it by one when its own player cue starts, so its readers stay correct. `src/crowd.ts` gains an optional hook with the two call sites above.

**Recordings.** The pipeline cannot take new recordings today, and three things must change in milestone 1. `sound-asset-pipeline` owns these files.

- `tools/build.mjs` calls `pack` with no catalogue, so only the five current files are known and any new audio file under `public` stops every build with "orphan audio file". Pass a catalogue of the five rows plus this item's reviewed rows.
- `core()` in `src/things/sound-asset-pipeline/index.ts` accepts the five unreviewed files only while the whole manifest has one fixed revision. One added row changes the revision and all sound would fail to enable. Tie the exception to the digests of those five rows, and let `verifyRights` judge every other row by its own review. A release build still refuses while the five are unreviewed.
- `tests/sound-asset-pipeline.test.mjs` lines 21 to 66 expect exactly five files. Update them to five plus this item's.

A person must do the rights and listening reviews. Until then `walk.foley.fixture(true)` puts generated mono buffers with the table's lengths and slots into this item's store. It works only in the QA build, survives until turned off or the page reloads, and marks every trace row `fixture`.

|Reader or caller|How it keeps working|
|---|---|
|`floorType` in `src/things/ground-surfaces/thing.ts` and its `ground.test.mjs` and `map.test.mjs`|not changed|
|`tests/environment-state.test.mjs`, `tests/audio-system.test.mjs` line 61 and `tests/play.mjs` line 415|not changed. They run without the hook or read `engine.footsteps`.|
|Sound tests for tatham-court, old-post-apron, porter-forks, e3-returns, larch-entrance, south-campus-garden-joint, arts-apron, albert-princess, bike-cage, tatham-lot, lazaridis-walk, amos-entrance, arts-steps, pommel-corner, tatham-drive and `sound`|not changed. They run without the service, so the hook is empty.|
|`src/things/jump-and-landing/thing.ts` line 27 and `flight.test.mjs`|still call `Sound.landing`|
|`tools/things/jump-and-landing/landings.mjs` and `high-falls.mjs`|expected count stays one for each landing|
|`tools/things/world-streaming/check.mjs` line 221, `tools/things/audio-mix-and-priorities/routes.mjs` line 38 and `tools/things/player-controller/ownership.mjs`|read `engine.footsteps` or wrap the present calls. The count still rises once per admitted player contact. Resident steps do not count.|
|`tools/things/audio-system/check.mjs` line 394, `tools/things/audio-mix-and-priorities/milestone.mjs` line 131, `tools/things/sound-asset-pipeline/live.mjs` line 239 and `browser.mjs` line 384|take the `footsteps` lease, and a second holder throws. Add `walk.foley?.suspend()` before and `resume()` after.|
|`tools/world/findings/spec-audio-mix-and-priorities/replay.mjs`|a record of a past run, left alone|
|`tools/things/subtitles-and-captions/inventory.mjs` line 19|add a row for this producer beside `foot.shot`. Ordinary steps of the player and residents remain excluded from captions.|
|`src/things/perception/actions.ts` line 41|not changed|
|`tools/things/sound-asset-pipeline/coverage.mjs` line 13|already expects material, footwear and action for this item|

No file is deleted. `public/assets/sound` keeps the current sprite as the fallback. There is no saved value or one-time guard.

## Coverage

The system covers every walkable place in both cities. A read-only count of `public/assets/campus.json` on 23 December 2026 found 7,344 rows in `streets`. Of these, 138 are not walked on (68 fences, 33 rails, 27 streams, 5 hedges and 5 retaining walls), and none of them has a surface tag. The other 7,206 are tagged as follows:

|Ground|Rows|Tags|
|---|---|---|
|concrete|2,789|concrete 2,754, concrete:plates 35|
|asphalt|2,523|asphalt|
|pavers|345|paving_stones 271, paved 65, sett 9|
|gravel|90|gravel 24, fine_gravel 17, compacted 48, pebblestone 1|
|dirt|48|dirt 31, ground 14, unpaved 3|
|grass|21|grass|
|wood|15|wood 14, boardwalk 1|
|metal plate|8|metal|
|sand|4|sand, besides the 12 sand areas|
|settled by terrain code|1,363|no tag 1,500 − 138 = 1,362, mud 1|

The sum is 7,206. These are tags, not what is heard, because the drawn ground can overrule a tag. The `mud` row, `line-3854`, is finished paving. According to ground-material-behaviour 21 grass rows are drawn as asphalt, two metal rows are drawn as pavers, and four of the eight metal rows (186, 2480, 3087 and 3817) are bridges, of which two join the wooden boardwalk. Areas carry tags too: 197 car parks of asphalt and 2 of gravel, and paved areas with 73 concrete and 21 paving stone tags among them. Of the walked rows, 191 are steps: concrete 120, untagged 49, paved 7, sett 7, paving stones 4, wood 2, asphalt 1 and metal 1.

No row is tagged as a grate, a leaf drift, a puddle or shallow water. Those banks are complete and tested by force, and appear on the map through `refineGround` when `outdoor-stairs`, `fallen-leaves`, `puddles-and-pooling` and `wading-and-mud` place them. Snow, slush, ice and film appear anywhere outdoors through the weather. Mud appears on soaked dirt. Indoors only tile and carpet are reported today, and `interior-shell-kit` floors join through the part material on the standing hit.

Each of the 456 combinations has a row in one table, `keys.json`, which names its ground file, sole file and gains. Until shoes are drawn, everyone wears sneakers, so 100 percent of ordinary contacts use the sneaker banks. The share of other shoes then follows the outfits people wear.

### Where the recordings come from

Every bank has one of three labels in the audit. `recorded` means performances of that ground or shoe. `composed` means cleared recordings of related contacts cut together, and is an inference, labelled as such in the source notes. `fallback` means no approved file. The item is finished only when no bank is `fallback`.

|Banks|First source|If it fails rights or listening review|
|---|---|---|
|grass, gravel, leaves, mud, sand, fresh and packed snow, tile, wood, metal plate, shallow water|the matching Nox Sound surfaces|other CC0 or attribution recordings, then a project session|
|asphalt, concrete, pavers|Nox rock and dirty ground, the leather and sneaker recordings above|a project session|
|puddle|short water steps joined to a hard contact|composed from separate water and concrete takes|
|carpet|no licensed source found|composed from soft contacts on wood with a cloth brush|
|metal grate|no licensed source found|composed from metal steps with separate light rattles|
|slush|no licensed source found|composed from snow and water steps|
|ice|no licensed source found|composed from rock contacts and hard-snow scrapes|
|soles on hard ground|the named CC0 heels, leather, sandals and sneakers; boots from the Nox mountain boots; bare feet from pack 12585 once its licence is read|a project session|
|soles on hollow and soft ground|same shoes where a recording exists|composed from the hard takes of that shoe with new body or damping layers|

A composed take must use a different source span from every other take in its set. A pitch, level or filter copy does not count as a take. The current sand and stone recordings can seed the banks once the pipeline's review of their source is complete.

If a person can record, the project session is: a dry room or quiet site, a mono microphone 0.5 m from the foot, 48 kHz and 24 bits, peaks near −12 dBFS and 2 s of room tone. Record ground layers in soft moccasins, so the shoe adds little. Record soles on a stone slab (hard), a plywood platform over air (hollow) and a cotton sheet over packed sand (soft). Take 12 performances of each action and keep the best. Record snow below −10 °C.

## Art direction

Nothing here is visible, so there are no triangles, draw calls or textures. The style is close, dry and plain.

- A walk step has a heel, a roll and a toe.
- Files contain no room echo, birds, traffic, voices or clothing. Rooms are added by the mixer.
- A ground take must not contain a clear shoe click, and a hard sole take must not contain grit.
- Boots are heavy because of their low end, not their level. The two pairs Turchet found close, dress shoes against boots and heels against dress shoes, are reviewed side by side.
- The reference to compare with is the current sprite at the library entrance, in the same mix.

Budgets:

|Item|Calculation|Result|
|---|---|---|
|One ground bank decoded|13.2 s × 192,000 bytes|2,534,400 bytes|
|One sole bank decoded|13.8 s × 192,000 bytes|2,649,600 bytes|
|All banks decoded|19 × 2,534,400 + 18 × 2,649,600|95,846,400 bytes, never loaded together|
|All banks as MP3 at 96 kbit/s|(19 × 13.2 + 18 × 13.8) s × 12,000 bytes|5,990,400 bytes|
|Files and takes|37 × 4 and 37 × 24|148 files, 888 takes|

This item may hold 16,000,000 decoded bytes, chosen as half of the 32,000,000 that the pipeline shares among all local sound. The pipeline also reserves about twice a file's size while decoding it. Files here load one at a time, so the most is 2 × 768,000 bytes. Milestone 1 must measure how much of the shared pool other sounds use at QUAD and LOT. That has not been measured. The item fills that space in this order:

|Order|What is loaded|Bytes|
|---|---|---|
|1|player's current ground, all actions|2,534,400|
|2|player's shoe for the current response, all actions|2,649,600|
|3|second weather or ground share, walk and run (7.2 s)|1,382,400|
|4|the next ground within 12 m ahead, walk and run|1,382,400|
|5|puddle bank for the film, walk and run|1,382,400|
|6|player's shoe for the next response, walk and run (6.3 s)|1,209,600|
|7|up to five other shoes worn by selected residents, walk only (3.5 s)|5 × 672,000 = 3,360,000|
|8|one more ground under nearby residents, walk only (4.0 s)|768,000|
| |Total|14,668,800|

The spare 1,331,200 bytes cover one largest file, 768,000 bytes, that is leaving while its last step sounds. The first two rows cost 158,400 + 165,600 = 324,000 bytes over the network and are requested after the common sounds, so they do not delay enabling sound. On mobile, rows 7 and 8 are left out.

Processor budget on Ralph: 0.02 ms per frame on average for the player alone, 0.10 ms with 43 walking residents, and 0.50 ms in the worst frame. These are chosen as small parts of a 16.7 ms frame. Nothing was timed. Milestone 1 first records the present cost of `Sound.tick` and `Crowd.tick` in the same views.

## Milestones

```json
[
  {"title": "One step, two layers, on hard ground", "goal": "Build the contact hook, ownership, table, two-layer cue, test controls and the pipeline changes for reviewed recordings, and deliver sneakers walking on asphalt, concrete and pavers with the old recordings as fallback."},
  {"title": "Soft and loose ground", "goal": "Deliver walking on gravel, grass, leaves, mud and sand, with the tagged-row fallback and the crossing from dirt to mud."},
  {"title": "Decks, metal, tile and carpet", "goal": "Deliver walking on wood, metal plates, metal grates, tile and carpet, with the hollow sole response, stairs, bridges and room changes."},
  {"title": "Six kinds of footwear", "goal": "Deliver all eighteen sole banks for walking, the outfit mapping, uneven pairs and shoe changes, with sneakers wherever no outfit is known."},
  {"title": "Running, landing and scuffing", "goal": "Add the run, landing and scuff takes for every bank so far, the speed rule, the hard stop and turn rules and the priority between causes."},
  {"title": "Puddles, water, snow, slush and ice", "goal": "Deliver the six wet and winter banks for all four actions, the weather shares, film, water depth, cold snow and wet leaves."},
  {"title": "Residents and the Arts Quad crowd", "goal": "Give every walking resident the same steps from walk phase, including people behind the camera, with twelve near voices and four group voices."},
  {"title": "Every surface on the map within budget", "goal": "Prove all 456 combinations, every tagged row, the rights record, memory, processor and mixer limits, and the hooks used by body and weather items."}
]
```

## Acceptance checks

**Common setup.** Use the capture harness in `tools/things/capture-harness` on Ralph with `?qa`, 960 × 600. Its case fields set the world: `seed` 138, `sky` 'Clear', `wait` with game, fonts, terrain and pose, and `when`, which is `2026-06-16T12:00:00-04:00` for JUNE and `2027-01-15T09:00:00-05:00` for JANUARY. Setting `Date.now` alone does not move the game's clock. Keys go in `inputs` by tick, 60 to the second, and every key is released before the end. Outside a case, travel with `walk.go(east, south, yaw, pitch)` and wait for terrain and features. PLAYER is the game's following camera. WIDE is a harness camera with `at` and `angles` [yaw, pitch], and its field of view is fixed at 56°. Weather uses `walk.environmentQA.replacePins('surface-footstep-foley', {global: {...}})` and ends with `clearPins`. Outside milestones 6 to 8 the pin is wetness, snow and ice 0 and 19 °C.

Milestone 1 delivers `walk.foley` with `force` (ground, shares, depth, footwear, every draw), `step`, `trace`, `render`, `audit`, `fixture`, `suspend` and `resume`. Sound is on, with `walk.sound.enable(true)` after a click. The browser plays audio in real time even when the harness steps the game, so every recording comes from `render`. It plays the traced steps into an offline 48 kHz recording from a fixed microphone at a named position, independent of the player's camera. Milestone 7 adds `crowd`, which moves a stated number of selected residents at stated speeds and phases, stops their other behaviour and sets `reserved` to 0. All draws are forced to 0.5 and take cursors to 0 unless stated. Gains are read from the trace with a tolerance of 0.0005.

Trace results must pass with `fixture(true)`. Listening results need reviewed recordings and a person who has not seen the answers. Until both exist, report that part as waiting, never as passed.

|Name|East, south, yaw, pitch|Ground|WIDE: `at`, `angles`|
|---|---|---|---|
|LOT|−20, −952, −1.5708, 0.18|asphalt|[14, 34, −900], [0, 0.5239]|
|PAVERS|21, −21, 0, 0.18|pavers|[32, 13, 0], [0.4825, 0.3775]|
|GRAVEL|244, −482, 0, 0.18|gravel|[232, 15, −462], [−0.4993, 0.3448]|
|SAND|−706, −525.5, 0.4426, 0.18|sand|[−690, 23, −505], [0.6365, 0.2727]|
|LAWN|588.2, 172.3, 0, 0.18|grass|[600, 8, 185], [0.6747, 0.4800]|
|DIRT|391, 355.9, −1.4, 0.18|dirt|[383, −0.4, 360], [−1.0972, 0.1976]|
|DECK|1006.8, 473.7, −1.163, 0.18|wood, bridge deck|[1000, 4, 448], [−2.7393, 0.3213]|
|STEEL|375.8, 379.5, −2.5, 0.18|metal footbridge, `line-186`|[388, 4, 372], [2.1220, 0.4261]|
|LIBRARY|−22.71, 39.35, 1.54, 0.14|carpet, library level 2|[−19.7, 9.2, 37.9], [1.7356, 0.2147]|
|QUAD|57.8, 58.1, 1.438, 0.35|Two Row Path, Arts Quad|[57.8, 35.207, 73.1], [0, 1.1071]|

These poses come from ground-material-behaviour, audio-system and ground-surfaces, which record them as visible. They were not rerun for this spec. The map data confirms the ground named here, and no mapped building stands on the outdoor camera lines. Trees and signs were not checked. At LIBRARY wait for `walk.rooms.active.ready` and call `walk.update(0, true)`. The feet are then at 6.788 m.

1. Milestone 1, player view. At LOT in JUNE hold W for 3 s. Expect each new step number in the player's phase to give one trace row, one cue and one rise of `engine.footsteps`, all in the same frame. Turn sound off and repeat. The trace rows and `onStep` events are the same and there are no cues. Every row reads asphalt, sneakers and walk, with gain 1.6 × (0.136 + 0.012) = 0.2368, ground gain 10^(−3/20) = 0.708 and sole gain 1. No cue has the family `footsteps`.
2. Milestone 1, wide view. At PAVERS record WIDE while the player walks 6 m. In the video and sound recording each step is heard as the shoe meets the ground, within one 60 Hz frame (16.7 ms) of the phase change. Repeat with concrete forced. A listener who is told the three names assigns asphalt, concrete and pavers correctly in at least 8 of 12 shuffled clips. Chance is 4.
3. Milestone 1, variation. At LOT force 57 walking contacts 0.5 s apart, so that each is admitted. Ground takes run 1 to 8 and sole takes 1 to 7 in order. The first 56 pairs are all different and pair 57 equals pair 1, because 8 × 7 = 56.
4. Milestone 1, edge case. Take the lease with the audio service's `replace('footsteps')` before `resume` is called on our suspended service. Our service makes no cue, holds no lease, throws nothing to the game, and the old cue is also silent because the test holds its family. Release it. The old footsteps play at the next contact. Call `resume`. The next contact uses the new banks. Next block one ground file. Contacts continue on the old hard recording, marked as substituted, and none is silent. Finish the blocked file after `suspend`. Nothing plays from it.
5. Milestone 1, existing behaviour. Run the sound tests and scripts named under Interfaces, with the listed suspend and resume calls. All pass with their present expected counts, except the pipeline test, which expects five files plus the reviewed ones. Add a reviewed test delivery and build. The build succeeds and sound still enables. Then force an error inside our hook. It is reported once, the old footsteps play and the game keeps running.
6. Milestone 2, player view. In JUNE walk 3 s at each of GRAVEL, SAND, LAWN and PAVERS. Rows name gravel (from `area-176`), sand, grass and pavers, never metal at PAVERS. The ground gains are +1, −3 and −2 dB, or 1.122, 0.708 and 0.794. The soft sole bank plays on those three. Pavers have −3 dB and the hard bank.
7. Milestone 2, wide view. At GRAVEL and LAWN record WIDE for 4 s of walking. No sharp shoe click is heard on either. Force leaves and mud at LAWN and repeat. A listener matches gravel, grass, leaves, mud and sand to their names in at least 12 of 20 shuffled clips. Chance is 4.
8. Milestone 2, edge case. At DIRT force wetness 0.5, 0.7 and 0.9. Smooth gives 0, 0.5 and 1, so softness is 0, 0.25 and 0.5. The mud gains are 0, √0.25 = 0.5 and √0.5 = 0.707, and the dirt gains 1, √0.75 = 0.866 and 0.707.
9. Milestone 3, player view. Walk 3 s at DECK and STEEL. At LIBRARY, where furniture may stop the player, walk until stopped or 3 s and then make five contacts with `step` at the starting pose. Rows name wood, metalPlate and carpet. DECK reports the bridge deck, never the ground or creek below. The hollow sole plays on the first two and the soft sole on carpet.
10. Milestone 3, wide view. At STEEL record WIDE while walking the bridge, once as plate and once with metalGrate forced. The grate has separate light rattles and the plate has one ring. Tile is forced at LIBRARY for comparison and is plainly harder than carpet.
11. Milestone 3, edge case. Force contacts 0.01 m either side of the edge of `line-186` at the bridge's height, −2.55 m, then the inside point at the height of the ground hit below. Only the bridge contact inside its half width of 2.48 / 2 = 1.24 m is metal. With `step`, make two contacts at LIBRARY, one with its room and one with no room. The first reads carpet with source `room`, and the second never does. Each makes one row and one cue.
12. Milestone 4, player view. At LOT force each of the six shoes for eight steps. Sole gains are 0, +1, +1, +2, 0 and −4 dB, or 1, 1.122, 1.122, 1.259, 1 and 0.631 for sneakers, boots, dress, heels, sandals and bare.
13. Milestone 4, wide view. At PAVERS record WIDE for each shoe. In 24 shuffled clips, four of each shoe, a listener names at least 12 correctly. Chance is 4. Review dress shoes against boots, and heels against dress shoes, as separate pairs, and require at least 8 of 12 correct in each. Chance is 6.
14. Milestone 4, edge case. Register a test reader with `useShoes`. Give `step` contacts forced times, and change shoes 1 ms before, at and 1 ms after a contact. The first two contacts use the new committed shoe, the third the old. No change makes a step. Give the reader a sneaker for the left foot and a boot for the right. The two sounds alternate. Remove the reader. All contacts are sneakers.
15. Milestone 5, player view. At LOT run for 3 s, then release. Every row at 2.6 m/s or more uses a run take, and the first steps below that use walk takes. The gain is 1.6 × 0.220 = 0.3520 once the speed is 5.8 m/s. The stop makes exactly one scuff. Walk and release. There is no hard-stop scuff.
16. Milestone 5, wide view. At LAWN record WIDE for a standing jump and for a direct call of `Sound.landing` with weight 1 while standing. Each makes one landing cue. The jump reports weight 0.25 if jump-and-landing grades it soft, for 1.6 × (0.148 + 0.02725) = 0.2804. The second has gain 1.6 × 0.257 = 0.4112. There is no 97 Hz accent and no step in the air.
17. Milestone 5, edge case. Force speeds 2.29, 2.31, 2.59, 2.60, 2.59, 2.31, 2.30 and 2.29 on successive contacts. The takes are walk, walk, walk, run, run, run, walk and walk. Report a landing, pivot and step for one foot in one frame. Only the landing sounds. Two hard stops 0.59 s apart make one scuff and 0.60 s apart make two.
18. Milestone 6, player view. At LOT in JANUARY pin snow 0.05 m, wetness 0, ice 0 and −15 °C, and walk for 3 s. Rows name packedSnow with share 1, no filter and no film. Repeat at −6 °C for −3 dB and √(3000 × 12000) = 6000 Hz, and at −2 °C for −6 dB and 3000 Hz. The first squeaks and the last does not.
19. Milestone 6, wide view. At LAWN record WIDE with fresh snow, then wetness 1 on 0.05 m of snow, then ice 1 with no snow. Rows are freshSnow, slush and ice with share 1. A listener tells the three apart, and hears no lawn under any of them.
20. Milestone 6, edge case. At LOT force wetness 0.5, cover 0.5 and ice 0.5. The kept shares are ice 0.667 and asphalt 0.333 with gains 0.816 and 0.577, and film 0.5 × 0.5 × 0.5 × 0.5 = 0.0625. With only wetness 1, film is 0.5. Force depths of 0, 0.004, 0.01, 0.03, 0.05 and 0.31 m. They give asphalt; asphalt and puddle at 0.5 each; puddle; puddle and shallowWater at 0.5 each; shallowWater; and no step.
21. Milestone 7, player view. At QUAD in JUNE use `crowd` to walk 12 residents past the player at 1.4 m/s from 4 to 20 m away. Each has one trace row for every step boundary, every 0.81 / 1.4 = 0.579 s at body scale 1. Their gain is 0.2368 × 0.7 = 0.1658. Player steps remain clear over them.
22. Milestone 7, wide view. At QUAD record WIDE with 43 residents at stated phases within 32 m. Resident voices never exceed 16. Make the same recording with all 43 as separate voices and the other sounds off. Over 20 s the two differ by at most 1 dB in overall level and 2 dB in each third-octave band from 125 Hz to 8 kHz. A listener cannot pick the reduced version in more than 12 of 16 paired trials.
23. Milestone 7, edge case. Walk one resident from 10 m ahead of the camera to 25 m behind it. Trace rows continue without a gap after the body stops being posed. Then pause them, seat them, move them 1.01 m in one frame, set their phase back, and let `crowd.find` replace the list with new copies. None of these makes a sound. Two boundaries in one frame make one sound and three make none.
24. Milestone 8, player view. In JUNE walk 5 s at every pose in the table in turn, with sound on throughout. The bank changes on the first contact at each place, or is marked as substituted until it loads. No player contact is silent.
25. Milestone 8, wide view. Record WIDE at QUAD in JANUARY with snow 0.05 m, −15 °C, 43 residents and all six shoes in equal rotation. The result is separate cold steps from different places, not a steady hiss.
26. Milestone 8, whole-map check. `audit` lists 19 × 6 × 4 = 456 keys, 148 files and 888 takes, with no missing key and no `fallback` label. A Node script counts the tags of the 7,344 rows and prints the Coverage table and the 138 rows left out. It then loads each map page and resolves a point on every walked row, chosen where that row is the drawn part. No answer is undefined and none throws. It prints the answers that differ from the tag with their code, and lists rows wholly covered by later paint. Every file has an approved source and credit, measures −24 ± 1 LUFS as a set, keeps each take within 3 LU of its set and peaks at or below −2 dBTP. Composed banks are listed by name.
27. Milestone 8, edge case. Move between LOT, STEEL and LAWN 30 times, waiting for terrain and then 2 s at each, with six shoes in the crowd and changing wetness. Decoded bytes for this item never exceed 16,000,000. No sounding file is removed. After `suspend` it holds zero voices and leases and releases its files.
28. Milestone 8, hooks. Call `layer` for landing on all 19 grounds. Each returns a ground take without a sole. A reader that names metalGrate at LOT wins until removed, and one that throws leaves asphalt in place. A made-up ground name throws a `RangeError`. `onStep` gives one event per contact with sound on, off and with all 48 voices in use.
29. Performance, milestone 1 to milestone 8. The harness replaces the browser clock, so run this outside it on Ralph, with sound on. In each milestone, time this service's code with `performance.now` around its frame update for 60 s in that milestone's wide view and report the mean and the worst frame. Sum at least 1,000 frames before dividing, because the browser clock is coarse. Milestones 1 to 6 allow a mean of 0.02 ms for the player alone. Milestones 7 and 8 allow 0.10 ms with 43 residents. The worst frame is 0.50 ms or less, with all 43 forced to step in one frame. In milestone 8 time 20 groups of 30 calls of `walk.update(1/60)` at QUAD with the service on and 20 after `suspend`, in turn. The two medians per call are within 0.2 ms.

## Out of scope

- When and where feet land, stride and turning: `locomotion-gaits` and `character-animation`. Jumps and falls: `jump-and-landing`.
- Grip, wetness, material names, noise reach and particles: `ground-material-behaviour`. Being heard by others: `perception` and `noise-and-visibility-profile`.
- Placing leaves, puddles, slush, snow, ice and grates: `fallen-leaves`, `puddles-and-pooling`, `slush-and-dirty-snow`, `snow-cover-accumulation`, `ice-and-snow-footing` and `outdoor-stairs`. Deep water: `wading-and-mud`.
- Footprints: `footprints-and-tracks`. Shoe models and which shoes people own: `footwear` and `wardrobe-generator`.
- Falling bodies, clothing and gear sounds: `combat-and-body-foley`. Dropped and struck objects: `material-impact-sounds`.
- Animal feet, skates, bicycles and wheels belong to the animal, skating and vehicle audio items.
- Talking and general crowd murmur: the ambience items.
