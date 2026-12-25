# Pedestrian signal heads and push buttons

## Summary

Every signalized crossing gets a real pedestrian head at each end, with a white walking person, an orange hand and a countdown. Crossings that have a button in real life get an accessible push-button post with a tactile arrow, a call lamp, a locator tone and the cuckoo or chirp walk sound. Pressing E moves the player's finger onto the button, and the call reaches the built junction controller at the moment of contact, so the walk arrives when that junction's real timing allows. Residents who walk by guided routes press the same buttons, wait, or cross against the hand, depending on who they are. Ordinary street walkers follow fixed loops today and join in only when street crossing behaviour is built. The 93 controlled crossings in the current map are covered first, with 186 crossing ends. Kitchener's midblock and intersection pedestrian signals use the same parts and go live as their map pages arrive.

## References

Web pages were read on 24 December 2026 unless noted. This computer cannot play video, so no footage was timed. Where I saw only a search summary, the entry says so.

- [Ontario Traffic Manual Book 12, July 2024](https://otc.org/wp-content/uploads/2024/12/Ontario-Traffic-Manual-Book12-July-2024.pdf), pages 90 and 163 to 168. I read these pages. They give the lunar white walking person and orange hand, a lens of at least 300 by 300 mm, a housing bottom at least 2.75 m above grade, and heads placed behind the sidewalk facing along the crosswalk. The lateral limit is 1.5 m from the crosswalk edge. The countdown runs only during the flashing hand and is dark otherwise. Digits are at least 135 mm high, or 175 mm where the walker starts more than 30 m away. Buttons are at most 1.1 m high and within 1.5 m of the curb. Two units on one corner stand at least 3 m apart, or share a pole and speak which crossing is active. The cuckoo means north-south and the Canadian Melody means east-west. Take all of these.
- [City of Waterloo accessibility standards](https://www.waterloo.ca/media/2osdss5t/accessibility-standards-guide.pdf), section 3.8. It repeats the 1.5 m, 1.1 m and 3.0 m limits, and asks for a locator tone distinct from the walk tone, tactile arrows, and audible and vibrating walk indicators. It says the Region installs and maintains the signals. Take it as local confirmation.
- [City of Toronto accessible pedestrian signals](https://www.toronto.ca/services-payments/streets-parking-transportation/traffic-management/traffic-signals-street-signs/types-of-traffic-signals/accessible-pedestrian-signals). The button must be held for at least three seconds to request the sound. The cuckoo is for north and south, and the chirp or Canadian Melody is for east and west. The raised arrow vibrates with the sound. Volume follows street noise and is lowest overnight. Take the three-second hold and the direction rule.
- [Do pedestrian buttons actually work?](https://ontariotrafficman.wordpress.com/2016/10/03/do-pedestrian-buttons-actually-work/), 3 October 2016. The main-street walk usually comes by itself, and the side-street walk needs a press. In Waterloo Region a button that only requests sound carries a white cane symbol, and a button that calls the signal carries the pedestrian symbol. It also gives a three-second hold. Take both plates.
- [United States MUTCD Part 4K](https://www.mutcd.fyi/11r1/part-4k-accessible-pedestrian-signals-and-detectors/). A locator tone lasts at most 0.15 s, repeats every second, stops while the walk sound plays, and carries 6 to 12 feet (1.8 to 3.7 m). It is at most 5 dBA above the street. Take the locator timing and reach. Its one-second hold is not the Ontario value.
- [Access Board product notes](https://www.access-board.gov/research/prow/interfacing-aps/aps-products/), seen only as a search summary. One maker's cuckoo uses 1,250 Hz and 1,000 Hz, lasts 0.6 s and repeats every 1.8 s. Take it for the fallback sound.
- [Illuminated push buttons in Windsor, Ontario](https://www.fhwa.dot.gov/publications/research/safety/pedbike/0102.pdf), FHWA-RD-00-102. The file returned an error, so I used a search summary and [a later article about it](https://hannahjresearch.substack.com/p/do-you-press-a-crosswalk-or-elevator). About 13 to 17% of all pedestrians pressed. Some appeared to skip a button that was already lit. Take the idea that one press serves a group.
- [Pushbutton use, compliance and visual attention, 2026](https://www.sciencedirect.com/science/article/pii/S1369847826002226), seen only as a search summary. People who arrived alone on the hand pressed in 79% to 88% of tasks and entered against the hand in about 14%. Take 84% and use 14% as an upper guide for the average.
- [Region of Waterloo report E-13-063](https://www.regionofwaterloo.ca/en/regional-government/resources/PW/APA2013-0528.pdf#page=125), 28 May 2013, page 125, already used by [junction timing](junction-control-and-signal-timing.md). It ties the walk across a major street to a button call and ends the countdown at the solid hand.
- [OpenStreetMap through Overpass](https://overpass-api.de/), queried at the 18:17 UTC data time on 24 December 2026. Results are under Coverage.
- GTA is a contrast only. The brief describes its walk as a flat 12 seconds. I did not verify or time that value, and nothing here depends on it.

The player is recreating an ordinary Waterloo act: press the yellow box, see the lamp, wait through the yellow and the red, then walk with the count running down across the street.

## Player experience

I walk up to University Avenue at Phillip Street. The hand across the road is orange. A small yellow box on the post ticks once a second, and its raised arrow points across. I press E. My arm rises, the button sinks, it clicks, and a red lamp lights on the box. If the main street has rested on green long enough, the cars get a yellow at that instant. Six seconds after my finger lands, the white person appears.

I start across and the hand begins to flash. A count beside it falls from 12. If I dawdle, I can still finish, because nothing takes my movement away. If I walk without pressing, the hand simply stays up, and the drivers behave as they already do.

If I keep E down for three seconds, the arrow buzzes and the coming walk sings: a cuckoo if I am crossing north-south, a chirp if east-west.

Once residents use guided routes here, a student near me presses and waits. A man arrives, sees the lamp and leaves it alone. Another person looks both ways and goes against the hand. The bad version is a decorative button, a sign that disagrees with the lights, a chorus of beeps on every corner, or residents who all obey or all jaywalk.

## Behaviour and numbers

Values marked chosen are design choices with the reason beside them. Distances are metres and times are game-clock seconds.

### The press, on one timeline

The hand motion belongs to [reach and press](reach-and-press.md), and the choice of what E means belongs to [interaction arbitration](interaction-arbitration.md). Register the button as `holdable`, 1.05 m high, 0.050 m round, with 0.003 m of travel. Those are the reach spec's own values and 1.05 m is under the 1.1 m limit. The priority is 160, the normal value for an operated point.

|Moment|Time after E goes down|What happens|
|---|---|---|
|Press|0|The arm starts. Nothing is called and no sound plays.|
|Contact|0.30 s in place, later if the feet or body must move|Cap goes in 0.003 m, click plays, lamp lights and `call` runs in the same simulation step.|
|Release of a tap|contact + 0.08 s|Finger leaves and the cap returns.|
|Recovery|contact + 0.26 s|The arm is down and E works again.|
|Hold accepted|contact + 3.00 s|The sound request is stored, the arrow buzzes for 0.40 s and a second click plays. The finger then releases.|

- **Hold.** The walk call always happens at contact. Holding only adds the sound request. Count from contact to release, and accept at exactly 3.00 s or more. A release at 2.99 s is a tap. Reach and press sends `held` at 1.00 s. Ignore that event as a decision, because Ontario practice is three seconds. Its forced release at 3.00 s counts as a full hold, so evaluate the hold before handling that release. When reach and press is built, ask its owner for a per-control `holdAt` of 3.00 s instead. The 0.40 s buzz is chosen, long enough to notice at 60 frames per second (24 frames).
- **Cancel.** Follow the reach spec's movement rule. Pressing W, A, S or D gives the feet back at once, but the hand keeps trying. At 0.30 s the press succeeds if the arm still fits. Going beyond 1.20 m, jumping, being hit, losing focus, opening a panel or starting another action before contact ends the press with no call, click or lamp. After contact the call stands. If the hold is broken before 3.00 s, only the sound request is lost.
- **Buffer.** Zero presses are buffered, which is the arbitration rule.
- **Miss.** If something blocks the finger, or the arm no longer fits at 0.30 s, the cap does not move and no call is made. Pressing again starts a new press.
- **Range.** The reach is 1.20 m from the button centre and the button must be 0.72 to 1.65 m above the player's floor. The post works from its front only, within 75° of the button's normal, chosen so an arm does not bend round the box.

Until reach and press is built, use a local fallback. Register the same candidate through interaction arbitration. Its `begin` must return `'pending'` and then report `contact`, `commit` and `finish` itself, because returning `true` commits the action on the key press. Run contact at 0.30 s, tap release at 0.38 s and finish at 0.56 s from the key press, and use the existing one-arm gesture or a still body. The fallback follows the same cancel and miss rules, testing range, height, angle and a clear line at 0.30 s. Keep the same function names so the later swap removes only the fallback.

### What a press does to the signal

The junction controller owns all timing. This feature must not keep a second clock.

For a crossing stage, call `network.call(stage, ticket, 'button')`. The ticket owner is `pedestrian-signals-and-push-buttons`, the actor is `button:` plus the stage ID, the role is `walk`, the support is `ground`, the direction is always 1, and the generation and revision come from that junction's controller. Do not use the person's name as the actor. The controller keeps one stage per ticket, so a player who pressed one crossing and then the other corner button would have the second press refused. Per-stage actors avoid that, and they also merge both ends and every repeated press into one call. Build the ticket with the junction's exported `ticket` helper.

`press` must read `aspect(stage, 'walk')` first and refuse while `fault` is `dark` or `flash`. The built `call` does not refuse then: it accepts and stores calls during a power cut or cabinet fault.

The walk lasts 10 s. The flashing hand lasts F seconds, where F = max(1, ceil(length / 1.25 − 4 − 2)) at an ordinary junction. An exclusive walk, where all cars stop, has no parallel yellow and uses ceil(length / 1.25 − 2). At the shortest crossing, 4.751 m, F is ceil(−2.20) = −2, raised to 1. At the longest, 39.29 m, F is ceil(25.43) = 26. So the window from the walking person to the solid hand is 11 to 36 s in the current map, with 10 + 11 = 21 s at the 20.10 m median.

I ran the shipped `Controller` in Node, with no cars and the first main-street green starting at second 0. Contact times are on the same clock.

|Case|Contact|Main yellow|Walk|Flash and first digit|Solid hand|Main green again|
|---|---|---|---|---|---|---|
|Phillip `cross:1356`, 22.125 m, early press|10|38|44|54, 12|66|72|
|Phillip `cross:1356`, main green rested|50|50|56|66, 12|78|84|
|Phillip `cross:2922`, 20.735 m, rested|50|50|56|66, 11|77|83|
|Phillip `cross:2923`, along the main street, rested|50|none|50|60, 12|72|never stopped|
|Phillip `cross:2922` pressed at 57, during the walk of `cross:1356`|57|122|128|138, 11|149|155|
|Erb and Roslin `cross:2772`, pedestrian signal|50|50|56|66, 13|79|81|
|Westmount `cross:1320`, fixed timing|10|38|44|54, 14|68|80|

Every value in the table came from the simulation. The late press waits 71 s. This is right: the controller will not start a second walk inside a green that is already committed. Do not add a shortcut.

A press during a stage's own first 10 s returns success and changes nothing, because the person is already lit. A press during the flash is stored for the next service and never reopens the count.

### Pedestrian head

Each crossing end has one head for people walking toward it. Read `aspect(stage, 'walk')` once per frame after the controller step. Test the rows below from the top and stop at the first match. The order matters: during a power cut or cabinet fault the built `aspect` still says `status: 'known'`, `walk: 'hand'` and `lit: true`, and only `fault` tells the truth.

|Controller says|Walking person|Hand|Countdown|
|---|---|---|---|
|`status` is not `known`, or `fault` is `dark` or `flash`|dark|dark|dark|
|`fault` is `recovering`|dark|lit, steady|dark|
|`walk`|lit, steady|dark|dark|
|`flash`, `lit` true|dark|lit|`digits`, steady|
|`flash`, `lit` false|dark|dark|`digits`, steady|
|`hand`|dark|lit, steady|dark|

The hand flashes once a second and is lit for the first half. Digits change with the ceiling of the remaining seconds, so the last digit is 1 and 0 is never shown. Show one digit below ten, right-aligned.

The head has two stacked sections, each 0.360 m square and 0.180 m deep with a 0.300 m lens. The upper section holds both symbols in one lens, and the lower one holds the count. The stacking is chosen because it is narrow on a street post and keeps the count next to the hand, which Book 12 requires. A dated street photo of the exact site overrides it. Digits are 0.135 m tall, or 0.175 m on the seven current crossings over 30 m: rows 2956, 1264, 2720, 2722, 2740, 769 and 780. The bottom is at 2.75 m, so the top is at 3.47 m. Aim the face along the crossing's last segment at that end, tilted down 3°, chosen so the hood does not hide it from a near walker.

### Push-button post

The button unit is 0.130 m wide, 0.330 m tall and 0.090 m deep, chosen to fit the 0.050 m cap, the plate and the lamp. From the top it has a plate, the raised arrow, the cap with a 0.012 m red call lamp above it, and a speaker grille. The arrow is 0.050 m long, raised 0.003 m, and parallel to the first segment of the crossing. The face looks sideways, toward the people standing at the crossing.

There are two plates, following Waterloo Region practice. A crossing that must be called has the walking-person plate. A main-street crossing that comes up by itself has the white cane plate. Both kinds make the call at contact. On the cane plate that press is harmless, and at a rested junction it brings the walk straight back, as the table shows.

The lamp lights at contact and goes out when the walk is served. It is lit exactly while a button call is waiting. `pressed` does not exist today. Add a read-only `pressed(stage)` to both `Controller` and `network`, returning whether a latched ticket for that stage is in the controller's private `waiting` list. `network` routes it to the right junction as it does `call`. The lamp follows `pressed`. Treat `served` only as a prompt to read it again, because that event fires once per waiting ticket, including tickets that are not button calls. Use `pressed` on load as well, so a saved call relights its lamp. Automatic calls on crossings without buttons have no lamp to light. If the walk is already showing, the lamp flashes on for the 0.08 s of the touch only.

### Where the posts stand

Start from each end of the crossing line. Move 0.60 m away from the road and 1.55 m to one side. The walk band is 1.125 m to a side, so 1.55 m leaves 0.425 m of clear space. The 0.60 m keeps the presser behind the line end. That matters because the junction counts the player as crossing within 1.425 m of the line's middle and from 0.3 m past its end, which would hold traffic and raise a `violation`. Both offsets are chosen for those reasons.

This rule does not guarantee the 1.5 m curb limit. Today's line ends sit back from the road, by a median of about 1.5 m and up to 13.7 m. In my map run 155 of the 186 positions were more than 1.5 m from the nearest mapped curb, though curb data is incomplete. Do not move posts inward to fix this. Report each distance in the audit, and apply the limit when Crosswalks supplies surveyed ends. Try both sides and keep the one farther from the other crossings' ends. On an exact tie take the left side when facing the road. Process rows in ascending order so results never change between builds.

In my run of this rule over the current map, 177 of 186 positions kept 3.0 m from every earlier position at their junction and 9 did not. Those 9 share the earlier post. One is at Phillip, where end 0 of `cross:2923` shares the post of `cross:1356` end 0. Their faces are about 92° apart, so the 75° limit keeps their E offers separate. Each unit keeps its own height and arrow, and the unit that is singing first speaks "Walk sign is on to cross" and the street name. Until a voice is available, only the unit that was held may sing.

Then fit the real place. Use the existing signal mast if its centre is within 0.60 m of the chosen point, chosen as a distance a corner can absorb without moving a unit off its crossing. Compare with the place where the mast is drawn, not its raw row: the row at (−1274.83, −59.07) is drawn at (−1268.35, −55.35). Only 1 of the 186 positions is that close to a mast, so nearly every post is new. Otherwise use a 0.102 m round galvanized post, 3.60 m tall, which reaches above the 3.47 m head. Reject a point in a road, ramp, doorway, wall, tree or another post, and search outward in 0.10 m steps up to 0.90 m from the first point. Keep 1.10 m of clear walking width. If nothing fits, use the nearest mast and record the end in the audit. By mapped centreline and width, which is approximate, 38 of the 186 first points lie inside a street, aisle or service road, and 20 of those are deeper than the 0.90 m search. Milestone 4 must place those 20 by hand from a photo or survey, or list them as exceptions. Never delete a crossing end silently. A surveyed post or street photo beats the rule.

Today each vehicle mast carries one blank head and one dead button, unrelated to any crossing. Remove both.

### Which crossings have which equipment

Every controlled crossing has heads. Buttons follow OpenStreetMap tags on the crossing node, which matched 88 of the game's 93 crossing rows within a 3 m limit. Most of the matches I inspected were within 0.06 m.

- `button_operated=yes`: install buttons.
- `button_operated=no`: heads only. The walk must then come without a press. For a crossing in the second signal group, this feature places a latched call with the same ticket whenever the stage shows the solid hand without a fault and `pressed(stage)` is false. That test also covers the start of the game, a load and a repair, which have no change of light to react to. The walk then comes in every cycle, as a fixed-time junction does. Main-street crossings already have this from the controller.
- No tag: install buttons, marked `inferred`, because Ontario requires accessible units on new and replaced signals.
- `traffic_signals:sound=no`: a plain unit with arrow, lamp and click but no locator or walk sound. Any other value gives sound. An untagged one is marked `inferred`.

At the current commit that gives 76 crossings with buttons and 17 without, so 152 units and 34 bare ends. Six of the 76 are silent, leaving 140 sounding units.

### Sounds

[Crossing signal audio](../wishlist/ui-audio.json) will own the final recordings and night levels. This feature owns when and where sounds occur, and supplies plain synthesized versions so it is complete alone.

|Sound|When|Fallback|Reach|
|---|---|---|---|
|Locator|Every 1.0 s while no walk sound plays|880 Hz, 0.10 s|r 0.5, R 8|
|Click|Contact|Dry 0.03 s tick|r 0.5, R 8|
|Hold click|Hold accepted|Two ticks 0.12 s apart|r 0.5, R 8|
|Cuckoo|Walk of a north-south crossing that has a sound request|1,250 Hz for 0.25 s, 0.05 s gap, 1,000 Hz for 0.30 s, every 1.8 s|r 2, R 48|
|Chirp|Walk of an east-west crossing that has a sound request|2,700 falling to 1,700 Hz in 0.20 s, every 1.0 s|r 2, R 48|

The locator length is under the 0.15 s limit. With r 0.5, its level at 3.7 m is 0.5 / 3.7 = 0.135 of full, about −17 dB, and it is silent at 8 m. That matches the 1.8 to 3.7 m reach. The walk sound uses R 48 because full rolloff begins at 0.75 × 48 = 36 m, near the longest 39.29 m crossing. The cuckoo split sums to the 0.6 s in the reference. The chirp pitches and timing are chosen to be higher and quicker than the cuckoo so the two cannot be confused.

A crossing is east-west when |east difference| ≥ |south difference| between its two ends, and north-south otherwise. Exactly 45° is east-west. The current map has 46 east-west and 47 north-south. Real streets here run diagonally, so this rule makes both parallel crossings agree. It is not tied to the street's name.

Walk sound plays only in the 10 s of the walking person. Start a call only if it can end in that time. The cuckoo starts at 0, 1.8, 3.6, 5.4, 7.2 and 9.0 s, and the last ends at 9.6 s. The chirp starts at 0 to 9 s, and the last ends at 9.2 s. Both ends play together, so a listener can aim at the far one. The arrow vibrates by 0.0004 m during each call, drawn only within 3 m. A sound request lasts for one walk. A hold accepted during a walk plays at once if at least 1.8 s of that walk remains, and otherwise waits for the next.

Set level by the street, not by a clock. Gain = 0.4 + 0.6 × min(1, moving vehicles within 40 m / 8), changing by at most 0.1 per second. Zero cars gives 0.4, four give 0.7, and eight or more give 1. The floor and count are chosen so an empty night street drops 8 dB from a busy one.

Hold at most four locator loops, the nearest ones, and four walk loops. Eight stays well inside the audio system's 32 to 48 voices. Phase each locator by a hash of its unit ID modulo 1.0 s, so a corner does not tick in unison. Use the `programme` seconds callback so a returning loop keeps its phase.

### Residents

Two kinds of resident walk the streets today, and only one can use a signal.

- **Ordinary street walkers** follow fixed loops by time in `src/crowd.ts` and `src/paths.ts`. They pass no gates, never stop for a hand and never call a junction. This feature leaves them unchanged. [Street crossing behaviour](../wishlist/people-animals.json), not built, must move them onto guided routes before they can press.
- **Guided residents** are moved by `navigation.guide`. When one waits at a junction gate, the gate's `transition` places a `waiting` call without touching anything. In play, the only caller is the messaging travel code in `src/things/messaging-backend/travel.ts`, for a resident walking to an accepted outdoor plan. So this is uncommon, and milestone 3 proves it with test residents sent through `navigation.guide`.

For guided residents at a crossing with working buttons, replace that call with the rule below. Expose it as `decide`, so street crossing behaviour can replace it. Only one feature may draw for a person at a crossing.

1. **On arrival at the hand.** If the lamp is dark, the resident presses with a chance of 0.84, from the study above. Wait 0.6 to 2.0 s first, chosen so arrivals do not press like machines. If the lamp is lit, 0.10 press anyway, chosen as an occasional habit.
2. **Nobody strands.** If the lamp is still dark after someone has waited 12 s, the person who has waited longest presses. If no one can press, because the box is blocked, dead or out of reach, place the old `waiting` call. Resident records hold nothing today about full hands or leading a child, so do not test for them until an owner supplies that data.
3. **Crossing against the hand.** After 8 s of waiting, make one draw for that person at that crossing and signal cycle. Chance = 0.10 + 0.20 × (resolve − 0.5) + 0.004 × risk, clamped to 0 to 0.30. `resolve` is the existing 0 to 1 number at `personality.resolve` in the resident record, and `age` is beside it. `risk` is the −40 to 40 value [personality traits](personality-traits.md) will publish for crossing against a light. That spec is not built, so use 0 until it is. With risk 0, resolve 0 gives 0, 0.5 gives 0.10 and 1 gives 0.20. An impatient person has risk 25, which adds 0.10, so resolve 1 gives 0.30. A patient person has −25, so resolve 0 gives −0.10, clamped to 0. The 0.004 is chosen to give those steps. Halve the result from age 65. It is 0 below age 13. The Crosswalks spec, not built, says a hand prevents a new start. This rule is the one declared exception, for guided residents only. The 0.10 middle sits under the 14% study value because the gap test below is a separate filter.
4. **The gap.** They go only if no vehicle on a conflicting path would reach the walk band within length / pace + 2.0 s, the exit is free and no rail hold is on. Pace is the speed navigation will really use, `profile.pace` or 1.33 m/s by default. On the 13.264 m crossing `cross:2929` that is 9.97 + 2 = 11.97 s. On `cross:1356` it is 16.64 + 2 = 18.64 s, so few people cross University Avenue in traffic. The 2.0 s margin is chosen for a late start. This feature must measure the gap itself from `traffic.cars`. The gate's `conflict` covers bodies already in the junction, protected walks and rail, but not a car approaching on green.
5. **Commitment.** Someone in the road keeps going when the hand starts to flash or turns solid. The controller already holds conflicting traffic for a body in the crossing. A person who draws "wait" does not draw again in that cycle.

Use a hash of person ID, stage and cycle number for each draw, with a different label per question. The same save gives the same result. Residents use the same contact function as the player. When two people want one button, the player goes first unless the resident's finger is already on it.

## States and edge cases

A unit is `ready`, `touched`, `calling`, `singing`, `dead` or `missing`. A head shows only what the controller says.

- **Power loss.** Heads, lamps and sounds go dark with the traffic lights. The cap still moves, but `press` returns `dead` and sends no call. A call made before the cut stays in the controller. When power returns, read `pressed(stage)`.
- **Cabinet fault.** Traffic lights flash. Pedestrian heads are dark, units are silent, `press` returns `dead`, and no walk is promised. While the controller reports `recovering`, the hand is steady and presses work again.
- **Broken post.** [Breakable street props](breakable-street-props.md) will own damage but is not built, so no post can be knocked down today. Until then, set `missing` through this feature's QA control. When a post falls, its head and buttons turn `missing` in the same step, the E offer goes and the loops stop. The other end still works. If every button of a crossing is gone, place the automatic call described above until repair, chosen so nobody is stranded. The controller has no pedestrian-lamp fault device today, so keep that state here.
- **Wait for a walk that never comes.** If a rail hold or an occupied junction delays service, the lamp stays lit. Do not time it out.
- **Tram or priority phase.** Follow the controller. A call survives it.
- **Save and load.** The controller saves latched calls. This feature saves only sound requests, as `{version: 1, sound: [stage]}`, and drops any stage that no longer exists.
- **Time skip.** The game has no sleeping activity today. Time jumps through the game clock's `skip`, used when the player changes the time. Redraw at the new time. Play no missed ticks, calls or clicks.
- **Muted or closed.** Drop clicks. Loops restart in phase.
- **Controller revision or generation changes.** Read `pressed(stage)` again. A load keeps latched calls under their old ticket, so calling again would store a duplicate. Make a new call only if the lamp was lit, `pressed` is now false and no walk has served it. The controller's `reset` clears every call on purpose, so then put the lamps out and call nothing. A result carrying an old generation is ignored.
- **Page unloads.** Remove heads, colliders, loops and the E offer together. The call stays with the controller. If a model finishes loading after its page left, dispose of it.
- **Player on a bicycle or in a car.** There is no offer. The player dismounts, as at any reach control.
- **Player crosses against the hand.** Nothing stops them, and no prompt scolds them. The controller's `violation` event is available to other features.
- **Snow and ice.** The cap and lamp stay clear, because the face is vertical. Snow sits on the hood through the surface weather layer.
- **Asset failure.** Draw the simple fallback boxes with the correct lit symbols. Never fall back to a blank head.

## Interfaces

Code goes in `src/things/pedestrian-signals-and-push-buttons/`: `layout.ts` for pure placement, `state.ts` for lamps, holds and resident choices, `render.ts`, `sound.ts` and `thing.ts`. Sources and tests go in `tools/things/pedestrian-signals-and-push-buttons/`, and assets in `public/assets/things/pedestrian-signals-and-push-buttons/`.

### It provides

- `units(bounds)` and `heads(bounds)`: frozen records with ID, stage, end, post, transform, plate, sound class, evidence and state. IDs are `stage:end`, for example `cross:1356:0`.
- `press(unit, actor)`: the only path to a call. It returns `accepted`, `showing`, `dead` or `missing`. The caller must be at contact.
- `requestSound(unit)`, `anchor(unit)` for a hand and stance, and `head(stage, end)` for what is drawn now.
- `decide(owner, fn)`: replaces the resident rule and returns a disposer. A second owner throws an error.
- `observe(fn)`: `contact`, `called`, `lampOff`, `held`, `sounding`, `dead` and `restored`, each once and after the change.
- `stats()`: counts for heads, units, loops, draw calls and triangles.

### It uses

- [Junction timing](junction-control-and-signal-timing.md), built. Use `aspect`, `call`, `on('served')`, `controllerAt` and the new `pressed`. In `adapters.ts`, change `gates` in two places.
  - In `transition`, always make the ticket and set `tracked` as now, because later events need it. Then ask this feature, and run `c.call` for a walk only if it declines.
  - The gate's read function takes no arguments today, but navigation already passes it the actor, time and edge. Take the actor. For a resident with a current permission from rule 3, return the normal result with `walk: true` while `conflict` is false and `exit` is true. Navigation reads a gate many times, so this function must only look up a stored permission. It must never draw a chance or change state.
  - Keep both hooks optional, so the junction works alone.
- **Startup.** One feature that throws in `setup` stops every feature and the map. List the junction as a requirement. On a local page opened with `?qa&legacySignals` it provides no service, and `ctx.get` throws for a missing one, so make the same address check first and install nothing. A bad placement row or missing model is logged and skipped or drawn with fallback boxes. It must not throw.
- [Interaction arbitration](interaction-arbitration.md) and [audio system](audio-system.md), both built, through `register`.
- [Reach and press](reach-and-press.md), not built. Fallback above.
- [Traffic signals](traffic-signals.md), not built. Its masts offer sockets through `socket(host, part)` for a blank head and button. When it exists, claim or remove those children and take power and break state from it. Until then, edit `trafficSignal` in `src/streets.ts` and remove its last inner frame, which holds five draws: the blank box, its black face, the hood, the button box and the button tube. The two bracket tubes at 2.911 and 3.876 m serve the side vehicle head and stay. Whichever item lands second deletes what remains.
- [Crosswalks](crosswalks.md), not built, takes the surveyed ends and may replace the ends used here. Until then use `plan.times[i].points` from the junction compiler.
- [Personality traits](personality-traits.md), not built. Without it, use resolve with risk 0.
- [Level of detail](level-of-detail.md) and placement data, both built, and [breakable street props](breakable-street-props.md), not built, as described.
- Later callers are street crossing behaviour, crossing signal audio, and mobility aids for a resident who holds the button.

`trafficSignal` has one caller, `furnish`, which runs for all 71 masts. The blank head and button are baked into the street batch and appear in no collision, lens or shooting table, so no other source file reads them. Run these existing tests:

- In `tools/things/junction-control-and-signal-timing/`: the `demand`, `coverage`, `live` and `rail` tests and `check.mjs`.
- `check.mjs` in `tools/things/interaction-arbitration/` and `tools/things/audio-system/`.
- In `tests/`: `junction-control-and-signal-timing`, `interaction-arbitration`, `audio-system`, `audio-mix-and-priorities`, `night-light-rendering`, `streets`, `streets-trees` and `streets-uptown`, all ending `.test.mjs`.

Add a test for the changed `gates` with and without this feature.

## Coverage

Counts were computed from `public/assets/campus.json` with the shipped junction compiler, and from OpenStreetMap on 24 December 2026.

|Current map|Count|
|---|---|
|Controllers with a controlled crossing|24 plans in 25 installed controllers|
|Controlled crossings|93, 43 with the main street and 50 across it|
|Heads, one per end|186|
|Post positions by the rule|177 separate and 9 shared|
|Crossings with matching map node within 3 m|88|
|Unmatched|5: rows 2915, 2920, 3053, 3054 and 2063|
|Buttons tagged yes, no, untagged|44, 17, 27, and 5 unmatched|
|Sound tagged yes, no, untagged|31, 23, 34, and 5 unmatched|

Rows 3053 and 3054 miss the 3 m limit by about 0.1 m, so check them by hand. Row 2063 belongs to the rail crossing `ION12`, 147 m from any tagged crossing. Check whether it has a pedestrian head at all before building one. The game's rail-crossing owner decides.

|City|Signal crossings|Button yes|Sound tag present|Sound other than no|
|---|---|---|---|---|
|Waterloo (area 3602062154)|556|188|259|143|
|Kitchener (area 3602062153)|1,022|347|549|341|

The Kitchener numbers equal the brief's 347 and 341. The brief's 276 and 153 for Waterloo do not match my 188 and 143. The reason is unknown and may be a different boundary. Store the raw node IDs and tags with the query time in the placement file, so later changes are visible.

Only 88 of the 1,578 nodes lie inside the current world. The rest are placement records with a `not yet in map` state. Kitchener has 14 dedicated pedestrian signals in the [city layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Lights/FeatureServer/0), all outside the current world: 7 at intersections and 7 midblock, of which the Region owns 6 and the City 1. A midblock signal has cars on one road only and one crossing. The main road rests on green, a press starts the yellow, and all cars stop for the walk. It therefore behaves as Erb and Roslin does in the table. Build one detached midblock example from a real record, and place all 14 when their pages publish.

## Art direction

A head should look like a real municipal casting: charcoal `#222426` polycarbonate, slightly chalked, with a shallow hood, hinge and latch. The button box is signal yellow `#F0AC20`, scuffed to grey around the cap. The posts are dull zinc `#B4BCBF`. These colours come from the traffic-signals spec. The walking person is lunar white `#E8F1FF`. The hand and digits are orange `#FF7A1E`. Both are chosen screen colours for the Book 12 names, and need comparing with a local photo in daylight. Unlit symbols show as barely visible dark shapes behind the lens.

Light output follows the vehicle lenses: 1.65 + 0.94 × twilight. Keep the lit state in this feature's own per-instance data. The shared `junctionLens` array of 198 values is fully used by vehicle lenses and is also read by night lighting. The lit symbol has fine LED dots at close range and a solid shape farther away. It must read at 30 m, the Book 12 distance. Do not add a real light source per head.

Draw the symbols, plates and arrow fresh. The arrow and cap have real depth. Do not copy a maker's logo or anything from another game. Add no floating label. The object says what it is.

Use one 512 by 512 px symbol sheet with a 4 by 4 grid of 128 px cells. It needs 14 cells: person, hand, dark, ten digits and the cane plate. The walking-person plate reuses the person cell, so 2 cells are spare. Use one 1,024 px material set for housing, unit and post. The scale reference is the approved 758 mm Ontario STOP used by traffic signals. Model in Blender on Ralph, with separate housing, lens, cap, arrow and post parts.

|Detail|Distance|Triangles for post, head and unit|
|---|---|---|
|L0|to 12 m|3,000|
|L1|to 60 m|900|
|L2|beyond|160|

The densest place, CTR67889, has 22 ends within 18 m, and at most 40 ends lie within 250 m of any end. If all 22 were at L0, 22 × 3,000 = 66,000. The other 18 at L1 add 16,200, for 82,200 triangles. Use instancing with three parts (body, lens, cap) at three levels, plus shadows for three levels, so at most 12 draw calls in all. The CPU cost must be at most 0.15 ms per frame, chosen as about 1% of a 16.7 ms frame. These limits and the triangle counts are chosen, not measured. Before milestone 1, the builder must measure the frame at poses B, W and C and at CTR67889 without this feature. Distances are for the 55° view and hand over to the level-of-detail service when its limits differ.

## Milestones

```json
[
  {"title": "Phillip Street works from button to walk", "goal": "Replace the blank heads and dead buttons at University and Phillip with eight heads and eight units on seven posts, wire presses to the controller, and give working lamps, countdowns, cancel, miss and refusal. Include the click, the pressed query, the shared post's two units, the QA controls and the capture adapter."},
  {"title": "Accessible sound, tactile arrow and hold", "goal": "Add the locator tone, three-second hold, cuckoo and chirp, vibrating arrow, both plates, street-noise level and the shared-post sound rule. Add units at CTR67889 for the crowded-corner test."},
  {"title": "Residents press, wait or cross against the hand", "goal": "For guided residents, replace the automatic calls with real presses at buttoned crossings, and add the stranded-person rule, the resolve draw and the traffic gap test. Add a QA control that sends seeded test residents through navigation. Ordinary street walkers stay unchanged."},
  {"title": "Every signalized crossing and Kitchener's pedestrian signals", "goal": "Install all 93 current crossings from the placement file, add automatic walks where no button exists, finish power, damage and save states, prove a midblock example, and queue both cities' remaining records."}
]
```

## Acceptance checks

None of these checks has been run. The signal times come from running the shipped controller in Node on 24 December 2026. Poses, pictures, sound and feel need the running game.

**Setup.** Use desktop Chrome on Metal at 960 × 540, scale 1, seed 713, 6 October 2026 13:00 Toronto, Clear, 55° vertical view. For a check that starts near 50 s, these controls exist today, on a local page opened with `?qa`:

1. `walk.freeze()`, then `walk.clockQA.pin(when, 'Clear')`.
2. `walk.junctionQA.pin(when − 49000)`, then `setPlan(0, {mode: 'semi'})`. Second 0 is now the start of main green, with automatic main walks off.
3. `advanceTo(49000)` once. It moves only the junction, so nothing else happens in that time. For a check that starts earlier, use a smaller number or skip it.
4. `freezeActors(false)`, `walk.go(x, z, yaw, pitch)`, then `walk.update(0, true)`.
5. Send real key events and call `walk.update(1/60)` repeatedly. This moves the junction, player, press and sound together. Do not call `advanceTo` again, because it throws `Clock drift`.

At 60 steps a second, 49.70 s is step 2,982 and 50.00 s is step 3,000, so contact lands exactly on a step. Remove cars unless a check says otherwise, because a side-street car also calls the side phase. `freezeActors(true)` does not stop cars: it stops the junction's own clock. Clear `traffic.cars`, its cells and obstacles, and stop new cars from entering, as `tools/things/junction-control-and-signal-timing/frames.mjs` does. Other junctions use their own QA control, such as `junctionQA.west` for Westmount or an entry in `junctionQA.all`. `junctionQA.request` makes a `waiting` call, not a button call, so it cannot replace a press.

Stills from the capture harness use its own case fields, with `when` as `2026-10-06T13:00:00-04:00` and `seed` 713. The harness holds junctions still and does not know about this feature. Milestone 1 must deliver a `registerCapture` adapter that sets the junction second, lamps and count. Record from a separate fixed camera, so the player camera cannot hide a fault.

- **Button pose B.** The rule puts the post for `cross:1356`, end 0, at (469.54, −245.64). Stand at (469.02, −245.39) on `plan.floor`, facing yaw −1.116, which is toward the unit. In map data it is off the road and clear of mapped trees and props. Confirm it in the game and adjust it once if the fitted post moves.
- **Wide pose W.** The junction spec's wide view, target (464.15, 9.65845, −227.13), 48 m above and 24 m south.
- **Chase pose C.** The junction spec's first chase view at (430, 8.690, −208), yaw −1.107148718, pitch 0.22.

1. **Milestone 1, press after rest.** From pose B, press E at 49.70 s for 0.10 s. Contact is 49.70 + 0.30 = 50.00 s. In that step the cap is in 0.003 m, the lamp lights, one `callAccepted` appears for `cross:1356`, and the main lights turn yellow. The person lights at 50 + 4 + 2 = 56 s, the hand flashes at 66 s showing 12, the count shows 1 from 77 s, and the solid hand is at 66 + 12 = 78 s. Main green returns at 84 s. The head and `aspect` agree on every frame.
2. **Milestone 1, early press.** Reset. Contact at 10.00 s gives a lit lamp for 34 s, yellow at 38 s and the person at 44 s. Four more presses add no second call. With no press at all, run to 60 s: the main lights stay green and the hand stays up.
3. **Milestone 1, two crossings.** Contact `cross:1356` at 50.00 s, use `walk.go` to reach a clear stance at a `cross:2922` unit, and contact it at 57.00 s. Both lamps light. The second walk begins at 128 s, 71 s after its press. A refused second call fails this check.
4. **Milestone 1, cancel and miss.** Press E and jump 0.20 s later, before the 0.30 s contact. No click, call, lamp or cap travel occurs. Repeat from the far edge of the 1.20 m reach, holding S from 0.05 s so the arm no longer fits at 0.30 s: the result is the same and the player walks away. Repeat with a body between the hand and the unit: the same. Repeat from pose B with a short tap of S at 0.20 s that leaves the unit in reach: the press succeeds. Repeat with contact made and W pushed at 0.35 s: the call stands. Cut power with `junctionQA.fail('power', true, 1)` and press: `press` returns `dead` and no call is stored.
5. **Milestone 1, three views.** Take pose B, pose W and pose C at 60.00 s, 66.25 s, 66.75 s and 80.00 s on check 1's clock. They show the person, the hand with 12, 12 alone, and the solid hand. No blank box or dead button is left on Phillip's three masts, rows 15, 24 and 42. From 30 m, a viewer who has not seen the feature names each symbol correctly.
6. **Milestone 1, flash and edges.** Sample each frame from 65.9 to 78.1 s. The hand is lit for the first 0.5 s of each second. Digits go 12 to 1 with no 0. At 77.99 s it shows 1 and at 78.00 s the count is dark.
7. **Milestone 2, hold.** From contact at 50.00 s, release at 52.99 s. No sound request exists and the walk at 56 s plays no cuckoo, while the locator keeps ticking. Repeat and release at 53.00 s. The arrow buzzes, and the walk plays six cuckoos starting at 56.0, 57.8, 59.6, 61.4, 63.2 and 65.0 s, the last ending at 65.6 s. The locator is off from 56 to 66 s. The next walk is silent unless held again.
8. **Milestone 2, direction and distance.** `cross:1356` runs 9.71 m east and 19.88 m south, so it cuckoos. `cross:2923` runs 19.55 by 10.20 m, so it chirps ten times in ten seconds. Record at 1, 3.7 and 8.1 m from the unit. The locator gain is 0.5, 0.135 and 0. With 0, 4 and 8 moving cars within 40 m, the level settles at 0.4, 0.7 and 1.
9. **Milestone 2, wide edge.** Stand among the 22 ends at CTR67889, at (1581.5, 533.5). In map data this is outside every mapped road, building, tree and prop, with eight unit positions within 7.9 m and the nearest at 1.88 m. The middle of the group, near (1588, 531.64), is inside King Street North, so do not stand there. At most four locators sound, not in unison, and a shared post sings only for the held unit. Take a player view and a view from 30 m above. Each arrow points along its own crossing within 2°.
10. **Milestone 3, residents press.** Run the `decide` rule for 1,000 seeded test residents, each arriving alone at a dark lamp on the hand. Then send 20 of them through `navigation.guide` in the game, one at a time, to prove the finger and the wait. Ordinary street walkers cannot be used, because they pass no gates. Between 805 and 875 press on arrival, which is 840 ± 3 × √(1,000 × 0.84 × 0.16) = 840 ± 35. The rest are served, because someone presses by 12 s. With a lit lamp, 100 ± 29 press. Each press in the game has a finger contact within 0.01 m of the cap.
11. **Milestone 3, against the hand.** With an always-clear gap, draws for resolve 0, 0.5, 1 and 1 with a test `risk` of 25 give 0, 100 ± 29, 200 ± 38 and 300 ± 44 of 1,000. The test supplies `risk` itself, because personality traits are not built. Age 70 at resolve 0.5 gives 50 ± 21. Age 10 gives 0. At the default 1.33 m/s, with a car due at the band in 11.96 s, nobody starts on the 13.264 m `cross:2929`. With 11.98 s, those who drew yes may start. The same seed repeats every choice.
12. **Milestone 3, a live street.** Run Phillip with cars for ten game minutes, sending a seeded stream of 30 guided test residents over its crossings. Watch from pose C, pose W and a pose beside a waiting group. Among the guided residents, some people press, some wait, and neighbours do not all act alike. Nobody is stuck longer than two full services, no one is hit because of rule 3, and new button calls equal the number of lamp lightings. Ordinary street walkers behave exactly as before.
13. **Milestone 4, every end.** The audit lists 93 crossings, 186 heads, 152 units and 34 bare ends, 140 of the units with sound, minus only named, explained exceptions. Every post is out of roads and ramps, or is a named exception with its reason. The audit gives each post's distance to the nearest mapped curb and marks those over 1.5 m as waiting for surveyed ends. Every cap is at or below 1.10 m, and every head bottom is at or above 2.75 m. No blank box or dead button is left on any of the 71 masts. For all 93, call the stage and compare F and the head with the compiler.
14. **Milestone 4, no button.** Westmount has no buttons on its four crossings. With nobody present and fixed timing, `cross:1320` walks at 44 s and again at 44 + 80 = 124 s, with the first solid hand at 54 + 14 = 68 s. View it from the junction spec's Westmount first chase, reverse and wide poses.
15. **Milestone 4, pedestrian signals.** At Erb and Roslin, contact at 50 s gives yellow at 50, the person at 56, 13 at 66, the solid hand at 79 and green at 81 s. The detached Kitchener midblock example passes the same order with its own length. All 14 Kitchener records exist with a state.
16. **Milestone 4, failures.** Cut power during the count with `junctionQA.fail('power', true, 1)`: every head, lamp and tone stops in that step, and a press makes no call. Restore it with `fail('power', false, 2)`, because a repeated version is refused: a call made before the cut relights its lamp. Use this feature's QA control to mark one post `missing`, then every post of a crossing. The walk then returns by itself. Repeat with a real knocked-down post when breakable street props is built. With a lit lamp and a sound request, let the save finish, reload, and get one lamp, one stored call and one singing walk. Skip the game clock eight hours and hear no burst of ticks.
17. **Milestone 4, detail and speed.** At 12 m and at 60 m, compare full and reduced detail with a frozen clock. Outside a one-pixel edge, no colour channel differs by more than 2 of 255, and symbols stay the same. Measure poses B, W and C and CTR67889 before and after in the same session, in daylight and rain. The added cost is at most 12 draw calls, 82,200 triangles and 0.15 ms of CPU time per frame. No model, loop or collider remains after ten page unloads.

## Out of scope

- Signal timing, phases, tram priority and pedestrian lead times. Junction timing owns them.
- Vehicle and bicycle heads, masts and mast arms. Traffic signals owns them.
- Final recorded tones, the Canadian Melody recording, spoken crossing names and full night volume. Crossing signal audio owns them.
- Full resident risk, hurry, drunkenness and running for a flashing hand. Street crossing behaviour owns them and replaces the simple rule here.
- Flashing-beacon crossovers, school crossing guards and railway crossing signals.
- Fines or police response for crossing against the hand.
- Paint, curb ramps and tactile ground plates. Crosswalks and sidewalks own them.
