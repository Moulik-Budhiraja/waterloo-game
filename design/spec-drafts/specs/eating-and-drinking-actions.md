# Eating and drinking actions

## Summary

This item gives everyone in the city believable ways to eat and drink: cutlery and chopsticks, noodles, food on the move, shared pizza, meals at desks and picnics on grass. Each action is a timed body track with marked contacts, fitted to the food in the hand. Residents then bin, carry or drop the packaging, according to personality. Dropped litter stays. Portions and doses remain with the food item, and hunger with the resident model. The player never has to eat.

## References

Links were read on 24 December 2026. Timings come from this repository or published studies, or are marked chosen. None was measured from video.

**Reference games**

- [Red Dead Redemption 2 coffee clip](https://tenor.com/view/arthur-morgan-arthur-morgan-coffee-red-dead-redemption-2-gif-17671410240397805630), 27 April 2025. The [grip spec](held-props-and-grips.md) counts its frames: each lowering interval takes 0.60 s. It gives no figure for the lift.
- [Red Dead Redemption 2 resident drinking from an invisible glass](https://gamerant.com/red-dead-redemption-2-npc-drink-invisible-glass/), Game Rant, 31 May 2022. The body keeps drinking when the glass is missing. So no eating track here may start without its loaded, fitted prop.
- [The Sims 4 Glutton trait](https://sims.fandom.com/wiki/Glutton_(The_Sims_4)), seen in a search extract. These Sims eat more sloppily, so personality should show in how someone eats and cleans up.

**How people really eat**

- [Accuracy of wrist motion tracking for counting bites](https://arxiv.org/pdf/1806.05352), Shen and others, 2017 journal version, arXiv copy 2018. In a university dining hall 271 people took 24,088 bites, on average 14.7 s apart with a standard deviation of 5.6 s. Table III gives the intervals B used below. The head moves towards the plate for food that spills easily.
- [History of chopstick research](https://marcosticks.org/history-of-chopstick-research/), 13 January 2020. In the standard grip the thumb, index and middle fingers move the top stick. A [training chopstick patent](https://patents.google.com/patent/US11246436B2/en), read as a search extract, says the lower stick is held still and the pair can open to 40 degrees or more.

**How people really dispose of packaging**

- [Littering in Context](https://assets.simpleviewinc.com/simpleview/image/upload/v1/clients/poconos/Wesley_Schultz_Littering_in_Context_424d3580-a9ff-41c8-a25d-5c510ceebf97.pdf), Schultz and others, Environment and Behavior 45(1), 2013, observed in spring 2008. Of 1,962 disposals at 86 American sites, 342 or 17% were littered: 12% within 9 feet of a bin and 30% at 60 feet or more, and 26% for ages 18 to 29, about 15% from 30 up and 13% below 18. Each step on a 0 to 10 scale of litter already present added 2 percentage points.

**Waterloo and Kitchener**

- [City of Waterloo nuisance bylaw](https://www.waterloo.ca/en/living/nuisance-bylaw.aspx), amended 23 February 2026. Leaving refuse in public anywhere but a garbage or recycling container is littering.
- [Waterloo Park picnic areas](https://www.waterloo.ca/parks-and-trails/waterloo-park/book-a-picnic-area-in-waterloo-park/). Alcohol is not allowed and groups must use the park's bins.
- [University sorting guide](https://uwaterloo.ca/sustainability/operations/waste/sorting-guide) and [receptacle standard](https://uwaterloo.ca/plant-operations/services/campus-services/custodial-services/waste-management/waste-receptacle-standard). These give the streams used below, and pizza boxes go in cardboard. Outdoor stations run garbage, recycling, paper from left to right.
- [Campus Pizza menu](https://www.doordash.com/store/campus-pizza-waterloo-1421059/), read as a search extract. Sizes are 10, 12, 14 and 16 inches and a 25 inch Big Kahuna.
- [Gol's Lanzhou Noodle](https://andrewcoppolino.com/restaurants/gols-lanzhou-noodle-open-for-business/), read as a search extract. Noodles come in a large bowl of hot broth.

**Project sources**

[Food and drink items](food-and-drink-items.md), [held props and grips](held-props-and-grips.md), [restaurant seating](restaurant-seating.md), [personality traits](personality-traits.md), [sit anywhere](sit-anywhere.md), [study space kit](study-space-kit.md), [kitchenware and pantry](kitchenware-and-pantry.md) and [character animation](character-animation.md). Sitting-leaning-lying-poses has only a wishlist entry.

## Player experience

At lunch on the south campus tables, two people face each other over their food. One works through a rice bowl with chopsticks, dipping her head to each mouthful. The other puts his fork down and takes a drink. She drops her empty bowl in the bin by the path. He leaves his wrapper under the bench, and it is still there when I come back.

Walking to class I pass a student drinking coffee without breaking stride. Someone else is halfway through a burrito, the foil folded further down each time I look. A man carries an empty can until he passes a bin.

Outside a residence four friends share a pizza. Only one hand goes in at a time. The cheese stretches and snaps, someone polite waves off the last piece and the greedy one takes it.

In the library a student types, takes a bite of a sandwich and types again. On a warm afternoon people picnic on the grass. When rain starts, they pack up and go.

When I eat, I press the same button as always, and my character uses the right motion for what I hold and where I am. I can keep walking, and a punch makes me drop my food. If I throw my can on the grass, it stays there, and somebody tidy may pick it up.

## Behaviour and numbers

Lengths are metres unless millimetres are named, angles are radians and times are real seconds unless game minutes are named. The game clock normally runs at real speed, so one game minute is 60 real seconds.

### What this item decides

It chooses the motion, utensil, hand and support. For residents it also decides when each mouthful happens and what becomes of the packaging. The present consume action, and later eat-and-drink, decides when the player eats. If two owners disagree, this order wins: physical reaction, grip refusal, seat or pose owner, food owner, this item.

### Real food and ambient food

The food journal never forgets. In Node, with a stand-in for Three.js, forty four-portion meals issued, eaten and discarded through `Journal` left 1,007,601 characters of records, about 25,190 per meal. Roughly 200 meals would fill the common browser limit of about 5 million characters. So there are two kinds of meal.

- **Real** meals use journal units: the player's food, gifts, slices the player takes, and meals staged by the test control.
- **Ambient** meals are everyone else's. Each is this item's own row: person, recipe key, start instant, C, K and place. Portions follow from the clock, and the serving is drawn from the recipe key. There is no inventory unit, journal write or theft prompt, and nothing is saved while the meal lasts. The meal ID is `[person, start instant]`.

### The common mouthful

Existing timings stay, because the food journal accepts a portion only when more than 1.48 s has elapsed. Every track below ends at 1.48 s and shares these stages.

|Stage|By hand or from a vessel (existing)|Fork, spoon or chopsticks|Noodles|
|---|---:|---:|---:|
|Press or resident start|0|0|0|
|Load the utensil|none|0 to 0.118|0 to 0.118|
|Lift starts|0.08|0.163|0.163|
|At the mouth|0.57|0.607|0.607|
|Food disappears into the mouth|0.57|0.834|0.607 to 1.206|
|Leaves the mouth|0.994|0.906|1.206|
|Back at rest|1.462|1.376|1.46|
|Portion commits|first step after 1.48|first step after 1.48|first step after 1.48|

The hand column comes from `src/gestures.ts` and the utensil column from the takeout box in `src/lazeez-food.ts`. The noodle hold is chosen: 0.599 s to draw in a strand and 0.254 s to lower. Ease every interval with u²(3 − 2u).

- **Press.** One press starts one mouthful. Holding and release do nothing. A second press before the commit is ignored, as today.
- **Cancel.** The player has no cancel button today. A hit, a reset or a seated player moving off ends a mouthful, and the test control adds `cancel`. The track fades in 0.1 s, as animation layers do. The food keeps its portion, and a loaded morsel returns to the dish.
- **Commit.** The food item records and publishes a real portion. An ambient portion only changes the drawing.
- **At the limit.** At exactly 1.48 s nothing is consumed. A cancel at that time saves the portion.

### Mouthfuls and portions

Food items cut a serving into 2 to 8 portions, but the dining hall study averages 24,088 / 271 = 88.9 bites per meal. So a resident takes several mouthfuls per portion, and only the last one commits.

For a resident, let D be the planned duration in seconds, C the portion count and B the mean interval. Mouthfuls per portion are K = max(1, round(D / (C × B))). The actual interval is D / (C × K).

|Meal|D|C|B|K|Actual interval|
|---|---:|---:|---:|---:|---:|
|Plate with fork, full lunch|1,500|4|16|23|16.30|
|Soup with spoon|1,500|4|12|31|12.10|
|Bowl with chopsticks|1,500|4|7|54|6.94|
|Plate, shortest planned meal|600|4|16|9|16.67|
|Coffee while out|900|3|17|18|16.67|
|Carton at a desk|600|8|19|4|18.75|

B is the study's figure for the utensil: fork 16, hand 16, spoon 12, chopsticks 7, cup 17, glass, bottle, can, pint, straw and carton 19. D is the planner's 25 or 30 game minutes with a 10 minute minimum. Outside a planned meal a drink lasts 15 minutes and a snack 10, both chosen.

Vary each interval by a chosen factor of 0.7 + 0.6r, where r is a seeded draw in [0, 1). Around 16.3 s it gives 11.4 to 21.2 s, a standard deviation of 2.8 s, narrower than the study's 5.6 s. Never go below 1.9 s, which leaves 0.42 s between tracks. When K is 1 and an existing shared or gifted meal is running, keep `interval(id)` from the food item, 3 to 6.75 s, because its tests depend on it.

Between commits, the active cut zone of a solid food sinks to 1 − 0.6 × j / K of its height after mouthful j. For K = 23 it reaches 0.426 before the commit removes the zone. The 0.6 is chosen so that the zone still reads as food.

### Choosing a motion

|Food form|Standing or walking|At a table|Desk, bench or grass|
|---|---|---|---|
|coffee|One-hand sip|One-hand sip|One-hand sip|
|bottle, short, tall, carton|One-hand drink|One-hand drink|One-hand drink|
|straw|Cup rises to 0.09 below the mouth, head dips|Same|Same|
|pint|One-hand sip|One-hand sip|One-hand sip|
|roll, wedge, pressed, foil|Wrapper bite, one hand while walking and two when still|Two hands|Two hands|
|burger|Two hands|Two hands|Two hands|
|slice|Folded slice, one hand|One hand over the plate|One hand|
|cone, bar, produce, bakery|One-hand bite|One-hand bite|One-hand bite|
|takeout, hinge, dome, tub, tin|Box in one hand, fork in the other|Box on the table, fork|Box in the lap or hand, fork|
|bowl|Bowl in one hand, venue utensil in the other|On the table, venue utensil|Bowl held, venue utensil|
|plate|Not eaten while walking|Fork, with knife for a cut|Desk and grass refuse a loaded plate on the lap|
|frozen|Never eaten raw|Never|Never|

The venue's recorded setting or the food's recipe decides the utensil. Noodle and rice bowls from a venue whose recorded cuisine is Chinese, Japanese, Korean or Vietnamese use chopsticks, with a spoon if there is broth. Other bowls use a spoon or fork as the recipe says. Without a recorded cuisine use a fork. Never choose from a person's name, face, language or background.

The dominant hand holds the utensil, cup or slice. One resident in ten is left-handed, chosen; the study's left-handed bites were 1,525 in 21,102, or 7.2%. Draw it once from the person's seed. The player is right-handed, as now.

### Eating on the go

A sip or one-handed bite plays on the arm and head only. Nobody changes speed: `Crowd.tick` computes a routed walker's position from the clock, so slowing one would break its route.

- The cup path keeps today's values: the hand rises 0.459, the cup tips 0.776 and the head tips back 0.171. While walking the head tips only 0.10, chosen to keep the eyes on the path.
- For bottles and cans the tilt is 0.95 + 0.55 × (1 − left / count), chosen. With 3 of 3 it is 0.95 and with 1 of 3 it is 1.317.
- After the last portion of a can or bottle a resident shakes it twice, 0.18 s each way, 0.72 s in total, then lowers it. This is chosen.
- A wrapper folds down by one portion at each commit, using the food item's own cut. The free hand comes in from 0.95 to 1.40 s to press the fold. While walking with the other hand full, skip the press.
- A resident does not begin a mouthful on stairs, in a doorway, on a crossing, within 1.5 m of a kerb they are about to leave, or while turning faster than 1.0 rad/s. They try again 1.0 s later.
- Rain or snow does not stop a drink with a lid. Residents do not start open food outdoors when environment-state's `rateMmH` is above 0.5, chosen.

### At a table with cutlery

The person must be settled in a seat with a table edge 0.15 to 0.45 ahead of the hips and 0.20 to 0.32 above the seat top, as sit-anywhere defines for forearms on a table. The yellow campus tables meet this: 0.737 − 0.457 = 0.280. Place the dish at restaurant seating's dish bay, 40 mm left of the place centre, or without that owner 200 mm in from the edge. A real dish stays in its eater's hand slot in the inventory and only its drawing rests on the table, because `portion` requires the actor to hold and own the food.

- First a chosen 1.6 s prelude picks up the utensils: reach by 0.45, close the fingers by 0.60 and lift by 1.0.
- Fork tines enter the food by 12 mm and lift a morsel 18 mm across. The head leans 0.06 towards the plate. The other forearm rests on the table edge.
- For a plate, every third mouthful starts with a cut. The fork holds the food and the knife makes three strokes of 0.35 s, 1.05 s in total, along 40 mm. The mouthful then starts at 0. The player's plate skips the cut so that one press still takes 1.48 s.
- A spoon stays within 0.14 (8 degrees) of level from the bowl until 0.607 s. The trunk leans 0.14 because soup spills.
- If the next mouthful is 6 s or more away, the utensil rests on the dish rim 0.8 s after the track. A resident may then drink, wipe with a napkin for 1.2 s, look at a companion or chew. Chewing moves the jaw at 1.4 cycles per second for 60% of the gap and at most 9 s. These are chosen.
- If another person within 1.5 m started a mouthful within the last 0.5 s, wait 0.5 s. A resident who is speaking finishes the sentence before lifting.
- When the meal ends the utensils go side by side on the dish within 1.0 s. The food and seating owners mark a venue's dishes dirty.

### Chopsticks and noodles

The lower stick lies on the ring finger and the base of the thumb and does not move relative to the hand. The upper stick turns between the thumb, index and middle fingers.

- The pivot is 160 mm from the tips. An open gap of 30 mm needs 2 × asin(15 / 160) = 0.188 (10.8 degrees), well inside the 40 degrees that a hand can open.
- Tips open to 30 mm from 0 to 0.06 s and close on the food by 0.118 s. The tips stop at the morsel's surface and never cross. They open to 12 mm between 0.80 and 0.834 s as the food goes in.
- Food touches both tips within 2 mm for the whole lift. If it cannot, the resident picks a smaller morsel of 12 mm. A second failure uses a spoon if the setting has one, otherwise the track ends without a mouthful.
- For rice the other hand lifts a bowl up to 190 mm wide and 700 g to 0.18 below the chin. A noodle bowl stays on the table and the trunk leans 0.20.
- Noodles show 5 strands of 140 mm that follow the tips and shorten to nothing between 0.607 and 1.206 s. Every fourth noodle mouthful is replaced by a spoon of broth if a spoon was given.
- Resting chopsticks lie across the bowl or on a rest, never upright in rice, which is a funeral custom.

### Sharing a pizza

A shared pizza is this item's own object: an open box with a count of eight slices. A slice becomes a real unit, issued by this item's provider, only when the player takes it. Residents' slices are ambient. The pie is Campus Pizza's 16 inch size, 406 mm across. Its cut width is 2 × 203.2 × sin(22.5°) = 155.5 mm, so the food item's 155 mm slice fits without scaling. The slice's 225 mm depth includes 22 mm of paper, folded under while it is in the box.

Two to six people may share. They stand or sit within 0.75 m of the box centre and face it within 0.6 radians. The box rests on a table, bench, grass or ledge at least 0.42 m deep, or on one person's palms. A holder does not eat and swaps after two slices have gone.

1. The request reserves one slice and the space above the box. Only one hand may be above the box at a time.
2. The hand reaches the crust at 0.45 s and closes by 0.55 s.
3. The slice pulls straight out by 0.12 m from 0.55 to 0.72 s with the tip drooping 0.25. Three cheese strands stretch and part by 0.80 s.
4. The slice belongs to the taker on the first step after 0.72 s, the existing collection time. Before then a cancel puts it back.
5. The arm clears the box by 1.20 s and the next reach may start.

The order is chosen. Each person takes the nearest whole slice. Whoever has waited longest goes first, then person ID. Everyone gets floor(8 / n) slices before anyone gets more, leaving 0, 2, 0, 3 and 2 spare for two to six people. For the spares, `selfish` asks first and `generous` last. The last slice waits 20 s if a `generous` person is present, and the others glance at it. Then anyone still hungry may take it.

The player joins with a new E prompt on a slice when a friend offers or the player owns the pizza, and only with empty hands, because `Life` skips pickups while food is held. Strangers' boxes show no prompt. If a box holder is hit, the box falls with the slices left.

### At a desk

Study space kit gives each user a work rectangle 0.40 wide and 0.28 deep. In the narrowest carrel, 0.645 wide, 0.245 is left. Slide the work rectangle 0.1225 towards the other hand, so all 0.245 lies on the eating side. A 0.221 takeout box fits with 0.012 on each side. A 0.250 plate is refused. Where the desk has no free 0.245, the food stays in the lap if it can be held, or the person does not eat there.

The person stops typing 0.3 s before a one-handed bite, keeps the other hand on the keyboard and returns by 1.8 s. For a two-handed food both hands leave. A desk meal uses twice the usual B, chosen: 32 s for hand food and 34 s for coffee.

On floors marked silent or quiet, residents have only lidded drinks, bottles, bars, bakery and foil items, a chosen courtesy. No code marks a floor silent yet: study-space-kit will, and until then the test control sets it. The player is not stopped.

### On the grass

Picnics need turf, a slope of at most 0.14 (8 degrees), no snow, no standing water, daylight, at least 12 °C and no rain. The temperature is chosen. A group of one to six sits around a 1.5 m square cloth, a jacket or bare grass. Seats are 0.55 m from the cloth centre and at least 0.75 m apart. Six seats on a circle of radius 0.75 are 2 × 0.75 × sin(30°) = 0.75 m apart, so for five or six people the radius is 0.75.

The food stands on the cloth and rises to a hand 0.30 above the ground before each mouthful. A cross-legged person eats from a box in the lap at 0.24 up and 0.28 ahead. People propped on an elbow take one-handed food and drinks only. A person lying flat must sit up first.

Read `celsius`, `rateMmH`, `snowDepthM` and `wind` from environment-state's `at(point)` and the sun's altitude from `skyAt(point)`. Rain, the sun below −6 degrees or a drop below 12 °C ends the picnic. Finish the current mouthful, close the food within 4 s, collect everything within 20 s and stand. Unfinished food goes with its owner. In wind of 8 m/s or more, chosen, an object holds down every loose napkin and wrapper.

Residents do not drink alcohol in Waterloo Park, which bans it, or in any park without a local record allowing it.

### Bin it or drop it

When the last portion of a real serving goes, the food item retires it and issues an empty shell with a new ID, the same owner and `from` naming the old unit. Plates and pints become `dirty` and leave no shell. An ambient serving becomes this item's own shell row. After 1.0 to 4.0 s, drawn from the seed, a resident decides once.

First find the nearest usable bin, d metres away along the route that navigation's `quote` returns. Quote only the three nearest in a straight line. The chance of littering is

P = min(0.9, item × R(d) / 0.17 × age × trait + 0.02 × L)

- R(d) is the study's rate. It is 0.12 up to 2.74 m (9 feet), 0.30 from 18.29 m (60 feet) and a straight line between. With no known bin use 0.30.
- `item` is the study's rate: food wrapper and foil 0.14, food remains 0.20, can 0.12, napkin 0.08, plastic bottle 0.05, cup 0.03, container, bowl or box 0.02.
- `age` is the age group's rate over 0.17: 0.13 / 0.17 = 0.76 below 18, 0.26 / 0.17 = 1.53 for 18 to 29 and 0.15 / 0.17 = 0.88 from 30. If `residents.resolve('city', id)` finds nobody, use 1.
- `trait` multiplies `messy` 3, `lazy` 1.5, `outdoorsy` 0.25 and `tidy` 0. These are chosen and do not alter the trait table.
- L counts litter within 10 m, from 0 to 10.

|Case|R(d)|P|
|---|---:|---:|
|Wrapper, aged 40, bin at 1.2 m|0.12|0.087|
|Wrapper, aged 40, bin at 5 m|0.146|0.106|
|Wrapper, aged 21, bin at 24 m|0.30|0.378|
|Same, messy|0.30|0.90, capped from 1.13|
|Same as the 40-year-old at 24 m, 4 pieces of litter near|0.30|0.297|
|Container, aged 12, bin at 1 m|0.12|0.011|
|Anyone tidy, no litter near|any|0|

For `tidy`, P stays 0 whatever L is. A draw r litters when r < P. An equal draw does not. The draw is `random(seed(key))()`, with `random` from `src/geo.ts`, the resident model's `seed` and the key `JSON.stringify([person, meal, "disposal"])`. `meal` is the ambient meal ID or the original food unit, never the shell, so that a reload gives the same answer.

**Binning.** The person takes the shell to the bin if the walk there is at most 40 m. `lazy` allows 15 m and `tidy` 150 m. All are chosen. In a straight line, the 214 mapped benches and tables are a median of 69 m from the 55 mapped bins and only 70 are within 40 m. So most people must carry their trash. They hold it, or pocket it within the inventory's limit of 170 × 100 × 35 mm, 500 g and two items. A folded 65 × 30 × 45 mm wrapper fits and a cup does not. They bin it on passing within 8 m of any bin, at home or at the next building's bin. They never drop it later just because time has passed.

The walk uses navigation's `plan` and `guide`, which move a resident through `Crowd.guidance`. Milestone 7 must close two gaps. `Crowd.find` adds an outdoor sitter from `seats` even while guided, so skip guided IDs or the person appears twice. Releasing guidance snaps people to their route's clock position or seat. So guide walkers to where the route will be, and hide a sitter's seat row until they are out of sight.

- At the bin the hand moves over the opening from 0 to 0.45 s, the fingers open at 0.55 s and the hand withdraws by 0.95 s. The deposit commits when the fingers open and the shell is over the mouth. The bin owner's lid motion applies if it has one.
- Cans, bottles and tins go in recycling, food boxes marked compostable in organics where that stream exists, clean paper in papers and everything else in garbage. Where there is a single opening, use it.
- A flattened pizza box folded in three and then in half is 420 / 3 = 140 mm wide and 36 mm thick. Its cross-section diagonal is 144.6 mm, so it passes Waterloo's 178 mm opening. Folding takes 2.0 s, chosen. The box is not a food unit and never goes through the journal's `discard`.
- A full bin is passed over for the next one within the same limit. If there is none, the person keeps the trash, but `messy` puts it beside the bin, which counts as litter.

**Littering.** Choose a style from the study's counts. Its 318 classified acts are 183 deliberate drops, 68 flicks, 42 drops without noticing, 17 left-behind acts and 8 missed shots. The cumulative shares are 0.575, 0.789, 0.921, 0.975 and 1.

- Deliberate drop: the hand opens beside the hip at 0.30 s and the person walks on.
- Flick: the item leaves at 2.2 m/s to the side, up to 1.5 m away and never towards a person within 3 m.
- Without noticing: the item slips out during the next standing or walking motion.
- Left behind: it stays on the bench, table, ledge or grass.
- Missed shot: only within 3 m of a bin. The throw lands 0.15 to 0.40 m short. Otherwise use a deliberate drop.

A `tidy` resident passing within 3 m of litter, the trait's own trigger, stops, crouches for 1.4 s, takes one item and bins it under the rules above, with a 5 minute rest between items. Nobody picks up broken glass or food remains by hand. For a real shell, such as the player's can, this needs a new journal verb, `collect`, because `discard` accepts only the holder and owner. It moves an empty shell lying outdoors to the collector and refuses dishes, anything with portions and anything held, bagged or indoors.

Inside a building, on a vehicle, in a private yard or within 15 m of a police officer, residents carry the item instead. Reusable plates, cutlery and pints are never trash. They stay on the table or go to the venue's return.

**The player's trash.** The player bins an empty shell with the present Discard prompt, which today appears only in rooms. This item adds outdoor bins within 1.2 m of the shoulder. Throwing or dropping it leaves litter, without comment on screen.

### Who eats, and when

Scheduled meals from the daily planner always come first. Until it exists, use these chosen rates, drawn once per person per hour.

- Everyone already marked `dining` has a meal, first seen at a seeded fraction from 0 to 0.95.
- One seated person in five outdoors has a drink or snack.
- Within 250 m of an open food venue, 8% of walkers carry a drink or snack, and 12% from 11:30 to 13:30. Beyond that, use 2%. At most 10 walkers are eating at once near the player on desktop and 6 on mobile.
- A meal comes from the nearest open venue within 400 m. If none is open, it is a packed lunch in a tub with a fork, or a piece of produce with a bottle.
- One group of three or more in four shares a pizza if a pizza venue is open within 800 m.

A finished person does not start again until the next meal window. Relief of hunger totals T = 360 minutes for a meal and 120 for a snack, and of thirst 180 for a drink. The resident model takes whole minutes only, so portion p of C gives round(p × T / C) − round((p − 1) × T / C). For C = 7 and T = 360 that is 51, 52, 51, 52, 51, 52 and 51. Every `commit` there adds a saved event, so a real meal sends relief per portion, and an ambient meal sends one total at its end and only for a person who already has a saved row. The player has no needs.

Out of sight, nothing animates. Mouthful j finishes at j × interval after the meal starts, so mouthfuls done = floor(elapsed / interval), limited to C × K. When the person comes back into view an ambient meal is recomputed. Real portions due are committed in order then or at the next save.

### Sound and marks

Keep the 262 Hz sip and 112 Hz bite sounds for the player. Residents within 6 m use quiet recorded sounds from the audio owner when they exist: utensil on dish, can opening, foil, cardboard and slurp, at most three at once. Crumbs and drips are visual, at most 6 per mouthful, gone after 4 s.

## States and edge cases

A resident's meal is `offered`, `fetching`, `ready`, `mouthful`, `resting`, `finished`, `deciding`, `carrying`, `binning`, `littering` or `ended`. Rows are keyed by resident ID because crowd bodies are pooled. A repeated or late message for an old state is ignored.

- **Prop not loaded or grip refused.** The track does not start and visible food stays down. Try once more after 2 s, then use the one-hand fallback if it fits. If that fails too, the resident skips the meal. Nobody ever mimes.
- **Only one utensil loads.** Eat with it if it is a fork, a spoon or a whole pair of chopsticks, never one stick.
- **Food disappears.** If the food is stolen, spoiled, emptied or moved, cancel in 0.1 s. A stolen meal brings no litter decision.
- **Hit, fall, flight or arrest.** Grips' `hit` drops only real units, so this item ends an ambient meal itself and drops its props as debris that fades out of sight. Dropped real food belongs to the physical owner and is not littering. A meal left on a table stays there.
- **Seat lost.** Damage to a seat or table cancels the action first. The furniture owner then moves the objects.
- **Conversation.** Between mouthfuls a resident answers at once. During one, they answer when the track ends, at most 1.48 s later.
- **Bumping.** A push with no recorded hit ends the arm layer in 0.1 s and the cup stays in the hand. An accepted impact goes through the grip rules.
- **Blocked mouth space.** A wall, pane, shut door or body within the hand's sweep refuses a new mouthful, or cancels one during the lift. Bins behind glass or a shut door are not usable.
- **Doors and vehicles.** A manual door needs one free hand. A resident with both hands full waits for it to open, uses an automatic door or puts food away. Drivers and cyclists do not eat. Bus and train passengers may take lidded drinks and one-handed food.
- **Two people want one slice, bin or piece of litter.** The first accepted request holds it, and the lower person ID wins a tie. The loser chooses again after 0.5 s.
- **Pizza group changes.** Someone leaving gives up their reservation and unused share. If fewer than two remain, the owner closes the box and takes it.
- **Bin removed or full while walking there.** Search once more within what is left of the limit. Then carry.
- **No route to a bin.** Treat d as unknown for the chance and carry the item if the draw is not to litter.
- **Litter on bad ground.** An item that would land in water, on a track, in a closed building or inside a solid stays in the hand. On a road it may lie.
- **Too much litter.** Keep at most 1,000 pieces from residents, chosen. The builder must first measure the size and write time of a full record and lower the limit if a save takes over 4 ms, chosen. Beyond that remove the oldest that is out of sight and over 48 game hours old. If none qualifies, new litterers carry their trash.
- **Weather.** Litter may blow only if street-litter or the wind owner takes it over. Until then it lies still.
- **Pause and time skip.** Pause holds every track and timer. A skip commits due portions in order, makes one disposal decision per finished meal and shows only the end state.
- **Feature stop or restart.** Fade tracks in 0.1 s, release seats, hands and slice reservations and leave real food where it is. A restart rebuilds from the food records and the clock. A load that finishes after a stop is discarded.
- **Failure at startup.** An error thrown in `setup` stops every feature. Load models after `setup` and report each failure as a refused prop. An error in `update` stops this feature and any that require it until a restart, so catch errors per person.
- **Save during a mouthful.** Save the state before it. The portion remains.

## Interfaces

Code goes in `src/things/eating-and-drinking-actions/` with `index.ts` for the pure rules, `thing.ts` for the feature, `tracks.ts`, `meals.ts` and `disposal.ts`. Blender recipes and check tools go in `tools/things/eating-and-drinking-actions/` and exports in `public/assets/things/eating-and-drinking-actions/`. The feature requires food-and-drink-items, held-props-and-grips, inventory-and-ownership, character-animation, resident-model, interaction-arbitration, environment-state, navigation, game-clock and save-state. `ctx.get` reads only features in this list.

### What it provides

None of this exists yet. `ctx.get('eating-and-drinking-actions')` will return this service, with immutable reads. Unknown forms, tracks, streams and utensils are refused with a reason, never ignored.

- `tracks()`: the list of tracks, each with forms, postures, hands, duration, markers and utensil.
- `choose({actor, food, posture, setting})`: the track, utensils and hands, or a reason for refusal. `food` is `{unit}` for real food or `{recipe}` for ambient food, here and below.
- `mouthful(token, {actor, food, track})`: starts one track under the caller's action token and reports `begin`, `loaded`, `mouth`, `commit`, `finish` or `cancel`.
- `meal({person, food, place, duration, group})` and `endMeal(person, reason)`.
- `share({box, people, support})`: a pizza group. `join`, `leave` and `reserveSlice` act on it.
- `chance({item, distance, age, traits, litter})`: the pure litter formula.
- `dispose(person, meal)`: `binned`, `carried` or `littered`.
- `litter(rect)`: resident and player litter with item, position, person if known, style and time.
- `registerBin({id, streams, mouth, front, capacity, count, deposit, lid})`: returns a removal function.
- `registerTrack(track)`: lets a later item add a dish. A duplicate name is an error.
- `subscribe(listener)`: ordered events including `ate`, `binned`, `littered`, `pickedUp` and `sliceTaken`. One failing listener does not affect the others.

### What it uses

- **Food items:** `view`, `grip`, `parts`, `next`, `serial`, `preview`, `contact`, `ready`, `attach` and `subscribe`. `issue`, `portion`, `discard` and `place` are journal verbs: `preview(command)` returns a token and `contact(token, evidence)` commits it. Call `attach('eating-and-drinking-actions', {allows})` once, since a repeated name throws. `ready(key)` also accepts a bare recipe key, which ambient food uses. `discard` accepts any actor who holds and owns the shell within 1.2 m of a large enough opening, but never compares a bin's count with its capacity, so this item must. `place` needs four corners within 1 mm, so food on grass or cloth stays in the hand slot. Add to that module `collect`, outdoor bin offers and a way to draw a held unit at a given support.
- **Grips:** `plan`, `begin`, `confirm`, `targets`, `cancel` and `release`. `fit`, `attach`, `mouth`, `interrupted` and `dropped` are events, not methods. It fits only real units in a hand slot. Its `mouth` use works for cup profiles alone, so other real food passes a `pose` to `targets`.
- **Character animation:** `playLayer`, `setTargets` and `stopLayer`. A second `held` layer on a joint is refused as `occupied`, and Grips already holds the gripping arm. So a real food's arm moves only through `grips.targets`. This item's own `held` layer drives the head, trunk and free arm, and both arms for ambient food and utensils, which have no inventory units. Offset resident clocks by (id mod 71) × 1.9643 s as `Crowd` does. A physical reaction always outranks both.
- **Resident model:** `resolve('city', id)`, age, and `commit` with `relief` changes. The serial is `serial(producer) + 1` and a stale revision is read again and retried once.
- **Navigation:** `quote`, `plan`, `guide` and `cancel`.
- **Interaction arbitration:** the Discard prompt at priority 135.

### Missing dependencies and fallbacks

|Owner|Hook needed|Until it exists|
|---|---|---|
|sitting-leaning-lying-poses|Pose name, hip and shoulder frames, free hands, table edge, `requestHands`, and poses for table, bench, desk, cross-legged, propped on an elbow and leaning|The present `dining`, `seated` and `study` poses. For grass this item ships one cross-legged clip, hips 0.098 above the turf, until the owner registers its own. No elbow or leaning variants|
|sit-anywhere|`seated`, `requestHands`, `releaseHands`|Read the present seat record|
|personality-traits|`has(person, trait)`|All trait factors are 1. Nobody is assigned a made-up trait|
|restaurant-seating|`surface`, `places`, cuisine set, dirty state|The bay offsets above on existing tables. Fork only|
|kitchenware-and-pantry|Home cutlery, chopsticks 240 mm|This item's own set|
|waste-bins|Bin records, openings, capacity, emptying|This item registers the present 53 plain bins and 2 stations, with a capacity of 60 and emptying at 06:00, both chosen|
|street-litter, street-cleaning-and-litter|Take over litter, clean it, blow it|This item keeps litter for up to 48 game hours|
|daily-routine-planner|Meal instants and places|The rates under Who eats, and when|
|study-space-kit|Work rectangle and pose|The present terrace study pose with a 0.40 × 0.28 rectangle|
|eat-and-drink|Player presses|`Life.execute` keeps starting the player's mouthful|

A real owner takes over at the next idle moment and the fallback stops, so two owners never serve one person, bin or litter piece.

### Existing code

|Code|Change|
|---|---|
|`Gestures.pose` in `src/gestures.ts`|Keep as the player's fallback and for sports items. Hide the `bowl` mesh's fixed sticks when a real pair is held|
|`TakeoutBox.animate` in `src/lazeez-food.ts`|Keep its numbers. The box track calls it|
|`Life` in `src/life.ts`|Keep all but the pose, which comes from `choose`|
|`Connections.meals` in `src/connections.ts`|Move gifted meals into `meal` with their present intervals and `receipt`, then delete the loop in `tick`. Keep the rest|
|`live.ts` and `draw.ts` in food items|Both read `city.meals`; `live.ts` also creates and deletes its rows. Change them in the same milestone as `Connections.meals`, or gifted food disappears|
|`Crowd` in `src/crowd.ts`|Keep seats, IDs and the random stream. Read `dining` people into `meal`. Skip guided IDs in `find`'s seats. Add no draw to the crowd's own generator|
|`bins.ts` in food items|Keep the indoor bins and their 12 capacity. Add registered outdoor bins|
|`WasteStations` in `src/waste-stations.ts`|Read `anchors(id, stream)` and call `set` for lids. It saves and counts nothing, so this item keeps counts|
|`src/pizza.ts`|Keep the room and static pies. The shared box is a new object|
|`src/picnic.ts` and `src/picnic-view.ts`|Leave alone. The event's crew gets no ambient meals|

Keep the tests for lazeez, picnic, waste-stations, city-life, home-life, life-pac and player-activity-state, the food, grip and resident model tests, and `tests/play.mjs`. No existing save key changes. The new record is version 1: real meals with person, food ID, start instant and mouthfuls; carried trash; litter with recipe, position, turn, style, time and person, or a shell ID if real; bin counts; and the last decision per meal, dropped once its shell is binned. `accepts` rejects duplicate meal IDs and newer versions, and the host then leaves the bytes alone.

### Hooks for the items that depend on this one

- **university-shops-plaza** and **campus-court-plaza** give venues, cuisine and tables, and get table meals, walkers with food and an hourly litter count.
- **campus-crossing-king-north** gets late-night food walkers and shared pizza at its venues' hours.
- **laurier-dining-hall-and-student-services** calls `meal` for every seat with a tray and owns tray return.
- **park-inn-refreshment-stand** gets cone, slice and tin tracks on its patio in season.
- eat-and-drink calls `choose` and `mouthful`. This item assigns no blame.

### Test control

Milestone 1 adds `walk.eating` on the `?qa` page. Later milestones extend the list.

- `prepare(case, seed)` clears nearby people and litter, stages named people, real food, seats, supports and bins, and resolves when all are loaded. `registerCapture('eating-and-drinking-actions', …)`, with its `ready('ready')`, serves the harness gate `eating-and-drinking-actions/ready`. Staged people are rebuilt from the case after a reload.
- `start(person)`, `step(seconds)`, `freeze(person, time)`, `cancel(person)`, `state(person)`, `steady()`, which turns interval variation off, and `walk(person, route, speed)`, which guides through navigation.
- `weather(pins)` calls environment-state's `replacePins` with `celsius`, `rateMmH`, `precipitation`, `snowDepthM` and `wind`, and `reset` clears them.
- `setting(person, {cuisine, quiet})` and `remove(support)` stand in for the seating and study owners.
- `traits(person, ids)`, `draw(person, value)` and `style(name)` force the inputs of a decision without changing a save.
- `fail(asset)`, `detail('auto' | 'full')`, `audit()`, `stats()` and `reset()`.
- `view(eye, target, fov)` renders once from a separate camera and restores the player's.

## Coverage

The actions cover the whole playable map and later districts of Waterloo and Kitchener, with every seat, table, desk, turf, bin or serving registered by its owner.

- **Food.** All 25 forms and 100 recipes in the food catalogue have an entry in the motion table. `frozen` is refused and the other 24 forms are usable.
- **Tables and benches.** `public/assets/campus.json` has 58 tables, 3 café tables, 151 benches and 2 compact benches: 214 places. Of the 58 plain tables, 14 are within 40 m of a bin.
- **Bins.** The map has 55, of which 2 are three-stream stations. Kitchener's 880 inventoried bins and Waterloo's park containers join when waste-bins registers them.
- **Indoors.** All 211 venues, 346 levels and 346 food offers in the food census use the same rules, with indoor bins and returns.
- **Desks.** Study space kit's 554 places when built.
- **People.** 2,493 household residents, not the crowd's walkers, whose generated ages are mostly 18 to 65: 534 under 18, 485 aged 18 to 29 and 1,474 aged 30 or more. The mean age factor is (534 × 0.76 + 485 × 1.53 + 1,474 × 0.88) / 2,493 = 0.98. The trait spec gives 163 tidy, 168 messy, 126 lazy and 135 outdoorsy people.
- **Time.** Lunch is busiest. Other rates follow opening hours.

## Art direction

People should look relaxed and a little untidy, never synchronised. Shoulders stay low, elbows bend, and heads meet the food part of the way. The mouth contact must read from the normal camera 4.7 m behind the player, and up close fingers must touch what they hold.

Build these with checked-in Blender scripts and export them as GLB:

|Asset|Size in mm|Full|Middle|Far|
|---|---|---:|---:|---:|
|Reusable chopsticks, pair|240 long, 7 to 3 wide|240|160|48|
|Disposable wooden chopsticks, pair|210 long, 6 to 4 wide|200|120|48|
|Wooden or compostable fork, knife, spoon|160 long|240|140|48|
|Steel fork, knife, spoon|195 long|300|160|48|
|Broth spoon|140 long, 45 wide|260|140|60|
|Pizza box, open, closed and folded|420 × 420 × 45|900|400|120|
|Pie bed: board, crumbs, cheese edges|406 across|600|250|60|
|Morsels: rice, noodle strands, vegetable, meat, dough, greens|12 to 18|120|60|12|
|Napkin, flat and crumpled|120 square, 45 crumpled|160|80|24|
|Picnic cloth in 4 patterns|1,500 square|800|300|60|

Triangle counts are chosen ceilings. The sizes of steel cutlery and 240 mm chopsticks come from the seating and kitchen specs; the rest are chosen. Food, including the box's slices, keeps the food item's models.

Use the material library for bamboo, birch, steel, corrugated card, paper and cotton. Show corrugated edges on the open box and grease under removed slices. Give each litter kind 4 crumpled meshes and a random turn. Print no real brand.

Middle detail starts beyond 6 m and far detail beyond 18 m. Beyond 30 m hide morsels, strands and crumbs. The body motion does not simplify. At a switch distance the silhouette mask must match full detail, with at most 2/255 of difference in every sRGB channel.

Budgets are chosen and nothing has been timed. The crowd draws at most 43 residents on desktop and 26 on mobile, so with the player there are 44 and 27 eaters. At 0.015 ms of processor time each, that is 0.66 and 0.405 ms. Props are instanced by kind. Eaters use 44 × (240 + 120) = 15,840 triangles, 256 visible pieces of litter at 80 use 20,480 and four pizza groups at 1,500 use 6,000: 42,320 in all. The ceiling is 45,000 triangles, 32 extra draw calls and 6 MB of textures.

## Milestones

```json
[
  {"title":"Sips and bites on the go that fit each cup, can and wrapper","goal":"The player and a resident on the Arts Quad can drink coffee, a bottle and a can and eat a wrap, slice and boxed meal while standing or walking, with fitted hands, the tilt and fold changing as food goes, and the walk.eating test control in place."},
  {"title":"Table meals with fork, knife and spoon","goal":"Two residents at the south campus tables eat a whole meal with cutlery at natural intervals, rest, drink, wipe and lay the utensils down, while the player eats with the same tracks from one press."},
  {"title":"Chopsticks, rice and noodles","goal":"A resident and the player use a correctly held pair of chopsticks that pick up visible food, lift a rice bowl, draw in noodles and use a broth spoon, chosen by the venue and never by the person."},
  {"title":"Sharing a pizza from one box","goal":"Two to six people take real slices from a 16 inch pie one hand at a time, with stretching cheese, fair shares, personality over the last slice and a player who can join."},
  {"title":"Eating at desks","goal":"Students eat and drink beside their work in the narrowest and widest study places, switch between typing and food without overlap, and keep to quiet food on silent floors."},
  {"title":"Picnics on the grass","goal":"Groups of one to six sit on turf around a cloth, eat from it and pack up when rain, dusk or cold arrives, with nothing left floating or sunk into the ground."},
  {"title":"Trash binned, carried or littered by personality","goal":"Finished packaging is sorted into a real bin, carried until one is close or left as a lasting object, following the published rates, age and traits, and tidy residents pick some of it up."},
  {"title":"People eating across the whole map","goal":"Every dining place, food venue, walker, desk, park and bin on the map uses these actions at believable rates, off-screen progress and saves agree with what is seen, and the five dependent places have working hooks."}
]
```

## Acceptance checks

These checks are for the build computer, which has the game. None has been run, and none can run before milestone 1 delivers `walk.eating`. Positions are metres east and south, with height above the ground returned by `plan.floor`. Staged meals are real unless a check says ambient.

**Common setup.** Use a capture harness case for desktop Chrome at 1200 × 720 pixels, scale 1, muted, with a new profile, `seed` 37, `when` `2026-10-06T13:00:00-04:00` and `sky` Clear. The case has no temperature or wind field, so call `weather({celsius:18, rateMmH:0, precipitation:'none', wind:[0,0]})`. Wait for `game`, `fonts`, `terrain`, `pose` and `eating-and-drinking-actions/ready`. Then set the control's clock to 0. The 55 degree cameras are drawn by the control's `view`, since harness cameras are fixed at 56.

**Place P** is the grip spec's pose on the Arts Quad. The player is at (45.899, 42.648), yaw 5.342, pitch 0.22. The normal eye is (42.073, 45.435) at height 7.968. The wide camera is at (42.84, 37.72), 2.68 above the feet, looking at (46.2345, 42.404), 0.85 above the feet, with a 55 degree vertical field. Resident 100064 stands at (46.57, 42.16) facing 2.2.

**Place S** is the west table of the pair by South Campus Hall, centre (129.037, 115.185), yaw 0.4555. The two diners, computed from `south-campus-tables.ts`, are A at (130.004, 115.797) and B at (129.147, 114.046). The nearest mapped bin is at (152.98, 122.65), 23.98 m from A and 25.34 m from B in a straight line. The player stands at (129.986, 119.397), yaw 0.2216, pitch 0.22, looking at the table with the normal camera. The wide camera is at (121.000, 113.554), 3.0 up, looking at the table centre 0.8 up. The close camera is at (127.330, 116.021), 1.5 up, with the same target. Both use 55 degrees.

1. **Milestone 1, normal view.** At P give the player a 3-portion coffee and press primary once. Freeze at 0.57 s. The rim is within 5 mm of the mouth target, the hand fits within 0.005 m and 0.05236 radians, and no hand enters the cup by more than 2 mm. At exactly 1.48 s the cup still has 3 portions. At the next step it has 2.
2. **Milestone 1, wide view while walking.** Hold W for 3 s from the start of the sip. The player's distance matches a run without the cup within 0.01 m. Resident 100064 has a fixed place and no route, so send it 6 m with `walk` at 1.35 m/s, with and without the cup. Its position differs by less than 0.01 m and its leg joints by less than 0.001 radians at every step. Read the eyes at the mouth: the head tip is 0.10.
3. **Milestone 1, every form.** At P run `choose` and one mouthful for each of the 100 recipes while walking. The 4 frozen recipes and the 4 plates are refused. The other 92 finish with 1 portion fewer. For a 3-portion short can, tilts are 0.95, 1.133 and 1.317, and the resident's shake lasts 0.72 s after the third.
4. **Milestone 1, edge cases.** Use the control's `cancel` at 1.47 s and at 1.48 s. The portion count stays the same both times. Press twice, 0.4 s apart. One portion goes. Call `fail('coffee')` and start resident 100064. No arm motion begins, one retry follows at 2 s, and the state is then `ended`. Apply the grip spec's accepted hit at 0.7 s. The cup drops once with its portions, and no litter event is sent.
5. **Milestone 2, normal and wide views.** At S give A and B plates with fork and knife, D = 1,500 and C = 4, and call `steady`. `state` reports K = 23 and a mean interval of 1,500 / 92 = 16.30 s. View one mouthful from each camera. In the close view, tines meet the food at 0.118 s and the lips at 0.607 s within 5 mm, and the third mouthful begins with three strokes over 1.05 s. A and B never lift within 0.5 s of each other during 120 s.
6. **Milestone 2, the food goes down.** Step A through the first 23 mouthfuls. After mouthful 11 the active zone's height factor is 1 − 0.6 × 11 / 23 = 0.713. The food record keeps 4 portions until mouthful 23 commits, and then has 3. Hunger relief is 360 / 4 = 90 minutes, once. Repeat as an ambient meal. The food and inventory records do not grow, and one relief of 360 is sent at the end if A has a saved row.
7. **Milestone 2, edge case.** Stage the player with a plate at the far end of A's bench, (128.927, 116.325). One press takes 1.48 s and shows no cut. Then call `remove` on the table at 0.5 s of A's mouthful. The motion ends within 0.1 s, no portion is lost and A holds the dish.
8. **Milestone 3, normal and close views.** At S give A a noodle bowl and B a rice bowl, both with `setting` cuisine Chinese. Freeze A at 0.06, 0.118, 0.607 and 1.206 s. The tip gap is 30 mm at the first. The sticks touch the food within 2 mm at the second and do not cross. Strands reach the mouth at the third and have length 0 at the fourth. The lower stick moves less than 1 mm in the hand's frame. B's bowl is 0.18 below the chin.
9. **Milestone 3, wide view and edge cases.** Give A a spoon, call `steady` and run A for 60 s. At 1,500 / 216 = 6.94 s, floor(60 / 6.94) = 8 mouthfuls finish, and the fourth and eighth use the spoon. Clear the cuisine and repeat with residents of four different names and faces. All four use a fork. Load only one stick with `fail`. No chopstick motion starts.
10. **Milestone 4, normal and wide views.** At P put an open box on a 0.75 m test table centred at (48.7, 40.6), 3.5 m ahead of the player and clear of resident 100064, with four residents 0.65 m from its centre at quarter turns. The slices measure 155 mm at the crust and leave no gap over 3 mm in the pie. Start all four together. Reaches start at 0, 1.20, 2.40 and 3.60 s. Each slice leaves the box's count on the first step after 0.72 s of its own reach. After two rounds, 8 of 8 slices are gone and each person has had 2.
11. **Milestone 4, edge cases.** With three people, one `generous` and one `selfish`, give each 2 slices. The selfish one takes the seventh first. The eighth stays for 20 s and then goes to a person who is still hungry. Cancel a reach at 0.72 s exactly. The slice goes back. Have two people request one slice in the same step. The lower person ID gets it. Hit a box holder with 3 slices left. One box and 3 slices fall. Offer the player a slice with empty hands: one slice unit is issued. With a cup in hand there is no prompt.
12. **Milestone 5, normal, wide and edge.** On Dana Porter Library level 7 use the narrowest carrel, 0.645, and the widest, 0.963. If either is missing there, stage it on the control's test floor. The player stands 2.0 m behind the chair with the normal camera 4.7 m behind. The wide camera is 2.5 m to the side and 2.0 up. A 0.221 box clears each side by 0.012 in the narrow carrel, and a plate is refused. Freeze a typing resident at 0.607 s: the eating hand is off the keys and the other is on them. With `setting` quiet on, a burger is refused and a lidded coffee is accepted.
13. **Milestone 6, normal and wide views.** Stage six people at a radius of 0.75 around (36.0, 52.0). No paving, building or mapped street lies within 3 m of it in `campus.json`, so the ground defaults to lawn. Neighbours are 0.75 m apart. The wide camera is at (31.0, 56.0), 2.5 up, looking at the centre 0.4 up. For the normal view the player is at (36.0, 56.0) facing the group. Read the slope first. If it is over 0.14, move everything to the nearest flatter lawn and record the offset. No body or dish is more than 5 mm above or 10 mm below the ground.
14. **Milestone 6, edge case.** At 30 s call `weather({precipitation:'rain', rateMmH:1})`. The current mouthful ends, all food is closed within 4 s, and everyone is standing with their things within 20 s. Repeat at 11.9 °C and 12.0 °C. The first refuses a new picnic and the second allows it. Repeat with `snowDepthM` 0.05 and with a staged slope of 0.15. Both refuse.
15. **Milestone 7, the formula.** In Node evaluate the seven rows of the table under Bin it or drop it. The results match to 0.001. At 2.74 m R is 0.12 and at 18.29 m it is 0.30. Force a draw equal to P. The person does not litter. Force `tidy` with L = 10. P is 0.
16. **Milestone 7, binning, normal and wide views.** At S let A, forced to age 21 with a wrapper and a draw of 0.40, finish. P is 0.14 × 0.30 / 0.17 × 1.53 = 0.378, so A does not litter. A walks to the bin at (152.98, 122.65), and only one body with A's ID is ever drawn. At 1.35 m/s the straight distance less 0.6 m takes at least 23.38 / 1.35 = 17.3 s. The fingers open 0.55 s after the hand starts, the shell is inside the bin and its count rises from 0 to 1. Follow with the normal camera 4.7 m behind the player at (150.5, 126.0), facing the bin.
17. **Milestone 7, littering and tidying.** Repeat with a draw of 0.37 and each of the five styles forced. A wrapper lies on the ground or bench each time. The missed shot becomes a drop, because the bin is over 3 m away. Reload the game. The wrapper's shell has the same ID and place, and no second decision occurs. Send a resident forced `tidy` past at 2.5 m with `walk`. They crouch for 1.4 s, take it through `collect` and bin it. A resident passing at 3.1 m does not stop.
18. **Milestone 7, edge cases.** Force the bin full. A's limit is 40 m and the next nearest mapped bin is over 50 m away, so A carries the wrapper. With `messy` it is left beside the full bin. Put A indoors with a draw of 0. The wrapper is carried. At the Physics station, (27.9, −26.8), deposit a can, a wrapper and a staged paper napkin marked clean as the player from within 1.2 m. They go to Recycling, Garbage and Papers in that order.
19. **Milestone 8, whole map.** Run `audit()`. It lists 24 usable forms, 214 outdoor seats and tables, 55 outdoor bins and no unregistered serving. Set 10,000 seeded decisions for wrappers with a bin at 5 m, no traits, no litter and everyone 40. The littered count is 1,059 with an allowance of ± 123, four standard deviations of √(10,000 × 0.1059 × 0.8941) = 30.8.
20. **Milestone 8, normal, wide and edge.** Walk the player from S to P at 13:00, then stand at the Lazeez counter at (266.888, −260.069) on level 1 facing yaw −1.071. View both ends with the normal camera and from 6 m up. At most 10 walkers eat at once, no one mimes, and people in one group differ in timing. Leave S for 165 s with A at 0 mouthfuls and come back. With `steady` on, A has done floor(165 / 16.30) = 10. Save and reload at the same `when`. Meals, litter, carried trash and bin counts all match, with ambient meals recomputed rather than loaded. In one hour with the player eating nothing, the food and inventory records do not grow.
21. **Milestone 8, performance.** At P measure both views in the same build without this feature. The grip spec's figures, 752 calls and 4,743,871 triangles normal and 353 and 3,442,229 wide, are only a guide. Add 44 eaters, the player and 43 ambient residents, 256 pieces of litter and four pizza groups. The increase is at most 32 calls and 45,000 triangles in each view. The median feature time over 600 frames is at most 0.66 ms on the Apple silicon build computer, and at most 0.405 ms with 27 eaters in the mobile setting. After 20 starts and stops, geometry, texture and listener counts return to their first values.
22. **Milestones 1 to 7, reduced against full detail.** For each asset, freeze the pose at 0.607 s and render `auto` and `full` at 5.9, 6.1, 17.9, 18.1, 29.9 and 30.1 m from the camera in Clear weather at 13:00. Silhouette masks are identical, and no pixel differs by more than 2/255 in any sRGB channel. If a switch fails, move its distance out. Do not raise the limit.

Run `node --test src/things/eating-and-drinking-actions/*.test.mjs` and the existing tests named under Interfaces at each milestone.

## Out of scope

- Portions, prices, freshness, doses and food models: food-and-drink-items.
- The player's eating controls and sharing: eat-and-drink. Health, stamina and drunkenness: food-and-drink-effects.
- Sitting, leaning and lying: sitting-leaning-lying-poses and sit-anywhere. Typing: study-and-desk-work-actions.
- Bin models, capacity and emptying: waste-bins. Wind-blown litter and sweeping: street-litter and street-cleaning-and-litter.
- Cooking, ordering, serving, paying and washing up: their own items.
- Not included: fines for littering, gossip about it (gossip carries only the station shove story today), smoking, feeding animals or other people, and any hunger, thirst or cleanliness meter for the player.
