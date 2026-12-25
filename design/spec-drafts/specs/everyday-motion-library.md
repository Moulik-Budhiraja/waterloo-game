# Library of everyday motion clips

## Summary

This item gives the game one place to author, name, retarget, vary and review the actions people do all day. Each action is a small Python score that Blender turns into named clips on the shared 17-joint rig. At run time the library fits those clips to the body that performs them. It delivers 55 action families holding 300 clips, from typing, mowing and dish washing to hugging, shovelling and texting while walking. A shared timing table gives up to 100 people doing the same action 100 different combinations of speed and phase, so no two of them stay in step. A review command renders any clip on five review bodies side by side on the asset render rig. Later items add their own families through the same folder, names and commands.

## References

All pages were opened or searched on 23 December 2026. No video was played for this spec. Timings that come from footage are the counts made by the authors of the linked sibling specs. Every other timing is either published data or marked chosen.

- [GTA V scenario list](https://pastebin.com/wSXf3B6b), 9 July 2015. It lists 151 ambient scenarios, from leaf blowing to yoga. Take the breadth.
- [GTA V animation browser, phone call idle_c](https://forge.plebmasters.de/animations/amb@world_human_stand_mobile@male@standing@call@idle_a@idle_c), undated. Names there separate a `base` clip from `idle_a`, `idle_b` and `idle_c`. Take the lettered alternatives, never the animation data.
- [Shape Shifters, Vyas and O'Sullivan](https://arxiv.org/html/2412.16151), 20 December 2024. Viewers could not tell a small crowd with all unique motions from one with two or three motions spread through it. It cites an earlier finding that three desynchronised motions are enough. Take three takes per action, and take desynchronising as essential.
- [Clone Attack, McDonnell and others](https://www.scss.tcd.ie/rachel.mcdonnell/papers/Siggraph08.pdf), 2008, read through its search summary because the file did not open. Cloned motion helped hide cloned appearance only when out of step. Take phase separation as a measured rule.
- [Unreal Engine retargeting](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-retargeting-in-unreal-engine), undated. The pelvis translation is scaled by body proportion, other bones keep the target's own lengths, and prop and hand-goal bones keep the animation's translation. Take exactly this division.
- [CCOHS shovelling](https://www.ccohs.ca/oshanswers/ergonomics/shovel.html), revised 11 January 2024. It gives about 15 scoops per minute, a throw of slightly over 1 m and a throw height of at most 1.3 m. Take 60 ÷ 15 = 4.0 s per scoop.
- [Observations on Typing from 136 Million Keystrokes](https://userinterfaces.aalto.fi/136Mkeystrokes/resources/chi-18-analysis.pdf), April 2018, read through its search summary. The mean gap between keys is 238.656 ms with a standard deviation of 111.6 ms. Take 0.24 s per key and uneven gaps.
- [Hugs follow a 3-second rule](https://www.science.org/content/article/hugs-follow-3-second-rule), 2011, read through its search summary because the page refused the request. In 188 Olympic embraces the mean was 3.17 s. Take the mean length of the hug takes.
- [Texting on a smartphone while walking](https://pmc.ncbi.nlm.nih.gov/articles/PMC10002373/), 2023, read through its search summary. Texting reduces speed, by 10 percent in some studies and 23 to 32 percent in others. Take a slower walk with the head down.
- [Movement control in the older adult](https://www.ncbi.nlm.nih.gov/books/NBK97342/), undated in the summary I read. It reports movements 30 to 60 percent longer in older adults. Take the lower end for ordinary, practised chores.
- [Character animation](character-animation.md) supplies the rig, limits, contact accuracy and layers. [Asset pipeline](asset-pipeline.md) supplies the build rules and render rig. [Furniture interactions](furniture-interactions.md) counted one Sims cooking transfer at 0.48 s to lift and 0.96 s to pour and lower, 1.44 s in all, and a 1.00 s scrub cycle. [Personality traits](personality-traits.md) counted Sims 4 open palms at 0.5 s to raise, 0.5 s to hold and 0.7 s to lower, and a 3.9 s dance.

## Player experience

I walk past the terrace and see four students typing. One is in a burst, one has stopped to read, one stretches her fingers and one leans closer. I never catch their hands bouncing together. Further on a man pushes a mower with his arms braced and his weight behind the handle. An older neighbour clears her drive. She bends, lifts, turns and throws, then takes a moment. Her grandson uses the same shovel with a wider stance and a bigger swing. Two friends meet, step in, hug and let go together. A student walks by with his head down and both thumbs moving, a little slower than everyone else.

In the good version each action has a start, a rhythm, small interruptions and an ending. Hands stay on the tool. Feet stay on the floor. Knees and hips do the work when something is low. If I bump someone they stop at once from the pose they were in.

In the bad version ten typists share one sine wave, a shoveller bends only at the waist, a child's hands float above the sink, and a hug passes through both chests.

## Behaviour and numbers

### What exists and what changes

The current `studyPose` in `src/study-terrace.ts` taps at 19 radians per second on the right and 16 on the left. It takes no person seed. `src/crowd.ts` does offset each person's time by (ID mod 71) × 1.9643 s, but this hardly helps. The nine terrace seats have IDs 190000 to 190008, so each differs from the next by one step. One step is 1.9643 × 16 ÷ 2π = 5.002 left-hand taps and 1.9643 × 19 ÷ 2π = 5.940 right-hand taps. The left hands of any two terrace typists are therefore within 8 × 0.002 = 0.016 of a tap of each other. Only the reading pause, at 0.93 radians per second, separates them.

| Current code | Decision |
|---|---|
| `studyPose` typing branch | Replace with `type-keyboard`. Keep the reading branch, tabletop height and seats. |
| Dish washing in `HomeLife.update` (`src/home-life.ts`), which writes Spine, Head, both arms and the `WashPlate` and `Sponge` positions | Replace with `wash-dishes`. Keep the hours, sink position and dish models. The plate and sponge follow the clip's prop tracks. |
| Mower `reach` calls in `YardLife.update` (`src/yard-life.ts`), and the Spine and Head writes that both yard chores share | Replace with `push-mower`. Keep the path, 0.81 m/s travel, tool model and season rules. |
| Car sponge `reach` call and the sponge's own circular movement in `YardLife.update` | Replace with `wash-car`. Keep the stance beside the car and the pad 0.045 ± 0.01 m from its side. `tests/yard-life.test.mjs` measures this as 0.245 m because its ray starts 0.2 m behind the pad. |
| Party dancing in `HomeLife` | Keep until music-and-dancing migrates it. |
| Procedural actions in `src/gestures.ts` | Keep until each action's owner migrates it. The shipped player wave lasts 1.62 s and stays as it is. Take a of the library's `wave` is 49 keys, the nearest whole number. |
| `studyPose` callers | The only caller is `Person.pose` in `src/people.ts`, which runs it after the layers. After the change it calls `studyPose` for reading only. A typist whose clip is not ready rests still palms on the keys. |

Delete the replaced lines in the same change.

Layers are applied inside `Person.pose`. Several other pieces of code write bones after it and would overwrite a clip. They are the three replaced functions above, `reactionPose` in `src/encounters.ts`, the look-at turn and greeting wave in `src/crowd.ts`, and `Life.pose` for the player. Mood posture (`crowd.mood.pose`) and trait gestures (`crowd.tell`) also run after it, but already leave joints held by a layer alone. In milestone 4 make the look-at turn and greeting wave ask `owns(body, joint)` first and do the same. `reactionPose` keeps its priority, so its caller in `Crowd.tick` stops the performance before calling it. `Life.pose` writes slides, an aisle seat, swimming, climbing, an open book, a card tap and its own gestures. Refuse a player performance while any of those is active, and stop it when one begins.

### Names and files

A family has a lower-case hyphenated ID made of a verb and an object, such as `wash-dishes`. The clip ID adds a part and usually a take letter.

- A repeating family has six clips: `enter`, `loop-a`, `loop-b`, `loop-c`, `break-a` and `exit`. An example is `wash-dishes-loop-b`.
- A single action has three clips: `once-a`, `once-b` and `once-c`.
- A paired action has six clips: `lead-a` to `lead-c` and `follow-a` to `follow-c`.

A family ID must not end in one of those part names, must be unique, and must be at most 32 characters (chosen so that names fit on a review sheet). Later items may add `loop-d` onward and `break-b` onward. An ID is never reused for a different action, because saved activities may refer to it.

Sources live in `tools/things/everyday-motion-library/FAMILY/score.py` with a `score.json` beside it. Exports are `public/assets/things/everyday-motion-library/FAMILY.glb`, `FAMILY.json` and one `index.json`. Blender 5.3.1, the version the asset pipeline requires, builds them.

The pipeline's catalogue audit reports any GLB in `public/` without exactly one owner. A family has no mesh or `manifest.json`, so it cannot join as a published model. Add each family GLB to the `loose` map in `tools/things/asset-pipeline/rebuild.mjs` with its script. The audit's `conformance.mjs` throws on a file without a `meshes` list, and passes one with an empty list. Milestone 1 adds a rule for motion files there before its first export enters `public/`.

### How a clip is authored

A score never keyframes elbows and knees by hand. It describes the pelvis path, the spine and head curves, the hand goals and the foot marks. The build solves the arms and legs, then bakes everything at 30 keys per second. Thirty matches the `samples` function in the pipeline's `review.mjs` and is enough for the fastest wanted movement, a 0.24 s key press, which gets 0.24 × 30 = 7.2 key intervals.

Each hand goal and each prop track names one reference frame.

| Frame | Meaning | Example |
|---|---|---|
| `body` | Scales with the actor | wave, shrug |
| `surface` | Origin on a worktop, in unscaled metres | typing, chopping |
| `floor` | Origin on the floor at the actor, in unscaled metres | shovelling, weeding |
| `prop` | Relative to a held or pushed tool, in unscaled metres | mower handle, plate |
| `partner` | Relative to the other body's named socket | hug, handshake |
| `face` | Relative to the eyes or mouth socket | tooth brushing, phone call |

Every repeating clip begins and ends in the family's one home pose. The `enter` clip ends there and `exit` begins there. That lets any loop follow any other loop. At each join allow at most 0.002 m of hand or foot difference, 0.01 rad of joint difference and 0.5 rad/s of angular speed difference. The first limit is the character item's sole tolerance. The other two are chosen because at 60 frames per second a 0.5 rad/s step changes the pose by only 0.0083 rad in the next frame.

A beat is one visible repeat, such as one scoop or one rub. A family's beat length P is a whole number of keys and at least 24 keys, which is 0.8 s. The minimum is chosen so that one tenth of a beat is 0.08 s, or nearly five displayed frames, and the difference between two people is visible. Faster details sit inside a beat. One typing beat is 72 keys, or 2.4 s, and contains ten key presses because 10 × 0.24 = 2.4.

The three loop takes of a family have the same number of beats. Their beat marks may move by at most 0.02 of a beat from an even grid. A `break` lasts a whole number of beats. A break is a natural interruption such as wiping a brow, checking a plate or flexing the fingers.

Seeds inside a score come from FNV-1a of `family/clip`, so a rebuild gives the same uneven gaps. A build has no clock, network or unseeded random input.

### File contents

Store rotations as normalized signed 16-bit quaternions and translations as 32-bit floats. One key uses 17 × 8 = 136 bytes for joints, 12 for the hips offset and 2 × (12 + 8) = 40 for two hand goals. That is 188 bytes, or 5,640 bytes per second at 30 keys. A family may hold at most 60 s of clips, so its motion is at most 338,400 bytes. The limit for a family GLB with its manifest is 400,000 bytes, leaving 61,600 for foot marks, prop tracks and names. The whole set may use at most 12,000,000 bytes (chosen, not measured). The loop takes in Coverage hold 38,352 keys, or 38,352 × 188 = 7,210,176 bytes. The single and paired clips, entries, breaks, exits and prop tracks share the rest. Drop a track whose value never changes. Milestone 3 reports the real bytes of its first families.

The rounding error of a 16-bit component is at most 0.5 ÷ 32,767 = 0.0000153. Even a quaternion error of four such components turns a joint by about 2 × 0.0000305 = 0.000061 rad. Over a 0.63 m arm this is 0.00004 m, far below the 0.005 m grip tolerance.

The manifest lists the family, kind, mask, posture, reference frames, P, beats, duration in seconds, handedness, allowed ages, markers in seconds, props, source digest and output digest. Marker names are fixed: `beat`, `contact`, `release`, `load`, `effect`, `step-l`, `step-r` and `end`. An activity uses `effect` for the moment a dish becomes clean or snow leaves the blade.

### Fitting to a body

The library compiles a clip for one body before first use and keeps the result.

1. Apply rotations with the character item's `retarget` rule from the source rest pose.
2. Scale the hips offset by the ratio of the target leg length to the source leg length. A 0.42 m crouch on the source becomes 0.42 × 0.731 = 0.307 m on a child whose legs are 0.731 as long.
3. Place `body` and `face` goals by the target's own arm length and sockets. Leave the other goals in metres.
4. Raise the elbow pole so the forearm stays at least 0.02 m from the measured trunk (chosen to prevent sleeves touching).
5. Solve both arms and both legs at every key inside the character item's limits of 2.62 rad at the elbow and 2.79 rad at the knee.
6. Store rotations, hips offset, foot marks and prop tracks at the original key times.

For a surface or prop action, the owner asks `stand` where the feet should go. Let L be the length from shoulder to palm, h the height of the shoulder above the goal, and d the horizontal distance from shoulder to goal, including any sideways part. For two hands use the farther goal. Use 0.90 L as the comfortable reach (chosen so the elbow is visibly bent). Then d = √((0.90 L)² − h²).

| Body | L (m) | h (m) for a goal 1.02 m high | 0.90 L (m) | d (m) |
|---|---:|---:|---:|---:|
| Source adult, shoulder 1.464 m | 0.629 | 0.444 | 0.566 | 0.351 |
| Child review body, shoulder 1.070 m | 0.460 | 0.050 | 0.414 | 0.411 |
| Goal level with the shoulder | L | 0 | 0.90 L | 0.90 L |
| Goal 0.90 L above or below | L | 0.90 L | 0.90 L | 0 |

The adult L is the shipped shoulder height 1.464 minus the wrist height 0.892, plus the 0.057 m palm offset. The build must measure L and the leg ratio from the bound skeleton, because the numbers here come from the character item's published heights. When the goal is more than 0.90 L below the shoulder, first add up to 0.35 rad of forward lean and then up to 0.10 m of extra crouch (both chosen as the most that still reads as the same action). Both lower the shoulder, so they cannot help with a high goal. If the goal is more than 0.90 L above the shoulder, or still out of reach below it, refuse with `unreachable`. The owner can offer a step stool or another action. Never stretch an arm.

At run time the live contact targets make the last correction through `fitContact`, with its limits of 0.005 m and 0.05236 rad.

### Age and build

The caller passes both values. Age is the whole number in `residents.get(id).age` from the resident model. That model gives generated school residents ages 5 to 17 and other generated residents 18 to 65, so older actors come from the town's households or from fixtures. No build field exists today. [Human body generator](human-body-generator.md) plans the five build labels, and until it ships every live person is `medium`. Street bodies also have adult proportions at every age today. Children's and broad bodies in the checks are therefore review fixtures.

Speed changes in whole rungs. The speed for rung n is 1.02ⁿ. Using rungs keeps any two people either exactly equal in speed or at least 2 percent apart.

| Person | Rungs | Speed factor | Size of free movement | Extra trunk flexion (rad) | Gap between breaks |
|---|---:|---:|---:|---:|---|
| 6 to 11 years | +3 | 1.061 | 1.10 | 0 | 1 loop |
| 12 to 17 years | +1 | 1.020 | 1.05 | 0 | 1 or 2 loops |
| 18 to 59 years | 0 | 1.000 | 1.00 | 0 | 1 to 3 loops |
| 60 to 74 years | −6 | 0.888 | 0.92 | 0.05 | 1 or 2 loops |
| 75 years and over | −13 | 0.773 | 0.85 | 0.10 | 1 loop |
| Broad build, in addition | −1 | 0.980 | 1.00 | 0 | unchanged |
| Full build, in addition | −2 | 0.961 | 0.95 | 0 | unchanged |

The oldest factor makes an action 1 ÷ 0.773 = 1.294 times as long, just under the 30 percent end of the published range, because these are familiar chores. The other rows are chosen steps between those ends. Limb strength, illness and mood belong to their own items, which may pass an extra whole number of rungs from −3 to +3.

"Free movement" means spine, head and `body` goals. It never changes a goal on a tool, a surface or a partner. Under 6 years, which includes a generated five-year-old, play only a family whose manifest allows it and otherwise refuse with `age`. The children item supplies those families.

The final rung is own offset + age + build + owner, where own offset is −5 to +4. The slowest case is −5 − 13 − 2 − 3 = −23, a factor of 0.634. The fastest is 4 + 3 + 0 + 3 = 10, a factor of 1.219. Reject anything outside −23 to 10. The fastest beat allowed is 0.8 ÷ 1.219 = 0.656 s.

From the character seed also derive the first take, a free movement factor from 0.92 to 1.08, and left-handedness for one person in ten. These two ranges are chosen, the first to stay inside the arm gain range already used by the character item. Mirroring swaps left and right tracks and reflects lateral goals. It is disabled when the prop or surface has a fixed side.

### Keeping a hundred people out of step

Every family has a table of cells. A cell is a rung and one of ten phases. Its beat phase at game time t is

`phase = fraction(t × 1.02ⁿ ÷ P + j ÷ 10)`, with j from 0 to 9.

Here t is one clock for everyone, the player walker's `elapsed` in seconds, which the feature host passes as `elapsed`. It is not the actor's pose clock. The crowd adds (ID mod 71) × 1.9643 s to that clock, `YardLife` adds the home ID mod 17, and party guests add 1.74 s each. A layer runs on the actor's pose clock, so the library stores the difference when a performance starts and converts between the two. If the difference later changes, stop and start again.

A person has 10 own offsets and 10 phases, so 100 possible cells. If fewer than 100 others in the same area are doing the action, at least one of the person's 100 cells is free. No cell is given twice until then. An area is everyone within 60 m of the person, chosen to sit just inside the 65 m at which `YardLife` shows its workers. If two moving people with equal cells come within 60 m, the one who started later takes a free cell after the next break, waiting for it in the home pose.

When a person is ready to start, take the free cell whose next beat arrives soonest, breaking a tie by lower rung and then lower phase. With an empty table the wait is at most a tenth of a beat. For shovelling at the slowest adult rung this is 0.1 × 4.0 ÷ 0.906 = 0.44 s. With one free cell it can approach one beat, 4.42 s. Use the wait by slowing `enter` by at most 25 percent and spending the rest in the home pose with breathing. An actor who was already busy when the player arrived starts inside the loop at the cell's phase, with no entry.

Two people are "in step" when their beat marks stay within 0.05 of a beat of each other for 12 beats in a row. The table makes that impossible.

- Same rung: the phases differ by at least 0.10. Two uneven beat marks can close this by 0.04. The gap stays at least 0.06, which is more than 0.05.
- Neighbouring rungs: over 11 intervals the gap changes by 11 × (1 − 1 ÷ 1.02) = 0.216 of a beat. Uneven marks can hide 0.08, leaving 0.136. Staying within ±0.05 allows a change of only 0.10.
- Rungs further apart drift faster.

With all 100 adult cells in use, each of the ten rungs always has exactly one person in each tenth of a beat.

Loops and breaks keep phase because they contain whole beats. A person chooses the next loop from the takes other than the one that just ended. Within 8 m, avoid the take already used by the nearest person when a choice remains.

The table applies to repeating families. When a single action starts within 0.25 s and 8 m of the same action by someone else, use another take and delay it by 0.10 to 0.25 s from the seed. An owner can pass `together: true` for a toast or a team cheer. Person 101 shares the cell whose holder is farthest away. The report counts such a share, and the promise is limited to 100 people.

Walking actions put this rhythm on the upper body only. The route owner still controls speed, stride and support times, as the character item requires.

### The six named actions

All splits below are fractions of a beat and are chosen unless the reference column names a source.

| Action | P | Sequence | Source for the pace |
|---|---:|---|---|
| Typing | 2.4 s | Ten uneven key presses, four to six on each hand, wrists still, a glance down in take b, a 1.0 s reading pause in take c | Typing study |
| Mowing | 2.0 s | Palms on a bar 0.97 m high, 0.133 m each side, 0.30 m ahead. The trunk leans 0.12 rad. Shoulders press on alternate halves. | Current handle position and lean |
| Dish washing | 1.267 s | Four small circles across a plate and one turn of the plate every fourth beat. The break lifts it to look. | Current 5 rad/s rub, 2π ÷ 5 = 1.257 s, rounded to 38 keys |
| Shovelling | 4.0 s | 0 to 0.22 push in, to 0.42 bend and lift, to 0.52 turn and throw 1.1 m at no more than 1.3 m high, to 0.80 return, then settle | CCOHS |
| Texting while walking | 2.0 s | Phone 0.30 m from the eyes and 0.25 m below them, head down 0.45 rad, six to eight uneven thumb taps shown by wrist movement, one look up in each break | Chosen |
| Hugging | once | 0.5 s to step in and reach, contact for 2.3, 3.2 or 4.0 s, 0.4 s to release | Mean contact 9.5 ÷ 3 = 3.17 s |

When the library starts `text-walking`, advise the route owner to use 0.80 of its normal speed. This is a chosen value inside the reported 10 to 32 percent reduction. No route owner accepts such advice today. The crowd's walkers therefore keep their speed until state-driven-gaits or their route owner reads it. If the owner declines, the arms and head still play.

The library never moves a root, so a hug starts with the caller. `stand` on a prepared pair returns the distance between the two roots, and the caller brings the bodies there, facing each other, before `performPair`. The 0.5 s step is a weight shift and foot mark inside that spacing. The distance leaves a gap of 0 to 0.02 m between the measured front of each trunk. For two trunks that are 0.14 m deep in front of their roots, the distance is 0.28 to 0.30 m. Heads pass on opposite sides. The taller person bends at the hips and knees until the shoulder heights differ by at most 0.15 m, within the lean and crouch limits above. If they cannot, choose a handshake. The caller also stops the two from being pushed apart while the pair holds, because `separateContacts` in `src/crowd.ts` moves the player out to 0.69 m from an ordinary standing resident. Until social-gestures-and-greetings delivers that in play, only the court fixture can show a hug.

## States and edge cases

A performance moves through `loading`, `ready`, `entering`, `looping`, `leaving` and `ended`. Breaks count as looping. A single action goes from `ready` to `playing` to `ended`.

- **One layer per performance.** The current layer code wraps time before it calls an envelope, and it fires every passed marker when a start lies in the past. Therefore play one non-looping layer whose sample function owns the whole entry, loop, break and exit timeline. Emit library markers from the performance's own cursor. The layer has no markers, and the envelope receives unwrapped time. `playLayer` refuses an infinite duration, so give a repeating performance 86,400 s (chosen, longer than any session of one chore) and call `stopLayer` when `exit` ends. `setTargets` stops a layer that loses a side. A two-handed performance therefore keeps one target per hand from start to end, and each target's `current` follows the clip between contacts.
- **Ending without a jump.** A layer that finishes by itself gets no fade, and neither do the causes `physical` and `release`. `exit` must therefore end exactly on the actor's base pose.
- **Low poses.** Current layers rotate joints but cannot move the hips. Milestone 1 adds an optional hips offset to the clip and to the layer's fade, plus foot marks that `Feet.fit` uses instead of its fixed 0.109 m stance while the layer owns the legs. A free foot, such as a kneeling toe, is not flattened. With neither field present, the old result must be identical. `Feet.fit` runs only for the activity `walk`, and not on the study terrace or treaded stairs. A full-body family therefore needs a caller that poses the actor with `walk`. On any other activity refuse it with `occupied`, and allow only U families.
- **Fingers.** The shipped hands are rigid. Clips show typing through the wrist and palm. Finger tracks are optional names in the manifest, ignored by a body without those joints and never placed in the mask.
- **Normal ending.** `leave` blends from the current pose into `exit` over 0.30 s, the reach time used by [work-task-kit](work-task-kit.md). It does not wait for the loop to end.
- **Interruption.** Movement input, a collision, a scare or a fall ends the performance. Release contacts at once and use the existing 0.10 s return. The effect happens only if its marker has passed. A second request can start on the next frame. Only a fall does this today, because `revoke` stops every layer when physics takes the body. Nothing tells a layer about the other three. Milestone 1 gives its fixture a movement test. Milestone 4 makes `Crowd.tick` call `stop` before `reactionPose`, and the player's caller calls it on the first movement input.
- **Floor poses.** The 0.10 s return blends rotations only and would throw a person up from a push-up. For a family with a floor posture, `stop` releases contacts and effects at once. It then plays `exit` unless physics or a recovery layer has taken the body.
- **People leaving view.** The crowd returns an unused body with `releaseRig`, and travel calls `resetTravel`. Both clear the layers without a fade. The performance ends with cause `release` and gives back its cell. An off-screen crowd body more than 17 m away can go unposed for a while. Its performance resumes at the present time under the sampling-gap rule below.
- **Refusal.** If a stronger layer holds the joints, return the layer's reason and leave the person as they were. Return `loading`, `unreachable`, `age`, `no-body`, `unknown`, `occupied` or the layer's own reason, such as `invalid targets`. An unknown family, a wrong kind or a missing hand target is always a visible refusal and never a silent nothing. Do not queue without the owner asking.
- **Partial body.** A one-handed family leaves the other arm for a cup or bag. If a needed hand is busy, the owner may request a manifest-approved one-hand mask, otherwise the call is refused.
- **Lost target.** If a tool or surface moves, update the target. If it disappears, stop with cause `missing`, keep the prop with its owner and emit no later effect.
- **Pairs.** Prepare both bodies before starting either. Use `pairBodies`, which needs equal starts, kind `paired` and at least one hand target on each side. It returns nothing on failure and gives no reason, so check each condition first and return a named refusal. Equal starts mean both bodies must use one pose clock. If one is missing, unreachable or occupied, start neither. If either person stops, both release on the same tick. A result that arrives after a cancel is discarded by generation number.
- **Load failure.** Keep the ordinary idle pose and show props at rest. Retry after 10 s, at most three times (chosen to avoid constant requests), then report the family once. Never show a bind pose. Fetch nothing in the Thing's `setup`. The feature host releases every feature and the map fails to open if one `setup` throws or rejects, so load inside `prepare` and catch errors there. An exception in `update` removes this feature and its dependents for the session. Catch errors for each performance and stop only that one.
- **Pause, reload and travel.** Paused time does not advance. On reload the activity owner requests the family again and the person joins in the loop. Performance state is not saved, and the shared clock starts again, so cells are given out afresh. Court fixtures also vanish on reload and must be set up again. A time jump emits no missed markers.
- **Sampling gaps.** After a gap of at most 0.25 s, emit each crossed marker once and in order. After a longer gap, jump to the present and emit none, except that the owner can ask for the current state.
- **A changed body.** A new body generation cancels the old compile and stops the layer. The owner restarts with the new body.
- **Player.** The player's body uses the same calls, subject to the `Life.pose` rule above. The library never moves the root or the camera.

## Interfaces

Code goes in `src/things/everyday-motion-library/`, and its Thing requires `character-animation` and `asset-pipeline`. The service offers these calls.

```ts
type Who = {age?: number, build?: 'slight'|'narrow'|'medium'|'broad'|'full', rungs?: number}
type Work = {surface?: Matrix4, props?: Record<string, Matrix4>, targets?: Target[], fixedSide?: boolean}
families(): readonly Family[]
prepare(body: Body, family: string, who: Who, work: Work, signal: AbortSignal): Promise<Ready>
stand(ready: Ready, partner?: Ready): {distance: number, lean: number, crouch: number} | {refusal: string}
perform(ready: Ready, options: {time: number, kind: 'held'|'gesture'|'personal', join?: boolean,
  hands?: 'both'|'L'|'R', together?: boolean, onMark?(name: string, time: number, beat: number): void}): Performance | {refusal: string}
performPair(lead: Ready, follow: Ready, options: {time: number}): [Performance, Performance] | {refusal: string}
// Performance: state, clip, beat, cell, prop(name), retarget(work), leave(time), stop(cause, time)
report(): {cells: Cell[], shared: number, bytes: number, compiled: number}
```

`Body`, `Target` and `playLayer` are the character item's existing types and function. The caller supplies each target's collision sweep, because `fitContact` treats a missing sweep as a missing target. Missing age means 30 years and missing build means medium, chosen as the source body. `time` is in seconds on the actor's own pose clock. `distance` is in metres and `lean` in radians.

Another Thing reaches the service with `ctx.get` after listing `everyday-motion-library` in `requires`. `Crowd`, `YardLife` and `HomeLife` are built in `src/main.ts` before the host and have no `ctx`. Export a `WeakMap` keyed by the scene, in the way `courts` in the character item is keyed by the avatar, and let those three look the service up on each update. An empty result means the still or idle fallback. Call each `onMark` listener inside its own `try`, and do no loading or saving there, because it runs during the frame.

This item makes two additive changes in `src/things/character-animation/`: `clip.offset(t)` in `layers.ts` and `feet.stance` in `feet.ts`. The 0.10 s fade must carry the hips offset too. That folder's owner keeps both afterward, and its `rig.test.mjs` and `owners.ts`, which replays the home, yard, reading and typing poses, change with them.

These existing tests assert the old motions. Milestone 4 must supply them with a loaded library and keep their limits: `tests/home-life.test.mjs` (hands within 0.025 m of plate and sponge), `tests/yard-life.test.mjs` (hands within 0.04 m of the mower and 0.10 m of the sponge), and `tests/study-terrace.test.mjs` (palm, sleeve and screen clearances). `tests/environment-state.test.mjs` and `src/things/exposure-and-tonemapping/qa.ts` also build `YardLife`. Rendering, including [crowd-rendering](crowd-rendering.md), reads the final pose after layers and needs no separate clip path.

Commands use `node tools/things/everyday-motion-library/motion.mjs` with `build FAMILY`, `check [FAMILY]`, `review FAMILY [--against DIGEST]`, `sheet` and `catalogue`. Every command takes `--out DIR`, a new folder outside the source tree, and only `build FAMILY --out DIR --publish` changes `public/`. These are the pipeline's own rules. They use its exit codes of 0, 1, 2 and 130, staged output and two clean builds. The commands must be separate because the existing asset check requires mesh parts and mesh levels, and its renderer makes a still turntable of one model only.

Write a new `rig.py` in this item's tool folder. The pipeline's `rig.py` is a script that runs from top to bottom and cannot be imported, and editing it would break replays of old reviews, which compare its digest. Copy its settings: 0.18 grey floor, world light 0.25, the same three area lights, orthographic camera, Cycles on the CPU at 32 samples, seed 37, no denoising. Its lights and view width scale with the subject's radius R. Use one R for the whole row, measured from the tallest body.

| Dependent | What it takes from here |
|---|---|
| smoking-and-vaping | `face` goals, `effect` for lighting and flicking, new families |
| children-and-toddlers | The age field, body fitting, and families that allow ages under 6 |
| elderly-bodies-and-gait | The two older rows and the staged `enter` and `exit` structure |
| state-driven-gaits | Upper-body clips over a gait, owner rungs, `text-walking` |
| phone-use-behaviours | `text-standing`, `text-walking`, `phone-call`, `take-selfie` |
| social-gestures-and-greetings | Paired clips, `wave`, `nod`, `shrug`, `point`, `laugh`, `talk-gesture` |
| exercise-and-fitness-actions | `push-ups`, `squats`, `stretch-standing`, `yoga-flow`, floor contacts |
| park-recreation-actions | `throw-underhand`, `strum-guitar`, `read-book`, the pair calls |
| winter-recreation-actions | `floor` goals, foot marks, `throw-underhand`, `shovel-snow` |
| ball-and-court-sports-actions | `effect` markers, prop tracks, single-action takes |
| personal-care-actions | `brush-teeth`, `wash-hands`, `comb-hair`, `tie-shoes` |
| household-chore-actions | The kitchen and cleaning families |
| yard-and-driveway-work | The yard families |
| hobbies-and-quiet-pastimes | `sketch`, `knit`, `fish-bank`, `read-book`, `strum-guitar` |
| music-and-dancing | `strum-guitar`, `dance-step`, `applaud`, `together`, and P from a song's tempo in a new family |

## Coverage

Beat is in keys at 30 per second. "Loop" is the number of beats in each of three takes. U marks an upper-body clip over another pose, F marks a full body.

| Group | Repeating families: beat × loop |
|---|---|
| Desk and phone | `type-keyboard` 72 × 4 U; `write-notes` 60 × 5 U; `use-mouse` 75 × 4 U; `read-book` 120 × 3 U; `text-standing` 60 × 5 U; `text-walking` 60 × 5 U; `phone-call` 90 × 4 U |
| Kitchen | `wash-dishes` 38 × 8 F; `dry-dishes` 45 × 6 F; `chop-food` 36 × 8 F; `stir-pot` 43 × 8 F; `wipe-surface` 40 × 7 F |
| Cleaning | `sweep-floor` 54 × 5 F; `mop-floor` 60 × 5 F; `vacuum-floor` 66 × 5 F; `iron-clothes` 75 × 4 F; `fold-laundry` 150 × 2 F; `make-bed` 120 × 3 F |
| Personal care | `brush-teeth` 30 × 10 U; `wash-hands` 30 × 10 F; `comb-hair` 48 × 6 U |
| Yard | `push-mower` 60 × 5 U; `shovel-snow` 120 × 3 F; `rake-leaves` 66 × 5 F; `dig-soil` 120 × 3 F; `water-plants` 90 × 4 F; `pull-weeds` 75 × 4 F; `wash-car` 50 × 6 F; `trim-hedge` 45 × 6 F |
| Exercise | `push-ups` 60 × 5 F; `squats` 75 × 4 F; `stretch-standing` 120 × 3 F; `yoga-flow` 240 × 2 F |
| Social | `applaud` 24 × 12 U; `talk-gesture` 72 × 4 U; `cheer` 40 × 7 F |
| Pastimes | `strum-guitar` 32 × 9 U; `knit` 36 × 8 U; `fish-bank` 150 × 2 F; `sketch` 60 × 5 U; `dance-step` 58 × 5 F |

This is 7 + 5 + 6 + 3 + 8 + 4 + 3 + 5 = 41 repeating families and 41 × 6 = 246 clips. `wash-hands` uses the counted 1.00 s scrub cycle, or 30 keys. `stir-pot` has no counted cycle. Its 43 keys, 1.433 s, are chosen close to the 1.44 s cooking transfer. `wash-car` uses the current 3.8 rad/s circle, 1.653 s, rounded to 50 keys. `dance-step` uses half of the counted 3.9 s dance, rounded down to 58 keys. `applaud` has two claps per beat. Beats without a named source are chosen from the size of the movement.

One take of every loop adds up to 2,208 + 1,486 + 1,860 + 888 + 2,580 + 1,440 + 856 + 1,466 = 12,784 keys in table order, so three takes hold 38,352. The longest family is `yoga-flow`. Its loops take 3 × 480 ÷ 30 = 48 s and its shortest break is one beat of 8 s, which leaves 4 s for `enter` and `exit` together under the 60 s limit.

| Group | Single actions: take a length in keys |
|---|---|
| Phone and dress | `take-selfie` 120; `tie-shoes` 240 |
| Gesture | `wave` 49; `nod` 24; `shrug` 36; `point` 45; `laugh` 72; `sneeze` 45 |
| Objects | `pick-up-floor` 54; `throw-underhand` 36 |

These 10 families hold 10 × 3 = 30 clips. The shipped wave gives 1.62 × 30 = 48.6 keys. The rest are chosen. Takes b and c differ from a by 5 to 15 percent in length and also in path.

| Paired action | Contact in takes a, b and c |
|---|---|
| `hug` | 69, 96 and 120 keys |
| `handshake` | 45, 60 and 75 keys |
| `high-five` | 3, 4 and 5 keys |
| `fist-bump` | 6, 8 and 10 keys |

These 4 families hold 4 × 6 = 24 clips. Handshake, high-five and fist-bump lengths are chosen. The total is 41 + 10 + 4 = 55 families and 246 + 30 + 24 = 300 clips.

A repeating family must differ between takes. Across the three loops, at least one hand path must differ by 0.03 m or the trunk by 0.08 rad at the same beat phase. This minimum is chosen.

## Art direction

The style follows the existing Waterloo residents: natural proportions, clear silhouettes and restrained acting. Movements begin in the feet, hips or trunk and arrive at the hand. Show effort through bent knees, a planted foot and a settling shoulder.

At 10 m each family should be readable without its prop. Shovelling shows a deep bend and a turn. Sweeping stays upright with short side pulls. Mopping has longer figure-eight pulls. Texting has a dropped head and close elbows, while a phone call has one raised elbow.

On review sheets put five bodies in one row in this order: medium adult 1.75 m, child 1.28 m, broad adult 1.80 m, slight older adult 1.62 m and full adult 1.70 m. Heights are chosen to span the common reach problems. A script makes these grey review bodies from the student rig by changing segment lengths and girth. They are fixtures and are never shipped. Use plain boxes and cylinders for missing props, coloured mid blue so they cannot be mistaken for final art.

A review shows takes a, b and c as three rows, from the front and the right side, with clip name, time in seconds and beat phase printed under each image. For three takes of 305 images in two views this is 1,830 row images. No render time has been measured. Milestone 2 must time one row and print the estimate before a full review starts. `sheet` renders only eight beat phases per take for quick checks. A comparison with an older digest aligns clips by fraction of duration and prints both times. Do not trace, extract or import animation from a game.

## Milestones

```json
[
  {"title":"One dish-washing action from score to resident","goal":"Build wash-dishes and pick-up-floor from scores with a first build command, add the hips offset, foot marks and court fixture, and play them with correct contacts, breaks, ending and interruption on one resident."},
  {"title":"Side-by-side motion review","goal":"Deliver build, check, review, sheet and comparison commands with five review bodies on the asset render rig, including clear failures and repeatable output."},
  {"title":"Many people, ages and builds out of step","goal":"Add type-keyboard, age and build treatment, handedness, takes, the cell table and the test hall, so 100 typists never move in step."},
  {"title":"All six named actions in the world","goal":"Add mowing, shovelling, texting while walking and hugging, replace the current typing, dish, mower and car-washing motions in their real places, and connect the crowd and player interruptions."},
  {"title":"Indoor, personal and social families","goal":"Complete the desk, phone, kitchen, cleaning, personal care, social and paired families, each fitted to every review body."},
  {"title":"Yard, exercise and pastime families","goal":"Complete the remaining families for 55 families and 300 clips, prove every dependent hook, and meet the size and frame-time limits."}
]
```

## Acceptance checks

These checks come from source code, published data and arithmetic. None has been run, because nothing here is built. The places and cameras at Q, the terrace, the yards and the kitchen were opened in the game at d59661e5.

**Common setup Q.** Milestone 1 delivers `node tools/things/everyday-motion-library/court.mjs --case N --out DIR` and its browser adapter, modelled on `tools/things/character-animation/court.mjs`. Neither exists now. The adapter's `play`, `mark` and `trace` arrive in milestone 1, and `cell` and `hall` in milestone 3. It forces inputs and never changes the pose after evaluation. Use Chrome with Metal at 1440 × 900, pixel ratio 1, `?qa` on 127.0.0.1, a page clock fixed at 2026-10-06T17:00:00Z, stubbed `/conditions` and random seed 37. Wait for `window.walk`, `body.ready`, loading opacity 0 and the named family's ready event. Freeze, then call `waterloo.set` with Clear and minute 780, because the page clock alone does not set the game minute. Go to 17.65 m east, 66.70 m south, yaw 2.45 and pitch 0.38. The ground is 5.6905 m high. Step at 60 ticks per second.

Alex is the adapter's name for a resident made with `crowd.createBody(crowd.models[0], 0)`. He is not in `crowd.selected`. Straight ahead, the player's body would hide him from C. Place him 1.0 m ahead and 1.2 m to the left, at 17.936 m east and 68.236 m south, with heading 0.879, so C sees him in profile. A plain blue worktop 0.6 m wide, 0.5 m deep and 0.90 m high stands in front of him at the distance given by `stand`.

C is the ordinary chase camera, measured by the character item at (20.522507, 8.869464, 63.230860). W, at (24.5, 10, 70), and S, at (15.63, 7.05, 66.32), are recording cameras that look at Alex at heights 6.5 and 6.7 m. S sees his front from 3 m. S2, for pairs, is at (14.3, 7.05, 64.5) looking at (17.43, 6.7, 66.97). Recording cameras use a 55 degree vertical field of view. The adapter stops with an error if `phys.blocked` or `phys.wet` is true at a standing place.

**Common setup H.** Milestone 3 delivers it. The adapter poses these bodies, not the crowd, and advances the player's `elapsed` as the existing `bodyLabs` branch in `src/main.ts` does. `hall(family, count)` makes a separate flat floor at height 200 m centred at 0 m east and 0 m south, with Clear weather at minute 780. For 100 people use columns and rows from 0 to 9 at 1.6 m spacing, so positions run from −7.2 to 7.2 m on both axes. The recording camera is at (0, 209, 16), looking at (0, 200.8, 0) with a 55 degree vertical field of view. Its axis is √(8.2² + 16²) = 17.98 m long. At the centre the half-width is 17.98 × tan 27.5° × 1.6 = 14.97 m, so the 7.2 m half-row fits. The player camera for H stands at (0, 200, 10) and looks north.

1. **Milestone 1, dish washing from the player camera.** At Q play `wash-dishes` on Alex at speed rung 0 with take a and record C from start to exit. The beat is 38 ÷ 30 = 1.267 s and the loop is 8 × 38 = 304 keys, or 10.133 s. Expect eight beat marks in one loop, each within 0.02 × 1.267 = 0.025 s of the even grid. Palms and props stay within 0.005 m and 0.05236 rad. The plate, sponge and moving forearms are readable in C.
2. **Milestone 1, wide view.** Repeat check 1 from W for two loops and one break. At every join the hand and foot difference is at most 0.002 m, joint difference is at most 0.01 rad and no visible pop occurs. Alex's root stays within 0.001 m of its position.
3. **Milestone 1, a low reach.** At Q replace the worktop with a small blue block on the floor. Play `pick-up-floor-once-a` and record C and S. At the lowest key, the 0.42 m hips drop changes the hips from 0.948 to 0.528 m. With equal 0.4185 m leg segments and a hip-to-ankle distance of 0.834 − 0.42 = 0.414 m, knee flexion is 2 × acos(0.207 ÷ 0.4185) = 2.107 rad, below 2.79. Sole drift is at most 0.005 m and penetration at most 0.002 m. The palm reaches the block within 0.005 m.
4. **Milestone 1, edge cases.** Stop dish washing on the tick before `effect`, on it and one tick after. The effect count is 0, 1 and 1. The layer returns over 0.10 s, or 6 ticks, without a new prop event. Then block the asset request. Alex keeps the idle pose, retries occur after 10, 20 and 30 s, and one report appears. Finally run the existing `node tools/things/character-animation/court.mjs` with no hips offset or foot marks. Its pose matrices must equal the previous revision exactly.
5. **Milestone 2, repeatable build.** Build `wash-dishes` and `pick-up-floor` twice, each with `--out` naming a new folder outside the source tree. Expect equal digests and exit 0. `public/` changes only after `--publish`. Expect 6 + 3 = 9 clips and names that follow the grammar. Rename one clip to an existing ID, move one beat by 0.03 of a beat and make a join differ by 0.02 rad, in three separate trials. Each trial exits 1, names the clip and limit, and leaves the last accepted files unchanged. Interrupt one build and expect 130 with the same files.
6. **Milestone 2, review sheet.** Run `review wash-dishes`. The sheet has five named bodies across and three take rows, from the front and side. For a loop of 304 key intervals, the sequence has 305 images per view including the exact end. Review shows no hand floating from the plate and no forearm in a trunk. Compare a copy whose loop is 10 percent longer. At half duration it prints 5.067 s and 5.573 s.
7. **Milestone 2, player and wide views.** At Q play the exported dish clip and show the accepted sheet's same beat phase of 0.25 in C and W. Joint angles in the game and review differ by at most 0.001 rad on the same source body before live contact fitting. This limit allows for 16-bit storage and floating-point conversion.
8. **Milestone 2, storage comparison.** At Q hold `wash-dishes-loop-a` at beat phases 0, 0.25, 0.5 and 0.75. Capture C and W using the uncompressed bake and the shipped clip. The maximum hand difference is 0.0001 m. This can still flip an edge sample. At most 0.1 percent of Alex's pixels may change coverage, and every other pixel may differ by at most 2 out of 255 per sRGB channel (both chosen).
9. **Milestone 3, exact timing table.** Run `cell` for 100 adults doing `type-keyboard`. Expect 100 different cells, own rungs −5 to 4, speed factors 0.905731 to 1.082432 and zero shared cells. At any tick each tenth of a beat holds 10 people. Request person 101 and expect one reported share. Then mix 20 people from each of the five age rows and expect 100 different cells again.
10. **Milestone 3, one hundred typists.** At H seat 100 adults at plain desks and record 60 s from both the player and recording cameras. Inspect all 100 × 99 ÷ 2 = 4,950 pairs. No pair may have beat marks within 0.05 beat for 12 beats in a row. The slowest typist completes 60 × 0.905731 ÷ 2.4 = 22.64 beats, enough for the test. A reviewer watching the uncut recording must not find a block of people tapping together. Also apply a test copy of the old `studyPose` to two typists whose times differ by 1.9643 s. Their left-hand tap phases differ by only 0.002.
11. **Milestone 3, ages and builds.** At Q play `wash-dishes` in turn on the five review bodies and record C, W and S. For the source adult and child at a 1.02 m goal, `stand` returns 0.351 and 0.411 m, each within 0.002 m. A 75-year-old at own rung 0 has a beat of 1.267 ÷ 0.773 = 1.639 s. An 8-year-old has 1.267 ÷ 1.061 = 1.194 s. Contacts meet the grip limits on all five bodies, and the full body's forearms remain 0.02 m from its trunk.
12. **Milestone 3, reach boundary.** For the child, set the goal level with the shoulder and then 0.414 m below it. The formula gives d = 0.414 m and 0 m with no lean. At 0.415 m below, `stand` returns some lean. At 0.415 m and 0.80 m above the shoulder expect `unreachable`, no layer and no moved root. The view in C shows an ordinary standing child.
13. **Milestone 3, joining late.** At H remove everyone for one tick and restore 100 people with `join`. They begin in their loops with no group entry, no old markers and 100 different cells. Pause for 30 s of wall time. Beat phase does not change.
14. **Milestone 4, typing in its real place.** On the Q date set Clear and minute 900. No hold is needed. Seats 0, 2, 3 and 7 type, at (−292.56, −219.20), (−288.83, −231.64), (−279.07, −233.61) and (−229.93, −177.84). View them one at a time. Put the player 3 m away at (−290.675, −216.867), (−286.945, −229.307), (−280.955, −235.943) and (−228.236, −180.316). Face the seat, then add 0.35 to the yaw and set pitch 0.2, or the player's back hides the typist. Record the normal camera and a fixed wide view 4 m above local ground, from (−285.18, −224.35), (−281.45, −236.79), (−286.45, −228.46) and (−229.69, −186.84). All eight views were clear. Every typist's palms meet the laptop targets, and seat 1, which reads, keeps the old reading pose. No two typists share a cell.
15. **Milestone 4, mowing.** Use a fixed page clock of 2026-07-04T16:00:00Z, a Saturday, with fresh storage, Clear and minute 1050. `choreTime` is then true for yard 219955608, as `tests/yard-life.test.mjs` shows, so no hold is needed. Set the player at 630.84 m east and −538.13 m south, facing north. This is 5 m south of the yard centre at −543.13 m. Record C and a fixed wide view from (640.84, local ground + 5, −535.13) looking at the yard centre. Over 10 s the mower travels 0.81 × 10 = 8.1 m. Both palms remain at the 0.97 m handle within 0.005 m through a straight pass and a turn. The path matches the current `pass` function exactly.
16. **Milestone 4, dishes and car.** At minute 480 call `go(-392, 73, 0, 0.3)`, load level 1 of the `RSH` layout, wait for `ready` and call `rooms.enter`. In the coordinates of `alongResidence`, stand at (42.6, −5.6) with yaw 2.524 plus the room and residence angles. The sink is at (40.371, −3.422), 3.12 m away. Wait for `WashPlate`. Record the ordinary view and a wide view from (43.9, 2.36, −0.8) looking at (40.6, 1.0, −3.42), with height above the room floor in the middle. The existing plate and sponge follow the clip. Then use check 15's date and minute at yard 219956329, where the car is at (449.003, −730.939). Record from (449.559, −735.956), which is clear and 4 m from the washer. The sponge circle lasts 50 ÷ 30 = 1.667 s at rung 0. A search finds no remaining replaced rotation code.
17. **Milestone 4, shovelling.** At Q use a plain 1.30 m shovel and record C, W and S for one minute at rung 0 with no break. There are 60 ÷ 4 = 15 scoops. Load release occurs at 0.52 × 4 = 2.08 s in each beat, at no more than 1.30 m high and 1.1 ± 0.1 m from the lift. Knees bend during the lift and the feet do not slide more than 0.005 m while planted.
18. **Milestone 4, texting while walking.** At H let four people walk west to east on parallel lines 1.6 m apart, using `text-walking`, and an ordinary walker on a fifth line, all requested at 1.28 m/s. The adapter's fixture route owner accepts 0.80, so expected speed is 1.024 m/s. After 5 s the difference is (1.28 − 1.024) × 5 = 1.28 m. The head is down 0.45 ± 0.03 rad except in the break. The player and wide cameras show no foot sliding above 0.005 m. In a second pass the route declines and stays at 1.28 m/s.
19. **Milestone 4, hugging and failure.** At Q start Alex 0.70 m ahead of the player at (17.203565, 67.239162), facing the player, with no worktop. The adapter brings the roots to the `stand` distance. Hug with takes a, b and c and record C, W and S2. The player's back hides most of the hug in C, so judge contact in S2. Contact lasts 2.3, 3.2 and 4.0 s, a mean of 3.167 s. Trunks have a gap of 0 to 0.02 m and never overlap. Repeat with the child and broad review bodies. Interrupt either person at half contact and both release on that tick. Delay one asset and cancel before it arrives. Neither body starts and the late result does nothing. Occupy one body first and expect a named refusal for the pair.
20. **Milestone 5, indoor and social review.** `catalogue` lists all desk, kitchen, cleaning, personal care and social families, the six gesture actions, both phone and dress actions, and the four paired families. Run each on the five review bodies. Expect zero limit, join, contact or range errors other than declared age or reach refusals. At Q record `brush-teeth`, `fold-laundry`, `phone-call` and `handshake` from C and W, with S2 and check 19's placement for the handshake. In a shuffled silent test with props hidden, a new reviewer chooses each action from four names and gets at least 10 of 12 clips right. Chance would give 3.
21. **Milestone 5, busy hand edge case.** Give Alex a cup in the left hand and request `phone-call` with the right. Both remain attached. Request `wash-dishes` with both hands and expect `occupied`, no dropped cup and no changed layer. Record C.
22. **Milestone 6, complete catalogue.** Expect 41 repeating, 10 single and 4 paired families, 300 unique clips and no missing row from Coverage. Each family stays under 60 s and 400,000 bytes, and the set stays under 12,000,000 bytes. All three loop takes meet the minimum difference. Each of the 15 dependent rows resolves its named family or field through a small consumer test.
23. **Milestone 6, yard, exercise and pastimes.** At Q record `rake-leaves`, `pull-weeds`, `push-ups`, `yoga-flow`, `knit` and `dance-step` from C, W and S with plain props. Hands and knees on the floor stay within 0.005 m, and free toes are not flattened. Stop `push-ups` at the lowest pose. Contacts release at once and the authored `exit` brings the person to standing without passing through the floor. Repeat while physics takes the body. No `exit` plays and recovery keeps control.
24. **Milestone 6, performance.** On Ralph use H with 44 people split across 11 families, 4 in each. Warm for 10 s, then record 60 s, first idle as a baseline and then performing. This item's sampling takes at most 0.15 ms per frame at the 95th percentile, which is 3.4 microseconds per person. Compiling uses at most 2 ms in any frame. The limits are chosen, not measured, to stay small beside the character item's 0.66 ms allowance for 44 people. Compiled clips for these 44 use at most 24,000,000 bytes. The limit does not cover the 100-person hall. The worst full family has 60 × 30 = 1,800 keys at 284 bytes, or 511,200 bytes, so 44 use 22,492,800. The feature adds zero draw calls and zero triangles compared with the same people in the idle pose.
25. **Milestone 6, player and wide crowd views.** At H put 100 people in 20 groups of five, using 20 different families from the whole set. Record 60 s from the player and wide cameras with detail set to automatic and again with full detail. Final joint matrices are identical in both modes, because this item has no reduced motion. No same-family pair meets the in-step rule.

## Out of scope

- Gaits, stair walking and support timing belong to character-animation and the gait items.
- Decisions, schedules, routes, prop models, snow removal, clean dishes, sound and conversations belong to their activity owners.
- Finger, face and cloth motion belong to the body, expression and clothing items.
- Falling, recovery and physical reactions remain with physics, damage and character animation.
- Bodies for infants and toddlers and their special actions belong to children-and-toddlers.
- Motion capture, copied game animation and live machine-generated motion are not part of this item.
