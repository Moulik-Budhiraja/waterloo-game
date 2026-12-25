# How people react to weather

## Summary

When rain starts on Ring Road, one student opens an umbrella, another pulls up a hood and a third runs for the bus shelter. On other days people step around puddles, crowd into a shelter out of the wind, stamp snow off their boots, shade their eyes and wait under a tree. Each person decides from the weather at their own feet and from what they own and wear.

This item owns the decision, its timing, the trips to shelter and shade, the order in which reactions win, and one simple umbrella model. Other items own clothes, grips, slips on ice, the weather and the shelters themselves.

## References

No footage was timed and the game was not run for this spec. "Search extract" means I saw only the search result's summary, so the figure needs care.

|Reference|How it was used|What to take from it|
|---|---|---|
|[Grand Theft Wiki, Rain](https://www.grandtheftwiki.com/Rain)|Read, undated|In GTA IV some people run for any roof, some cover their heads and others use umbrellas. Copy this mix.|
|[GTAForums thread on weather](https://gtaforums.com/topic/562077-npcs-react-to-weather/)|Search extract|Players report that people in GTA V hunch in rain but carry no umbrellas. This item should do more than that.|
|[RockstarINTEL on a resident's day in RDR2](https://rockstarintel.com/a-day-in-the-life-of-a-red-dead-redemption-2-npc/)|Search extract, combined with other pages|Weather interrupts a routine, which then resumes.|
|[Shade and pedestrians, Buildings and Cities, 2025](https://journal-buildingscities.org/articles/10.5334/bc.574)|Read|In Tel Aviv, at 28 to 33 °C between 10:00 and 17:00, 71% of walkers used shade at the 1,791-person set of comparable sites. This sets the shade share.|
|[Beaufort scale, US National Weather Service](https://www.weather.gov/mfl/beaufort)|Read|Force 6 is 25 to 31 mph (about 11 to 14 m/s): "umbrellas used with difficulty". Force 7 makes walking into the wind inconvenient.|
|[Rain intensity classes](https://en.wikipedia.org/wiki/Rain)|Read|Light is below 2.5 mm/h, moderate is 2.5 to 7.6, heavy is above 7.6.|
|[Rain and walking speed, Hong Kong Polytechnic University](https://ira.lib.polyu.edu.hk/bitstream/10397/102617/1/Lam_Experimental_Study_Pedestrian.pdf)|Search extract, PDF not readable here|An umbrella often made no clear difference to speed, so a holder should not speed up.|
|[Solar glare advice, City of London](https://www.cityoflondon.gov.uk/assets/Services-Environment/solar-glare-planning-advice-note.pdf)|Search extract, PDF not readable here|Glare from more than 25° off the line of sight can usually be ignored. This sets the outer limit for squinting.|
|[Cleaner entryways, 2026](https://www.fingerlakes1.com/2026/10/21/from-snowy-boots-to-spring-mud-a-finger-lakes-guide-to-cleaner-entryway-floors/)|Search extract, combined with other pages|People stamp before they enter, and a couple of good stamps remove most of the snow.|

[Crowd](../../src/crowd.ts) draws at most 43 residents, or 26 on mobile. [Paths](../../src/paths.ts) moves them at 1.11 to 1.644 m/s on fixed looping walks. [Streets](../../src/streets.ts) builds the bus shelters. The [campus data](../../public/assets/campus.json) holds 23 of them.

## Player experience

I am standing on the sidewalk by a Ring Road bus shelter when it starts to pour. For about a second nobody does anything. Then the woman nearest me lifts an umbrella and it snaps open. A man in a hoodie tugs the hood up without slowing. Two students with nothing turn and run, and squeeze in beside the people already waiting. One more sees that it is full and hurries on with an arm over his head.

When the rain stops they do not all leave together.

In January someone stops at a door, stamps three times and goes in. On a hot afternoon two people share the shadow of one small tree. None of this pushes me while I stand still, asks me to press anything or fills a meter.

## Behaviour and numbers

All times are simulation seconds, all lengths metres and all rates mm/h of water. "Chosen" marks a value set for this game. Every random choice uses the existing `dailyDraw(id + '/' + key, date)` from [comfort](../../src/things/temperature-and-comfort/resident.ts), a number d with 0 ≤ d < 1. The date is the Toronto calendar date on the game clock, as `YYYY-MM-DD`. The same person therefore makes the same choice after a reload.

### What a person reads

Sample `environment-state.at()` at each drawn outdoor resident's feet every 0.5 s. Offset each person by 0.5 × d(`phase`). Half a second is chosen. Read the following:

- R, the local `rateMmH`, and the kind of precipitation. Set R to zero whenever `exposure` is `covered` or `inside`. Do not trust the rate alone, because a pinned rain rate is returned even under a roof.
- W, the length of the local `wind` vector. The built wind field already adds gusts and the shelter of buildings to it. Pinned wind is even and has no gusts.
- A, the apparent temperature from `resident()` in the comfort item, and its `wait` preferences.
- The sun direction and the light. The sample does not say whether the sun reaches the person, so this item tests that itself (see Shade on hot days).

Use these classes. The limits are those of the references except for the lowest one, which is chosen.

|Class|Rate R|
|---|---|
|Dry|below 0.2|
|Light|0.2 to below 2.5|
|Moderate|2.5 to 7.6|
|Heavy|above 7.6|

The game's Rain preset is 3.68 mm/h, so it is moderate. Freezing rain uses these classes too. Snow, ice pellets and mixed snow use the snow rules below. Hail counts as heavy at any rate above zero.

Rain is **sudden** when the local class rises from dry to moderate or heavy within 60 s, a chosen window. Walking out from under a roof into steady rain is not sudden. Compare the city-wide record for this test, not the local one.

### Reaction delay

After a class change each person waits D = 0.8 + 5.2 × d(`delay`) seconds before acting, from 0.8 s to just under 6.0 s. Both ends are chosen. If the class changes again during the delay, keep the timer and act on the newest class. A return to dry during the delay cancels the reaction.

### Who owns what

A resident carries an umbrella when d(`umbrella`) is below the carry share. The share is 0.55 on a day when the weather plan has at least one hour between 06:00 and 20:00 with 1 mm or more of rain, and 0.12 on other days. If there is no plan, use 0.35. All three are chosen. Read the plan from weather-system's `totals(from, through)`, which takes two instants in milliseconds and returns one sum. Call it once for each of the 14 hours and keep the answer for the day. Pinned weather is not in these totals, so tests set the draw instead. Children under 10 never carry one. Only walkers linked to a town resident can be under 10 or over 70, since the crowd's generated workers are 18 to 65.

Issue one umbrella per owner, once and for good, as a real Inventory unit keyed by the resident ID. Do this when the resident is first drawn on a day when they carry one, before any reaction. Never issue one per day, because the Inventory journal only grows and is saved whole. On a day when it stays at home, do not draw it or let them use it. Its Inventory place stays the same.

At 0.55 m the folded umbrella fits no pocket, satchel or pack (at most 0.40 m). Give its definition the socket `umbrella`, and keep it in that slot at the person's side. Taking it in hand and putting it back add two journal entries per use. Before building milestone 2, measure the saved size and commit time of 1,000 such uses. If either is too much for the save, keep the unit in its slot and draw the open umbrella as a view only. If a bags-and-carried-belongings provider later lists umbrellas, use its list and stop issuing.

Hoods and hats will come from wardrobe-generator, which is not built. Today's outfits are colour palettes, so until it is connected nobody has a hood. After that, a person has one only if the outfit worn says so.

### Choosing a rain reaction

Take the first row that applies. The shares are chosen.

|Gear|Light|Moderate|Heavy|
|---|---|---|---|
|Umbrella and a free hand|60% open it|95% open it|100% open it, then 20% also seek cover|
|Hood, no umbrella in use|50% raise it|95% raise it|100% raise it, then 45% also seek cover|
|Neither|carry on|40% seek cover, others hurry|80% seek cover, others hurry|

Use d(`rain`) for the open or raise test and d(`cover`) for the cover test. A person who fails the umbrella test is tested for a hood next. As both draws are fixed for the day, a rise in rate can only add reactions. It never takes one away.

People who seek cover **run** at 2.6 m/s when the rain is sudden and d(`run`) is below 0.75. Otherwise they walk fast. Both numbers are chosen. People over 70, anyone whose resident record lists an injury in `conditions`, anyone with a mobility aid once a provider records those (none does today), and anyone carrying a load that needs two hands never run.

Hurrying multiplies walking speed by 1.20 in moderate rain and 1.25 in heavy rain. The fastest walker then moves at 1.644 × 1.25 = 2.055 m/s, below the run. Holders of an open umbrella keep a factor of 1.00. Light rain changes no speed.

Twenty percent of people who hurry without gear hold a forearm over the head, using d(`arm`). The upper arm rises until the hand is 0.08 m above the forehead. It takes 0.45 s to raise, is held for 4 to 9 s, and takes 0.45 s to lower. The other hand stays free.

### Umbrella timeline

The umbrella uses the built `Grips` service, which already has `umbrella` profiles in an open and a `folded` variant. The open handle sits at (0.27, −0.16, 0.26) from the shoulder midpoint. Grips knows nothing about a canopy that opens. The canopy amount, the tilt and the `opened` and `closed` events all belong to this item.

Call `begin` in `reach` mode to take the folded unit from its slot, and `confirm` it at the `reached` marker. That commit puts the unit in the hand. Change from folded to open and back with `regrip`, and return the unit to its slot with `release`. Use the actor ID from `residents.resolve('city', id)`. A resident with a satchel holds things in the left hand, so mirror the pose.

|Time|Event|
|---|---|
|0.00|Decision. Check that a hand is free and that a circle of 0.65 m radius around the shaft is clear up to 2.3 m above the ground.|
|0.00–0.50|Bring the folded umbrella from the side to the front, pointing up and forward.|
|0.50|`reached`. Before this moment a cancel simply lowers the arm.|
|0.90–1.30|The canopy opens.|
|1.30|`opened`. Rain on this person stops here, not earlier.|
|1.30–1.60|Move to the carrying pose.|

These times are chosen. The person keeps walking. A cancel between 0.50 and 1.30 reverses the canopy from its current amount at the same speed. A hit at any time goes through the existing callers of `Grips.hit(actor, episode, sample)`, which drop the unit. This item never calls it. It listens for `dropped` and keeps drawing the canopy at the amount it had.

Closing takes 1.8 s: 0.0–0.4 lower to the front, 0.4–0.9 fold, `closed` at 0.9, one shake of ±12° from 0.9 to 1.3, and back to the side by 1.8. A person closes an umbrella for any of these reasons:

- The city rate has been dry for 20 s plus 40 × d(`close`) s.
- They have reached a covered place where they will stay. Closing starts only after both feet are under cover.
- They are within 1.5 m of a door they will use, and the door has no cover. The person closes while walking the last steps.
- The wind limit below is reached.

Tilt the shaft into the wind by 25° × min(1, W / 10.8). The Rain preset's 18 km/h is 5.0 m/s, which gives 25 × 5.0 / 10.8 = 11.6°. Ease the tilt over 0.6 s. At W of 10.8 m/s or more, the start of Beaufort 6, nobody opens an umbrella and holders close theirs after 0.5 + 2 × d(`gust`) s. They may open one again once W has stayed below 9.0 m/s for 10 s. The gap is chosen.

When a holder meets anybody within 1.1 m side to side, raise the umbrella 0.12 m if the holder is the taller of the two, and otherwise tilt it 10° away. Start 1.5 m before passing. Two canopies need 1.0 m between shafts, so 1.1 m leaves 0.1 m.

### Hoods and clothing

Raising a hood takes 1.1 s: hand to the edge by 0.4, over the head by 0.8 (`raised`), hand down by 1.1. It needs one free hand. Lowering takes 0.8 s with `lowered` at 0.4. The wardrobe-generator spec describes `propose`, `confirm` and `cancel` for whole outfits, so agree a hood-only change with that item first. Then ask Clothing with `propose`, start the motion only if it accepts, and call `confirm` at the marker. If Clothing refuses, the person hurries as if they had no hood. Never switch a coat or draw a hood that the skin does not have.

Besides rain, raise a hood in snow of 0.5 mm/h or more (60% of wearers) and at an apparent temperature of −10 °C or lower (70%). Minus 10 is the comfort item's own shelter limit, and both shares are chosen. Lower it 30 to 120 s after every cause has ended, at 30 + 90 × d(`lower`).

Daily outfits remain the wardrobe's decision. This item asks only for a hood, a hat, gloves or an open coat to change.

### Posture and speed in cold, wind and snow

Hunching has a weight from 0 to 1. Take the largest of these three, each limited to 0–1:

- Rain without an umbrella: R / 7.6.
- Cold: (−5 − A) / 15. It starts at −5 °C and is full at −20 °C.
- Wind: (W − 6) / 8. It starts at 6 m/s and is full at 14 m/s.

At full weight the chest leans 6° forward, the head drops 10° and the arms swing half as far. In cold alone free hands go to pockets if the clothing has them. In wind add up to 5° of lean into it. These angles are chosen. Ease every change over 1.5 s. Hand this weight to state-driven-gaits as `hunch`. Until that item exists, play it as a `personal` layer on chest, head and arms. That is the lowest layer kind and is refused with `occupied` while anything else holds those bones, so try again later. Layers are lost when the crowd releases a body. Start them again when the resident is next drawn.

At A of −10 °C or lower multiply walking speed by 1.08, a chosen factor. Use the largest speed factor, never the product.

### Going to cover

A cover place is a standing area with a local rate of zero, a roof at least 1.9 m above the floor and a free slot. Use four sources in this order of preference when the route lengths are within 5 m of each other: bus shelters, public canopies and pavilions, open public entrances, and covered walks. A private porch is used only by its household. A building entrance counts only when access rules let this person in at this hour. Only the bus shelters have usable data today. Milestone 7 registers the canopies and entrances it finds.

Look within 60 m of route. At 2.6 m/s that is at most 23 s of running, a chosen limit. A trip has one or two parts, because [Navigation](../../src/things/navigation/index.ts) can only start and end on its network of paths, and a slot inside a shelter is not on it.

- **Last leg.** Every cover place has an approach point outside its open side, 0.60 m beyond the roof posts' line and level with the slot. If the slot is within 12 m, this item moves the person itself: straight to the approach point, then straight in. Test both lines with `nav.clear` for a body of radius 0.30 and height 1.74 before starting. A front post stands at u = 0 on the davis type and at u = ±1.7 on the double type, and it has no collision. Move the approach point sideways until the body clears the post by 0.05.
- **Longer trips.** Ask Navigation for a route to the network point nearest the approach point, at pace 2.6 for a run. Take the last leg from there. Navigation's `alternatives` returns the quickest place, not the preferred one, so apply the order of preference first and pass only places of equal rank, at most three.

Run one weather route search at a time across the whole crowd, because each search starts a worker. Give up a search after 2 s. A person keeps walking their old path until the route arrives, and hurries on if none does.

Reserve the slot before leaving. Slots are 0.60 m apart, twice navigation's body radius. In a glass bus shelter, with half-length h, half-depth k and the open side towards +v:

- Slots along a row number floor((2h − 0.681) / 0.60) + 1, where 0.681 is a body radius and half a wall post at both ends. Centre the row on u = 0.
- With a bench, the back row stands at −k + 0.982. Without one it stands at −k + 0.342. Both leave a body 0.30 m clear of the solid parts.
- Add a second row 0.606 in front if its centre is still at least 0.29 inside the open edge. The roof reaches past that edge, to 1.058 on the davis type.

|Shelter type|Count in data|h, k|Slots per row|Rows|Slots each|
|---|---|---|---|---|---|
|plain or south|6|1.905, 0.846|6|1|6|
|long|11|2.857, 0.846|9|1|9|
|double|2|4.931, 0.846|16|1|16|
|club or standing|2|1.905, 0.846|6|2|12|
|davis|2|3.418, 0.939|11|2|22|

That is 36 + 99 + 32 + 24 + 44 = 235 slots. For the davis type the rows stand at 0.043 and 0.649, and 0.649 + 0.30 = 0.949 passes the open edge by 0.01 but stays under the roof. Bench seats are not used. The game leaves out a shelter that would stand in a building, too close to an entrance or in water, so register only those really built.

Fill from the back row and the end nearest the arriving person. People leave from the front row first, because a full front row blocks the back one. On arrival turn to face out over 0.5 s, and lower the arm or umbrella. If the slot is lost on the way, take another in the same place. If none is left, stop running, turn away and hurry on. People who are already running never push anyone.

Leave when the city rate has been below 0.5 for 10 + 50 × d(`leave`) seconds, or after 180 + 540 × d(`patience`) seconds in total, which is 3 to 12 minutes. Both are chosen. A person who runs out of patience hurries and does not seek cover again in the same rain. At most one person leaves a shelter every 0.8 s.

### Leaving a walk and coming back

Walkers follow a repeating path that is a function of time. When a detour begins, store the elapsed time e0 and the point P on the path. While the person is away the [Crowd](../../src/crowd.ts) `guidance` entry places them. The return trip is the outward trip reversed: a first leg out, a route if P is over 12 m away, and a last leg to P. On arrival at time e1 subtract e1 − e0 from `Stroll.time`. The path formula uses elapsed + time, so it gives P again and the person does not jump. If other code changed `time` while the person was away, add that change to the sum. Blend heading over 0.5 s.

In each frame `main.ts` runs `crowd.tick` first and the feature updates later. Navigation deletes the guidance entry in the step after arrival, whoever placed it. This item requires Navigation, so its update always comes after Navigation's. On every update while a person is away and Navigation is not moving them, write this item's own guidance entry again. The next `crowd.tick` then never draws the resident back on the old path.

A guided resident skips Crowd's own side-step, vehicle avoidance, wet test and wall test. During a leg that this item drives, repeat `nav.clear` from the body to the next 0.5 m each step, and stop while it is blocked. Navigation also cancels its trip when the resident is hit, flees or joins an encounter. Treat that as a yield, not as a failure.

### Waiting in wind and cold

A person who is waiting outside within 12 m of a shelter with free slots moves inside when W is 8.0 m/s or more, the start of Beaufort 5, or when the comfort item asks for `sheltered`. Everyone at that stop does the same after their own delay D. They fill both rows and stand with their backs to the wind. They return when W has been below 6.0 m/s for 20 s and the comfort request has ended. No resident waits for or boards a bus today. Until queues-and-waiting provides that, "waiting" means a drawn outdoor resident who stands with no walk, no seat and no post. Once it exists, an arriving bus always wins: its caller uses `release(token)` and the slot is free at once. Someone in the back row waits for the slot in front to empty.

The wind field shelters people behind buildings, but a bus shelter's glass walls do not lower W. Do not invent a second wind value. Choose the slots furthest from the open side first when the wind blows in through it.

### Puddles

Look 3.0 m ahead along the walk for a liquid puddle at least 0.02 m deep. Neither puddles-and-pooling nor the inferred puddles in the ice item is built, and the surface layer's wetness has no edges or depth. Until one is connected there are puddles only in tests. Prefer puddles-and-pooling when both exist.

Let r be the puddle's radius and c its signed distance from the walker's line. The path must clear it by a body radius, so the shift is o = r + 0.30 − |c| to the side away from its centre. If c is zero use the side with more room, and the right side on a tie.

- If o ≤ 0 do nothing.
- If o ≤ 1.2 and the shifted line is clear and dry, walk around. Ease out and back over L = max(2.0, 2.5 × o) metres with a smooth curve. The full shift holds for r + 0.30 either side of the centre. The steepest slope of that curve is 1.5 × o / L, at most 0.6 or 31°.
- If going around is blocked and the wet chord is at most 0.90 m, take one long step over it. Lengthen the previous step so that the leading foot lands beyond the edge.
- Otherwise walk through at 0.8 of normal speed with 1.3 times the normal foot lift.

The largest puddle in use has r = 1.2 m. Met head on it needs 1.5 m, which is over the limit, and its chord is 2.4 m, so the person walks through. People running for cover ignore puddles with d(`splash`) below 0.6. All limits are chosen from a normal 0.7 m step.

Keep progress along the original path unchanged and add the extra distance to the stride phase. One 0.8 m shift adds about 0.5 × 0.8² × 1.2 / 2.0 = 0.19 m on each side. The peak foot speed rises by √(1 + 0.6²) = 1.17 times, which needs no new gait.

### Ice

The ice item is a spec only, so nobody slips until it is built and connected. It owns the shuffle, the slip, the catch and the witnesses. Its spec offers this item `claim('shuffle')` and `claim('resident-slip')`, which would take that behaviour away from it. Do not call them. Listen to `onSlip`, and yield. While a person is slipping or shuffling, set this item's speed factor to 1, cancel arm gestures and drop any planned puddle step. A runner who comes within 3.0 m of visible ice changes to a walk. A slip ends a run for good. A frozen puddle belongs to ice, a wet one to this item.

### Snow at the door

Boots are loaded after 8 m of walking within the last 60 s on snow at least 0.02 m deep, read from `snowDepthM` at the feet. A person with loaded boots who is about to use a door stops 0.45 m before the closed leaf's sweep and stamps.

Crowd walkers stay on outdoor loops and never go through a door today, so until residents take trips indoors only a guided or staged person stamps. Door-handling holds a walker 0.58 m from the sill and lets no other item choose the stopping point. Add `approach(owner, fn)` to its service, called once when a resident is accepted for a door, with the actor ID, the door and the sweep. While the hold that `fn` returns is open, door-handling does not request the leaf. Every hold ends after 4 s at most, a chosen limit. The share is 85%, falling to 50% if the door is already open and someone is waiting behind.

The number of stamps is 2 + floor(3 × d(`stamps`)), so 2, 3 or 4. Each lasts 0.42 s: the foot rises 0.16 m by 0.20 s, hits at 0.32 s and holds to 0.42 s. Feet alternate. Add 0.30 s to settle, giving 1.14, 1.56 or 1.98 s in total. If someone stands within 1.5 m behind, use 2. Each contact sends `stamp` with foot, position and strength for the sound and snow items. After the last contact the boots are clean. A cancel puts the raised foot down within 0.15 s, keeps the remaining load, and sends no more events. Never stamp in a vehicle lane or on a stair.

### Low sun

Let θ be the angle between the person's level forward line and the sun. The glare weight is g = 1 − smoothstep(10°, 25°, θ), and it is zero when the sun is down, the person is in shade, or the cloud amount exceeds 0.6. The outer limit is the glare reference's, the inner one chosen. At g of 0.25 or more the person squints and lowers the head by 6° × g.

Someone whose g has stayed at 0.5 or more for 1 s may shade their eyes with a free hand. Thirty-five percent of people do it, using d(`shade-eyes`), and nobody with sunglasses or a brim does. The hand rises in 0.5 s, holds for 1.5 to 4.0 s, and lowers in 0.5 s. It touches the brow at 0.5 s with the palm down. Wait 12 to 30 s before a repeat. The arm uses a `gesture` layer, so a held object always wins.

Worked example: the sun is 8.09° high. Walking straight at it gives θ = 8.09° and g = 1. Heading 15° to one side gives acos(cos 8.09° × cos 15°) = 17.0° and g = 0.55. At 30° to one side θ is 31.0° and g is 0.

### Shade on hot days

Shade seeking starts when the comfort item returns `shade`, at an apparent temperature of 30 °C or more, and the sun is direct. Seventy-one percent of walkers take part, the measured share. Use d(`shade`).

- **Walking:** compare the sun on lines 0.4 and 0.8 m to each side, still on the same path surface. Move to the nearest line that gives at least 6 m of continuous shade ahead. Ease over 3 m.
- **Waiting or standing:** go to a free shaded standing point within 12 m, with 0.60 m between people. Stay until the reason for waiting ends, or move again when the sun has reached the person for 20 s.
- **At 40 °C or more** the comfort item asks for indoors. Use a public entrance through the cover rules, at a walk.

No built service answers whether a point is shaded. The shadow test inside environment-state is private, and the sight test in perception ignores tree crowns and roofs and treats glass as a wall. This item therefore casts its own line from 1.5 m above the ground towards the sun, 40 m long. Test it in this order:

1. Solid barriers and buildings from Physics, leaving out everything registered as glass. The builder must list which barriers are glass, starting with the bus shelters.
2. Roofs registered as cover, unless they are marked as glass. The glass canopy over the south doors of Physics is cover but not shade.
3. Tree crowns. Take position, height and kind from the campus trees and the width from `canopy()` in `src/canopy.ts`, and measure one centre height and radius from each crown mesh at build time.

A crown gives shade only when it has leaves. Seasonal-phenology knows the leaf dates, but the game still draws every tree in full leaf all year. Use its `cover` for the species, with 0.5 as a chosen limit, and treat an unknown species as leafy from 15 May to 15 October.

Cast at most 40 of these lines per frame across the crowd, a chosen limit.

Two walkers must never swap sides through each other. If the shaded line is taken within 1.0 m, stay put.

### Which rule wins

The highest applicable row controls the body. Lower rows wait and are tested again when it ends.

1. Physics, falls, injuries, arrests and evacuation.
2. Fleeing, fights and other encounters.
3. Slips and shuffling from the ice item.
4. Boarding, a door in use, a road crossing in progress.
5. A committed held-item action or conversation.
6. Going to cover, then waiting in cover.
7. Door stamping.
8. Umbrella, then hood.
9. Puddle step, then shade line.
10. Arm over head, then shading the eyes.
11. Posture and speed.

A person already on a road finishes crossing before turning for cover. People talking to the player finish the line, then react. Workers at a post, drivers, riders, police on a call and anyone seated indoors do not seek cover. Seated people outdoors in moderate or heavy rain stand and use the same table, provided that their seat owner releases them.

## States and edge cases

Each resident has one record: `dry`, `noticing`, `reacting`, `travelling`, `sheltered`, `returning` or `yielded`. Clothing, hands and posture are separate small states, so a sheltered person can close an umbrella.

- **Seen in the middle of rain:** a resident who becomes visible more than 6 s after a class change starts in the settled state. The umbrella is already up and no opening is played.
- **Sent out of view while sheltering:** keep the slot and the walk's stored time for 60 s. If the resident is drawn again, restore them in the slot. After 60 s release it and place them back on the path when nobody can see the point.
- **Rain stops during a run:** finish the run if under 3 m remains. Otherwise turn back and return to P.
- **A route arrives late:** discard it unless resident, generation, weather class and slot reservation all still match.
- **Path blocked:** Navigation has no `blocked` event. It sends `invalidated` and plans again by itself, without a limit. Allow that once. On the second `invalidated`, or on `failed` or `unreachable`, cancel the trip and walk back to P. If that also fails, wait in place until it clears. A blocked last leg waits 3 s, then does the same.
- **Shelter destroyed or closed:** release every slot. People inside react to the current rain as new, each with a fresh delay.
- **Two people, one slot:** the lower resident ID wins if both ask in the same tick. The other gets the next slot.
- **Walls, glass and floors:** cover, puddles and shade are always tested at the person's own floor level. A person never reaches a slot through glass. The route must enter by the open side.
- **The player takes a slot:** it counts as occupied when the player's centre is within 0.45 m. Residents never shove a player who stands still. The crowd already keeps a player who walks into a standing resident 0.69 m away, and that stays. A player walking into a full shelter is therefore stopped by the people in it.
- **The player hits or bumps someone:** encounters and physics take over. The reservation is released and the umbrella follows the grip item's rules.
- **Umbrella lost or stolen:** the resident now has no umbrella and is tested again after a new delay.
- **Hands full:** two occupied hands block umbrella, hood, arm and eye shading. Posture, speed and cover still work.
- **Provider not connected:** its reactions do not happen, and posture uses the fallback layers. The QA report lists what is not connected.
- **Something required is missing or fails:** there is no fallback. Either one stops every feature, and the game does not open. In `setup`, skip a bad shelter with a note in the QA report and do not throw. An error in `update` stops only this item and whatever requires it, so `teardown` must remove its guidance entries, layers and reservations and leave people on their walks.
- **Weather unknown:** if exposure is `unknown`, keep the last state for 5 s, then treat the person as dry without starting a closing animation until a valid reading arrives.
- **Pause, sleep and fast travel:** pause freezes all timers. After a time jump over 6 s, recompute settled states with no animation and no backlog of events.
- **Save and load:** save nothing here. Inventory saves umbrellas, and Clothing will save hoods. On load, an umbrella that was in a hand goes back to its slot before the first draw. Daily draws and current weather recreate the rest. Anyone travelling at the save is back on their path. Staged test people, test objects and pins are not saved.
- **Changed date:** draws change at midnight. A person in the middle of a reaction keeps the old draws until it ends.

## Interfaces

Put the code in `src/things/weather-reactions/`: `decide.ts` for pure rules, `slots.ts`, `puddles.ts`, `sun.ts`, `umbrella.ts`, `index.ts` and `thing.ts`. The descriptor's `requires` lists only built things: game-clock, environment-state, weather-system, temperature-and-comfort, resident-model, navigation, held-props-and-grips, inventory-and-ownership, character-animation, door-handling and seasonal-phenology.

The host has no optional lookup. `ctx.get` throws for any ID that is not in `requires`, and an ID in `requires` that is not in the catalogue stops the game from starting. For the items that are not built (ice-and-black-ice, snow-cover-accumulation, wardrobe-generator, state-driven-gaits and puddles-and-pooling) copy the pattern in `src/things/seasonal-phenology/thing.ts`: make `requires` a getter that adds an ID only when `catalogue()` contains it, and call `ctx.get` under the same test. Such an item is "connected" once it is in the catalogue. None of them may require weather-reactions in turn, because the host rejects a cycle.

### What this item provides

`ctx.get('weather-reactions')` returns:

- `decide(reading, gear, draws)`, a pure function that returns class, umbrella, hood, cover, run, speed factor and hunch weight. weather-body-responses can use it for its resident side. The player item keeps control of the player.
- `state(id)`, an immutable copy of one resident's record, or nothing.
- `registerCover(owner, {id, slots, entry, roof, kind, open(person, time)})`, which returns a remove function. It rejects duplicate IDs, slots closer than 0.60 m and slots without cover.
- `reserve(person, coverId)` and `release(token)`. Releasing twice does nothing.
- `subscribe(owner, fn)` with `noticed`, `opened`, `closed`, `raised`, `lowered`, `departed`, `arrived`, `refused`, `returned`, `stepped`, `stamp` and `shaded`. Each has resident ID, sequence, time, position and cause. Deliver after the update, once each, and isolate a listener that throws.

bus-shelters-and-stop-amenities and park pavilions should register their own cover later. Until then this item registers the shelters that were really built, out of the 23 in `streetPlan.posts`, with `shelterSize`.

### What it uses

|Provider|Call|
|---|---|
|environment-state|`at` at the feet, `current` for the city class, `subscribe` for changes|
|temperature-and-comfort|`resident`, `chooseWait`, `dailyDraw`|
|weather-system|`totals`, 14 hourly calls for the day's umbrella share|
|resident-model|`resolve('city', id)` for the resident ID, age and `conditions`|
|seasonal-phenology|leaf `cover` by species|
|held-props-and-grips|`register`, `begin`, `targets`, `confirm`, `regrip`, `release`, `cancel` and events|
|inventory-and-ownership|one issue per owner for good, `get`, `held`, and a fresh `preview` before each commit for the `expected` revisions|
|navigation|`plan`, `guide`, `cancel`, `clear` and events|
|door-handling|the new `approach` hook described under Snow at the door|
|wardrobe-generator, not built|`outfit`, `propose`, `confirm`, `cancel`|
|ice-and-black-ice, not built|`sample` and `onSlip` only|
|snow-cover-accumulation, not built|`sample` for depth at each step. Until then use environment `snowDepthM`|

### Shared code

Make five small edits. Keep every current caller working when the thing is absent.

1. In `src/crowd.ts` add an optional `running` to `Guidance`, and let `tick` copy it into the pose. Navigation creates entries without it, so existing trips look the same. For a run on a Navigation trip, set it on the entry after each Navigation update. `Crowd` already has a `hold`, the ID of the person paused for talk, so do not reuse that name.
2. Add one `react?(resident)` hook in `Crowd.tick`, called after the walk is sampled and the unseen are skipped, and before the nearby-player side-step. It returns the sideways shift, extra stride distance and speed factor that this item decided in its last update. Crowd's own tests check only the moves that Crowd makes, so the hook's caller must test the shifted point with `phys.blocked`, `plan.at` and `phys.wet`, as the player side-step does, and drop the shift if any fails.
3. Apply the speed factor f as `route.time += (f − 1) × dt` from this item's update. Several other places write that field: tram crossings in Crowd, coach clearing in `boarding.ts`, the talk pause and fleeing in Connections, encounters, door waiting, `trail-host.ts` and world-streaming. Remember the value after each write. If it differs at the next update, something else moved the walker, so skip the factor for that frame. Never let f go below 0.
4. In `src/main.ts` add a `weatherReactionsQA` getter beside the others, on localhost with `?qa` only.
5. In door-handling add the `approach` hook.

Callers to retest are tram crossings, coach avoidance, companions and dog walkers, `messaging-backend/travel.ts` (which refuses a resident with a walk or a guidance entry), level-of-detail residents, encounters and the door residents. A dog walker takes the dog along or does not seek cover. A pair stays together: the companion copies the leader's choice and needs two slots.

`weatherReactionsQA` offers `stage(actors)` to put existing crowd residents on given straight walks with given gear and draws, `threshold`, `puddle`, `cover`, `wall`, `shade` and `leaves` to add or set test objects, `state`, `trace`, `stats` and `reset`. `stage` must use residents with numeric crowd IDs, because Crowd draws nobody else. `provide(kind, api)` puts a test `clothing`, `puddles`, `ice` or `snow` provider in place of a missing one, and throws for any other kind. Reset restores the crowd exactly.

## Coverage

The rules read local data, so they apply to every outdoor resident on the whole Waterloo and Kitchener map, on every surface and floor, with no campus-only logic.

Four parts of the request also need other items: hoods and daily dress (wardrobe-generator, winter-outerwear), slips on black ice (ice-and-black-ice) and squinting eyelids (facial-expression-and-speech).

The final milestone adds a coverage report. For every loaded map tile it lists shelters, slots, canopies, public entrances with a covered area, and doors that can be stamped at. Every one of the 23 shelters must have its listed slots or a written reason.
Residents who are not drawn get no route, no gesture and no reservation. ambient-population-density decides how many people are out in bad weather. This item supplies only the settled state when one appears.

## Art direction

The only new object is a compact folding umbrella. Match the built grip profile: a canopy 1.00 m across, its underside 0.406 m above the handle centre and 0.074 m deep, a 0.016 m shaft and a 0.14 m handle. Folded length is 0.55 m. Use eight fabric panels with a shallow scalloped edge, eight thin ribs, a small tip and a hooked black handle.

Colours are 55% black, 15% navy, 10% dark grey, and 5% each of red, forest green, yellow and clear plastic. These shares are chosen. There are no logos. Wet fabric is slightly darker and smoother. Draw clear plastic as pale frosted fabric to avoid a transparent pass.

Build it from code at load, with one mesh and two shapes blended for opening and closing. Limit it to 400 triangles. Draw all umbrellas as one instanced mesh, plus one shadow draw. Forty-three umbrellas are at most 17,200 triangles. Compare it with photographs of compact umbrellas, open and folded.

**Reduced detail.** Decisions, positions, umbrella state, tilt and shadows never change with distance. At 540 pixels high with a 56° view one metre covers 507.8 / d pixels at d metres. Small effects may stop only where they fall under half a pixel:

- Eyelid movement of 0.004 m may stop beyond 9 m, where it covers 0.23 pixels.
- Head lowering that moves the face 0.02 m may stop beyond 22 m, where it covers 0.46 pixels.
- Shoulder movement of 0.03 m may stop beyond 32 m, where it covers 0.48 pixels.

Scale these distances with the real pixel height. Between full and reduced detail from the same pose, no pixel may differ by more than 8 of 255 in any channel, a chosen limit.

## Milestones

```json
[
  {"title": "People notice rain and cold and change how they walk", "goal": "Drawn outdoor residents read the weather at their own feet, react after different delays, hurry without gear, hunch in rain, wind and cold, and can be staged and traced for testing."},
  {"title": "Umbrellas open, tilt into the wind and close again", "goal": "Residents who own an umbrella open it in the rain with the right hand and clearance, tilt it with the wind, give way to each other, and put it away when the rain ends or the wind is too strong."},
  {"title": "People run for cover in sudden rain and come back", "goal": "Residents without gear reserve a place under a roof, run or hurry to it by a clear route, wait there facing out, turn away when it is full, and return to their walk without jumping."},
  {"title": "Bus shelters fill up in wind and cold", "goal": "People waiting near a stop move into its shelter in strong wind or severe cold, fill its rows without touching, leave for an arriving bus and spread out again when the weather eases."},
  {"title": "Hoods go up and people step around puddles", "goal": "The hood, puddle and ice-yielding rules work with test providers, and start working in the city on their own once wardrobe-generator, a puddle item and ice-and-black-ice are in the catalogue."},
  {"title": "Snowy boots, low sun and hot days", "goal": "Residents stamp snow off before a door, squint and shade their eyes when they face a low sun, and use walls and leafy trees for shade in the heat."},
  {"title": "Weather reactions across Waterloo and Kitchener", "goal": "The same rules work at every placed shelter, public entrance and street on the whole map, within the frame budget, with a coverage report and a full detail comparison."}
]
```

## Acceptance checks

None of these checks has been run. Run them on Ralph in Chrome at 960 × 540, scale 1, seed 17, once `weatherReactionsQA` exists. Positions are metres east and south, and "ground" is the game's terrain height there. Yaw and pitch are radians, and positive pitch looks down. The player view is the normal following camera. The wide view is a separate fixed 56° camera that is recorded independently. Record both for every check that names both. The wide lens is at the stated point. Stand the player still with free hands, and give no input unless one is listed.

|Pose|East, south|Height|Yaw, pitch|
|---|---|---|---|
|S player|70.737, −290.666|ground|1.055, 0.12|
|S wide|75.409, −304.310|ground + 8|2.224, 0.40|
|E player|165.012, −371.311|ground|−1.412, 0.16|
|E wide|162.012, −370.832|ground + 7|−1.412, 0.40|

S looks at the davis shelter at (62.70, −294.59) on Ring Road, worked out from the campus data. The wide lens faces the open side from 16 m, over the road. The player stands on the sidewalk at u = −8, v = 4.0, 8.7 m away, because the curb is at v = 4.59 with a bus lane beyond it. A bus sign stands at u = −4.1, v = 4.0. In the shelter's own frame, u runs along it and v points out of the open side: east = 62.70 − 0.6075u + 0.7943v, south = −294.59 − 0.7943u − 0.6075v. The sidewalk runs along v = 2.6. E looks east across the plaza at Engineering 7, towards a tree at (176.776, −373.190). Confirm that nothing blocks either view, and move the camera, not the test, if something does.

**What exists now.** The capture harness, the pins and the crowd are built. Milestone 1 delivers `weatherReactionsQA` with `stage`, `state`, `trace` and `reset`. Later milestones add the test objects and providers their checks use.

**Setup for each check.** Use one capture harness case per run and date, with `when` for the date and minute, `seed` 17 and the player pose as `pose`. Register a `weather-reactions` fixture with the harness that calls `reset` and `stage`. Pin the weather with `walk.environmentQA.replacePins('weather-reactions-test', {...})`, and end with `clearPins` for the same owner. The harness applies fixtures once, so change a pin during a run between two ticks: "at 2.0 s" means after tick 120. Every pin call replaces that owner's whole set, so repeat the values that stay.

Pin `precipitation` with every `rateMmH`, and `none` for dry. Pin wind as `windEast` and `windSouth`. Apparent temperature cannot be pinned. With wind 0 it equals `celsius` at 0 °C and below, and with 20% humidity it equals `celsius` at 29.9 and 33 °C. Pinned rain is reported under roofs too, so these checks also test the exposure rule.

Stage the listed people and hide the other people and vehicles. Force one draw, check `state` for each person, then start the clock at 0. Wait on named events, never on a fixed sleep. Use 60 steps per second. The first sample may be up to 0.5 s after a change, so ranges below include it. "Line" means u from 14 down to −14 at v = 2.6, at 1.40 m/s, starting at (56.260, −307.289). Unless stated, use 12:00 on 6 October 2026, 9 °C, wind 0.

1. **Milestone 1, normal and wide.** At S, six people without gear start on Line at u = 14, 12.5, 11, 9.5, 8 and 6.5 with cover draws of 0.99 and delay draws 0, 0.2, 0.4, 0.6, 0.8 and 0.99. At 2.0 s pin rain at 5.0 mm/h. Delays are 0.80, 1.84, 2.88, 3.92, 4.96 and 5.95 s. Each `noticed` event must come between 2.0 + D and 2.5 + D. Nobody seeks cover, since 0.99 is above 0.40. Speed becomes 1.40 × 1.20 = 1.68 m/s within 2%. Hunch weight is 5.0 / 7.6 = 0.66. No two people change in the same 0.2 s.
2. **Milestone 1, edge, normal and wide.** Repeat with one person and D = 0.80 s. Pin rain at 2.0 s and dry at 2.4 s. Nothing may change. Then hold 0.19 and 0.21 mm/h for 10 s each: the first is dry and the second light, and neither changes speed. Then use no rain, wind 0 and `celsius` pinned at −5, −12.5 and −20. The cold weights are 0, 0.50 and 1.00, and at the last two speed is 1.40 × 1.08 = 1.51 m/s. With no clothing, gait, ice, snow or puddle provider in the catalogue, check 1 must finish with no console error and list all five as not connected.
3. **Milestone 2, normal and wide.** At S, one umbrella owner on Line has delay draw 0. Pin rain at 3.68 mm/h and wind at 5.0 m/s across the walk at 2.0 s. The decision comes between 2.80 and 3.30 s and `opened` between 4.10 and 4.60 s. The person never stops walking and keeps 1.40 m/s. The canopy tilts 11.6° into the wind within 1°. Its underside clears the head or hat by at least 0.05 m on every frame, and the hand stays within 0.005 m of its grip. Rain on the person, a flag in `state` that this milestone adds, ends only at `opened`. Inventory shows the unit in the hand after `reached` and in its `umbrella` slot after closing, with the same key throughout.
4. **Milestone 2, edge, normal and wide.** Two owners walk towards each other on Line, 0.7 m apart sideways, with umbrellas up. They pass without the canopies crossing, one raised 0.12 m or tilted 10°. Then raise the wind to 10.7 m/s for 5 s: both stay open. At 10.8 m/s both send `closed` within 0.5 + 2.0 + 0.5 + 0.9 = 3.9 s. At 9.5 m/s for 15 s nobody reopens. At 8.9 m/s both may start to reopen after 10 s, plus their own delay. Cancel an opening at 0.40, 1.00 and 1.29 s. No `opened` event may follow.
5. **Milestone 3, normal and wide.** At S, one person without gear starts on Line with delay draw 0.5, cover draw 0 and run draw 0. Pin 8.0 mm/h at 2.0 s. D is 0.8 + 2.6 = 3.40 s, so the decision comes at 5.4 to 5.9 s. By 5.4 s they have walked 7.56 m, to u = 6.44. The slot is at u = 3.0, v = 0.043 and its approach point at u = 3.0, v = 1.539. The way there is 3.60 + 1.50 = 5.10 m, or 1.96 s at 2.6 m/s, with no route search. By 5.9 s it is 1.71 s. `arrived` must fall between 7.3 and 8.2 s, which allows 0.5 s for turning. The body enters by the open side, never crosses glass and ends facing out. No frame shows it back on the old path. Repeat with the person standing at u = 18, v = 2.54 from the start. That is 15.0 + 1.5 = 16.5 m, so Navigation must bring them to the last leg. With 2 s for the search, `arrived` falls between 11.7 and 14.8 s.
6. **Milestone 3, normal and wide.** Continue the first run of check 5. Pin the weather dry at 20.0 s with leave draw 0. `departed` comes between 30.0 and 30.5 s. On `returned` the position is within 0.02 m of the stored point P, the next frame moves at most 0.03 m, and the walk continues in its first direction.
7. **Milestone 3, edge, normal and wide.** Stage 24 people around the shelter who all want cover. The shelter has 2 × 11 = 22 slots. Exactly 22 arrive, 2 send `refused` and hurry on, and no two standing centres are closer than 0.59 m. Repeat with the shelter's cover entry removed at 6.0 s, then with a test `wall` across the open side, then with the rain ending while one runner has 5 m left. Nobody freezes, and every reservation is released. With the wall, each person makes at most one new route attempt. Knock down one runner through the existing `city.hit`: the fall wins and their slot is free on the next step.
8. **Milestone 4, normal and wide.** At S, stage 12 people waiting along v = 3.2 from u = −6 to 5, 1 m apart. Pin dry weather with wind at 7.9 m/s for 10 s. Nobody moves. At 8.0 m/s everybody walks in after their own delay. All 12 slots are within 12 m, so no route search is needed. Eleven stand in the back row and one in front. All are inside within 6.0 + 0.5 + 12 / 1.11 + 5 = 22.3 s, where 5 s is a chosen allowance for waiting on each other. They do not run. At 6.1 m/s for 30 s they stay. At 5.9 m/s they start leaving after 20 s, no closer together than 0.8 s.
9. **Milestone 4, edge, normal and wide.** Repeat with wind 0 and `celsius` pinned at −9.9, where nobody moves, and then −10.0, where all go in. Use a case whose `pose` puts the player at u = 0, v = 0.043, which is east 62.734, south −294.616. That slot stays empty, nobody comes within 0.59 m, and the still player's position does not change. Ten people fill the rest of the back row and two stand in front. Then call `release(token)` for four people, including both in front, as a boarding provider will. They leave at once and their four slots are free.
10. **Milestone 5, normal and wide.** At S, using the test clothing and puddle providers, one person with a hood and one without walk on Line in 3.68 mm/h rain. Until wardrobe-generator exists this checks the arm motion and the calls, not a hood that can be seen. A test puddle with r = 0.60 lies at u = 0, v = 2.5. Here c is 0.10, so the shift is 0.60 + 0.30 − 0.10 = 0.80 m to v = 3.4, and L is 2.0 m. The body centre stays at least 0.89 m from the puddle's centre and returns to v = 2.6 within 0.02 m. The hood is up 0.8 s after its motion starts. The other person shows no hood and hurries.
11. **Milestone 5, edge, normal and wide.** Centre puddles on Line with r of 0.40, 0.90, 0.91 and 1.20. Shifts are 0.70, 1.20, 1.21 and 1.50 m. The first two are walked around if clear, and the last two are walked through at 0.8 speed. Block both sides of the 0.40 puddle, whose 0.80 m chord is stepped over in one step. Freeze it, and no side-step happens. Send `onSlip` from the test ice provider: this item sends nothing until the slip ends. Repeat with the real ice item once it is built. Give a hooded person two full hands and the hood stays down.
12. **Milestone 6, normal and wide.** At E, on 20 January 2027 at 12:00, clear, `celsius` −5, wind 0 and `snowDepthM` pinned at 0.05, stage one person walking 10 m to a test door threshold 6 m in front of the player. The threshold stands in for a door, since crowd walkers use none. The share draw is 0. Stamp draw 0.4 gives 2 + floor(1.2) = 3. Expect 3 `stamp` events, alternating feet, 0.42 s apart, and 3 × 0.42 + 0.30 = 1.56 s in total within one frame. The planted foot does not slide more than 0.005 m. Repeat after only 7 m of snow, and there are none.
13. **Milestone 6, normal and wide.** At E on 20 March 2027 at 18:45, clear, stage three people walking towards the player with headings of 0°, 15° and 30° from the sun. I calculated a sun height of 8.09° and a yaw towards it of 1.705. Pin `cloud` 0. First confirm with this item's own shade test that the sun is direct at each person, and use the QA `shade` override to mark the site unshaded if a building blocks it. Weights are 1.00, 0.55 and 0 within 0.02. With eye draws of 0 the first two raise a hand after 1 s, touch the brow 0.5 s later and lower it within 5 s. The third does nothing.
14. **Milestone 6, edge, normal and wide.** At E on 15 July 2027 at 15:30, clear, `celsius` 33, `humidityPct` 20 and wind 0, the calculated sun height is 56.5°. Stage four waiting people in the sun within 12 m of the tree with shade draws of 0, 0.3, 0.7 and 0.72. The first three move and the last stays, as the limit is 0.71. Every new standing point must test as shaded, and the picture must show shadow on the head or chest. Repeat with `celsius` 29.9, then with a test glass `cover` beside the tree, then with the QA `leaves` value at 0. In that last case the tree is still drawn with leaves, so check `state` only. Nobody moves for shade in the first case, and glass and bare branches are never chosen.
15. **Milestone 7, normal and wide.** Without staging, visit the shelters at (263.14, 116.07), (1289.53, 650.45) and (−374.02, −495.93), with the wide lens 16 m out from the open side as at S. Stand the player 6.5 m out at the first and third. At the second that point is on Erb Street West, so stand on the sidewalk beside the shelter as at S. If the harness rejects a pose, move along the sidewalk and record the new point. Pin 8.0 mm/h for 60 s. If six or more people are drawn they show at least three different reactions, and no slot is used twice. If fewer are drawn, record the number and repeat with six staged. Then at one real registered door in Waterloo and one in Kitchener, place the player 4 m out along the door's outward line, clear of any road, in snow. Stage one person to use the door through door-handling's `route(actor)`, which only its own test code calls today. They stamp outside the leaf's sweep, the hold ends, and door-handling takes them through.
16. **Milestone 7, edge, normal and wide.** Run the coverage report. It lists all 23 shelters and 235 slots, or a reason for each missing slot. Start rain, then teleport the player 500 m. Residents near the new place already have umbrellas up and play no opening. Reload while an unstaged umbrella owner is running or holding it, then pin the same rain and date again, since pins and staged people do not survive a reload. The same city ID is on its walk, owns one umbrella with the same key, and makes the same choice. Skip six hours in the rain with the clock's QA control and no old events arrive.
17. **Milestone 7, detail, normal and wide.** At S and E, freeze a frame with 43 residents in rain. Force full detail, draw, force reduced detail and draw again. No pixel differs by more than 8 of 255. Repeat at 21, 23, 31 and 33 m from one resident.
18. **Milestone 7, performance, normal and wide.** On a normal local page with `?qa`, not the frozen capture page, compare the same view at S with the thing off and then on, with 43 residents (26 on mobile) in 8.0 mm/h rain. Over 60 s after a 10 s warm-up, added update time is at most 0.25 ms on average and 0.8 ms at the 99th percentile. Added draws are at most 2 and added triangles at most 17,200 before shadows. At most one weather route search is open at any time. After 20 rain cycles the counts of layers, listeners, reservations and guidance entries return to their starting values. The time limits are chosen shares of a 16.7 ms frame, and nothing here has been timed. Before milestone 1, measure the same view without this item, and the cost of one `environment-state.at()` call, because 43 people need 86 each second. Also report the slowest Inventory commit for an umbrella. Places reserved for home visitors lower the 43, so record the real count.

## Out of scope

- The player's own reactions: weather-body-responses and held-item-use.
- Slips and shuffling: ice-and-black-ice and ice-and-snow-footing.
- Clothes: wardrobe-generator, winter-outerwear and clothing-wear-dirt-and-wetness.
- Gaits, eyelids and speech: state-driven-gaits, locomotion-gaits and facial-expression-and-speech.
- Puddles and splashes: puddles-and-pooling and water-spray-and-splash-effects.
- Rain, snow, wind and roof drips: weather-system, rain-rendering, wind-field and runoff-and-drips.
- New shelters, bench seating and bus queues: bus-shelters-and-stop-amenities and queues-and-waiting.
- Sounds: weather-audio and surface-footstep-foley, using the events here.
- How many people go out: ambient-population-density and daily-routine-planner.
- Umbrellas blown inside out and newspapers held over heads.
