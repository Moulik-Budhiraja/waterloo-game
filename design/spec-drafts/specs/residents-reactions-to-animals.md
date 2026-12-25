# How people treat animals

## Summary

A dog lover stops an owner on the path, asks, waits for the answer, crouches and pets the dog. A nervous person crosses the street before a big dog reaches them. People also react to nesting geese, herons, coyotes, wasps, ducks and raccoons. A person's feeling about a kind of animal is stable: it comes from their traits and one fixed draw. This item performs the person's side only. The animal framework decides what the animal does, and `fight-or-flight-response` takes over when it does damage.

## References

Pages were opened on 24 December 2026 unless the entry says otherwise. No video was played or timed. Check 26 compares the durations with footage.

- **How to greet a strange dog.** [American Kennel Club, "How to Safely Greet a Strange Dog"](https://www.akc.org/expert-advice/advice/how-to-safely-greet-a-strange-dog/), dated 2 September 2026. Ask first, turn sideways, offer a closed fist, and pat the side or chest, not the head. Take the order of the steps.
- **How long to pet.** [San Diego Humane Society, "Greeting Dogs Like a Pro"](https://sdhumane.org/resources/training-tip-greeting-dogs-like-a-pro/), undated. Pet the shoulder for three seconds, then pause to see whether the dog wants more. Take the 3 s bout and the pause.
- **How much a dog changes a walk.** [PetPlace on June McNicholas's studies](https://www.petplace.com/article/dogs/behavior-training/bonding-with-dogs/studies-show-walking-the-dog-helps-people-meet-people), dated 10 December 2014. Over ten days strangers approached 3 times without the dog and 65 times with it. Take that a dog makes strangers speak.
- **How many people have an animal phobia.** [The cross-national epidemiology of specific phobia in the World Mental Health Surveys](https://www.researchgate.net/publication/320309821_The_cross-national_epidemiology_of_specific_phobia_in_the_World_Mental_Health_Surveys). The page could not be opened. A search summary gave a lifetime rate of 3.8%, which a builder with access should confirm.
- **Nesting geese.** [Popular Science, "How to avoid getting attacked by a goose"](https://www.popsci.com/diy/avoid-getting-attacked-by-a-goose/), 23 March 2023. Take backing away without running, facing it, hands overhead.
- **Geese on this campus.** [CTV News on the Waddleloo map](https://www.ctvnews.ca/kitchener/article/waddleloo-map-helps-university-students-avoid-geese-during-nesting-season/), 6 April 2026. A student built a map of the nests. Take planning around a known nest.
- **Coyotes.** [City of Waterloo](https://www.waterloo.ca/home-and-property/animals-and-pets/living-with-coyotes-and-wildlife/) and [City of Kitchener](https://www.kitchener.ca/bylaws-and-enforcement/pets-and-animals/coyotes-and-wildlife/), both undated. Do not run, back away slowly, wave your arms and make noise. Take running as the frightened mistake.
- **Feeding wildlife.** The Kitchener page above gives a $5,000 bylaw fine and allows bird feeders. [The Fur-Bearers](https://thefurbearers.com/blog/city-of-waterloo-enacts-wildlife-feeding-bylaw/), 4 April 2017, reports Waterloo's own. Take that some people feed anyway and others object.
- **Wasps.** [Cambridge Day](https://www.cambridgeday.com/2023/09/09/wasps-get-into-stinging-confrontations-with-us-when-the-queen-stops-laying-and-food-runs-short/), 9 September 2023. A swatted wasp releases an alarm scent. Take swatting as the wrong move.
- **Red Dead Redemption 2.** [Kotaku, Luke Plunkett](https://kotaku.com/let-us-pet-the-cats-red-dead-redemption-2-1830118310), 31 October 2018. Arthur gets right down to rub a dog. Take the full-body crouch as the quality bar.
- **Shipped code and data.** Every count below came from a script run on the code in `src/` and on `public/assets/campus.json` and `population.json` on 24 December 2026.

## Player experience

### A good version

In Waterloo Park a woman asks "Can I pet your dog?" The owner stops and says "Sure, she loves people." She crouches side-on, lets the dog sniff her closed hand and rubs its shoulder. On Roslin Avenue a man sees a big dog coming, checks the road and crosses.

In April one student turns round before the nest at Matthews Hall, and another backs away from the hiss.

### A bad version

- Everyone stops for every dog, or the same pair stops again on every pass.
- A hand pats the air, or the dog walks on the spot while it is petted.
- The leash vanishes because the walker lost its route.
- A person steps into traffic to avoid a dog, or walks through a hedge.
- A label or prompt says "afraid of dogs".

## Behaviour and numbers

Every value without a source is chosen. Distances are measured on the ground between body centres unless a line says otherwise.

### What a person feels about a kind of animal

There are four stable numbers for each person. None is ever shown.

`draw(name)` is the first `random` draw from `src/geo.ts`, seeded by the resident-model `seed` of `JSON.stringify(['residents-reactions-to-animals', 1, personId, name])`. The personal part is `floor(draw(name) × 81) − 40`, a whole number from −40 to 40.
|Number|Sum, then clamp|Bands|
|---|---|---|
|`dog`|traits' `dogs` + personal, clamp −100 to 100. A dog-lover without a dog phobia is never below 45|loves ≥ 45, likes 10 to 44, neutral −34 to 9, wary −59 to −35, afraid ≤ −60|
|`wild`|35 if outdoorsy, + 15 if nerdy or artistic, − 15 if a homebody, + personal, clamp −100 to 100|keen ≥ 35, curious 0 to 34, neutral −30 to −1, uninterested ≤ −31|
|`nerve`|traits' `composure` + personal, clamp −80 to 80|steady ≥ 25, uneasy −9 to 24, jumpy −44 to −10, panicky ≤ −45|
|`feed`|20 if kind, + 15 if carefree, + 10 if trusting, − 25 if honest, − 15 if outdoorsy, − 10 if serious, + personal|feeds at 30 or more, or at 50 or more within 15 m of a no-feeding sign|

**Phobia.** A person whose `draw('fear')` is below 0.038 has one animal phobia. `draw('fear-class')` picks it: below 0.40 wasps and other insects, below 0.70 dogs, below 0.85 birds, otherwise wild mammals. The split is chosen. A dog-lover who draws dogs gets insects instead. A phobia sets that class to afraid, or wasps to panicky, and beats every other number.

Personality-traits has no code today. Without it the trait parts are 0. Name, family background, language, neighbourhood, income, job, gender, body and clothing are never read.

A stroll walker is usually not a town person: resident-model gives each stroll tag its own role person, aged 18 to 65, found with `resolve('city', tag)`. A script applied these rules, with the personality-traits spec's trait rules, to the 2,493 town people in `public/assets/population.json`. For the 2,189 aged 13 or older it printed:

- dogs: 165 love them, 788 like them, 1,020 are neutral, 165 are wary and 51 are afraid.
- wildlife: 249 keen, 936 curious, 757 neutral and 247 uninterested.
- wasps, with the phobia counted: 537 steady, 813 uneasy, 667 jumpy and 172 panicky.
- phobia: 38 wasps, 30 dogs, 11 birds and 16 wild mammals, which is 95 people or 4.3%. The expected number is 2,189 × 0.038 = 83.
- feeding: 313 feed without a sign and 29 beside one.
- raw nerve of −45 or below: 137. They run from a goose or a coyote.
- shooing: 296 are tidy, bossy or brave, and 234 of them have nerve of −10 or more and no fear of wild mammals.

Worked examples: Nora (`p0003`) has dog 19, wild 31, nerve −8 and feed 31. Ivo (`p0001`) has dog 43, nerve −36 and a wasp phobia, so he likes dogs and shrieks at wasps. Maya (`p0002`) has dog −32, wild 16, nerve 24 and feed −61.

### When someone decides

A person can react when all of these are true: they are 13 or older, they are in `crowd.selected`, perception's `probe` returns the animal in `visible` or its sound in `heard`, and nothing under "Who decides" holds them. This item builds the probe's points from the animal's record, because perception knows no animals. No child under 13 is in the walking crowd today.

Decisions run five times a second, staggered by person. Perception sees 55° to each side and 45° up or down from the head. Q is its light, weather and glass quality: 1 in sun, 0.5 in shade, × 0.75 in rain or snow and × 0.5 in fog. Movement shows at 4 + 36Q m. Recognising a kind or a dog's size needs the appearance range, 20Q m. Reading a posture such as a goose's display needs the action range, 10Q m. A hiss or honk is heard by its loudness.

**After dark Q is 0 outdoors**, because perception's live scene is given no lamps. Until an item supplies lamps, people then see only movement within 4 m. They treat it as a medium dog, and step aside or stand still if afraid.

The decision is final when it is made. It is remade only when the animal's act changes, the animal is lost from sight for 2 s, or a higher rule takes the person. Each decision draws its chances from a generator seeded by person, animal and game day.

**Limits.** All are chosen.

- One person greets or crouches at a dog at a time, and one more may stand and smile 1.6 m away. Everyone else walks on.
- At most three people photograph one animal. A new photographer starts at least 1.2 s after the last.
- At most six people react bodily to one animal at once, not counting wasps and people backing away from danger.
- The same person and dog greet at most once a game day. A dog's owner is not asked again for 90 s after an answer. A smile at the same dog is repeated only after 10 minutes.
- A person who finished a stop does not start another for 60 s. Avoiding danger ignores this limit.

Of 1,609 strolls 13 have a dog, all out at 17:00. A simulated hour printed 518 meetings within 4 m, and in Waterloo Park dog stroll 74 meets stroll 73 about every 78 s. With the chances below, 10.7% lead to a request: about 55 an hour before the limits. The player sees fewer: only selected people react and `DogWalks` draws at most two dogs (one on mobile), each within 42 m.

### Asking to pet a dog

**Who asks.** At 6 m, the distance personality-traits already uses for a dog, a person who loves dogs asks with chance 0.70 and one who likes them with 0.15. Nobody asks when due somewhere within 10 minutes, on a call, with both hands full or walking a dog of their own; when the dog is loose, on duty (`service` or `police` in its record), eating or barking; in heavy rain; or when less than 1.2 m of clear path would be left. A person who loves or likes the dog and does not ask looks at it for 1.5 s and smiles.

**The timeline.** Time 0 is the first word of the question. A late step holds the last pose.

|Time, s|Person|Owner and dog|
|---|---|---|
|before 0|From 6 m slows to 0.6 m/s, looks at the dog, then at the owner|Walks on|
|0 to 1.6|Asks when 4.0 m away, still closing|Looks up at 0.3 s and stops within 1.0 s|
|2.0 to 3.2|Stops 1.6 m from the dog|Answers. The answer is final at 2.0 s|
|3.2 to 4.2|Steps to 0.8 m from the dog's chest, body turned 45°|Holds the leash short|
|4.2 to 4.9|Crouches (loves) or bends (likes)|Dog looks at the person|
|4.9 to 5.3|Holds out a closed hand 0.25 m from the nose|Dog turns its head to the hand|
|5.3 to 6.5|Holds still|Dog sniffs. It accepts or refuses by 6.5 s|
|6.5 to 9.5|Pets the near shoulder at two strokes a second. A petter who loves dogs talks to it|Dog stands|
|9.5 to 10.5|Lifts the hand 0.15 m and waits|Dog may lean in|
|10.5 to 11.1|Stands up|Dog stands, leash still short|
|11.1 to 12.3|Thanks the owner|Owner nods and lets the leash out|
|12.3|Both walk on|Both walk on|

The 3.0 s bout is sourced and the other times are chosen. The chance of one extra bout is 0.35 and of two 0.15. Each adds 4.0 s, so a greeting lasts 12.3, 16.3 or 20.3 s.

The owner covers 0.5 × 1.0 × 1.3 = 0.65 m while stopping, and the person 4.0 − 0.65 − 1.6 = 1.75 m at 0.6 m/s in 2.9 s, before the answer ends.

**The owner's answer.** Yes has the chance `clamp(0.80 + warmth ÷ 200, 0.50, 0.97)`, where `warmth` comes from personality-traits. Warmth runs from −40 to 40, so the chance is 0.60 to 0.97. An owner who must be somewhere within 5 minutes says no. The lines are "We're running late, sorry," "She's in training," and "He's not great with strangers." After a no the person says "No problem," steps 0.6 m aside from 3.2 s and has passed by 4.4 s.

**The dog's answer.** `dog-behaviour` decides it when built. Until then a dog refuses 1 time in 10, drawn from person, dog and day. It turns its head away at 6.0 s, the hand goes back, and the person stands up from 6.5 s and says "That's okay."

**Contact.** The palm must be within 0.03 m of the coat's surface during a bout, never deeper than 0.02 m, and never on the head. If the reach fails the person stays in the sniff pose for the bout and then thanks the owner. Neither body is pushed.

**Cancel.** Before 0 s the person speeds up again over 0.5 s. After 0 s an interruption (a blow, a shout of danger, the owner being called away) releases the hand in 0.15 s and stands the person up in 0.5 s.

**The player's dog.** When the player walks their own dog (`src/pet-walk.ts`), the same people ask the player. There is no new prompt. On that walk the player only moves along `courtWalk()`, while forward is held. Standing within 2.5 m of the person for 1.2 s after the question means yes. Walking on more than 1.0 m means no. If the player walks off later, the person lets go and stands. People ask only while the pet's `phase` is `walking`.

### Puppies

A puppy is a dog younger than 26 weeks (chosen), or a record with `young: true`. A person who loves or likes dogs crouches from 5 m with chance 0.90, and a neutral person with 0.25. They make a high "Oh, look at you!" at 0.6 s, crouch from 0.6 to 1.3 s at 1.8 m, hold out an open low hand and wait. If the puppy comes within 0.7 m and the owner nods, which takes 0.6 s, the greeting joins the table above at 4.9 s. If it does not come in 5 s, the person gets up. A wary person only looks, and an afraid one treats it as a small dog.

### Avoiding a dog

A dog's size class comes from its shoulder height: small under 0.35 m, medium 0.35 to 0.54 m, and big from 0.55 m. The shipped dog model is 0.56 m tall at the upper leg and drawn at 0.86 to 1.08 scale, so 0.48 to 0.60 m. It is big at a scale of 0.983 or more, which today is 3 of the 13 dogs (strolls 644, 1270 and 1341).

A person who is afraid avoids every dog. A wary person avoids big ones, and any dog that is loose, barking or pulling. The dog must be coming closer or standing within 3 m of the person's path. The wanted distance is 3.0 m for wary and 6.0 m for afraid, and 1.5 m more if the dog is loose.

Four answers are tried in this order. A wary person starts with the second.

1. **Cross the street.** This needs a sidewalk or footway within 20 m on the other side, and enough time. With `D` the distance to the dog, `w` the way across, `v` the person's own speed and `d` the dog's speed toward them, crossing takes `t = w ÷ (1.15 v)`. The person looks both ways for 0.8 s first. They cross if `D ≥ 4 + d(t + 0.8) + 0.8v`. The 4 m margin is chosen. On Roslin Avenue North `w` is 12.44 m and stroll 990 walks at 1.41 m/s: `t` is 7.67 s, and with a dog at 1.30 m/s the limit is 4 + 11.01 + 1.13 = 16.1 m. The slowest stroll, at 1.11 m/s, needs 18.6 m. Both are inside the 20 m recognition range in sun. Rain or snow cuts that to 15 m, shade or fog to 10 m and night to nothing, so the next answer is used.
2. **Give it room.** Move sideways on clear ground to the wanted distance, at most 3.0 m from the path, and keep walking. The head stays on the dog until it is 2 m behind.
3. **Turn back** and take the path the other way, if the person is afraid.
4. **Stand still** at the edge of the path, turned away, arms in, until the dog is 3 m past. The owner shortens the leash and says "He's friendly, don't worry."

**Safe crossing.** A flagged crossing within 25 m that is reachable in time is used first, under navigation's gate rules. Away from one, a person may cross only a road of at most 9 m with one lane each way and no signal within 30 m. No vehicle, bicycle or bus may be due to reach the line within the time on the roadway plus 3 s. For the 7.8 m road above that is 7.8 ÷ 1.62 + 3 = 7.8 s, and a car at 40 km/h must be at least 87 m away. The person waits at the curb for at most 3 s and then uses answer 2. The 9 m limit covers 240 of the 633 mapped road pieces. `street-crossing-behaviour` replaces this paragraph when it exists.

Once across, the person walks on in the same direction. They cross back under the same rule when the dog is 8 m behind, or at the next flagged crossing if no gap comes within 10 s.

### Nesting geese

The framework gives the goose a warning radius of 10 m, a display, then a charge.

**Those who know.** A person knows a nest when they have seen it in the last 30 days, seen the goose display, or read a sign beside it. On campus in nesting season 70% of residents (chosen) know each nest from the start, by a stable draw. They keep 12.2 m away.

- If the route passes inside that circle and leaves it again, the person walks round it on the path's own side if that arc is all clear ground, and otherwise on the other side. The detour may add at most 25 m.
- If neither side is clear, or the route ends inside the circle, they stop at 12.2 m, look at the goose for 1.0 s and turn back.

**Those who do not.** They walk on until the framework's `display` or `alert` event, or until they see or hear the goose. Then, by nerve:

|Nerve|Reaction|
|---|---|
|−44 or more|Stops in 0.4 s, turns to face the goose, holds its gaze and walks backward at 1.2 m/s to 12.2 m. Steady people also raise both hands overhead|
|−45 or less, or a bird phobia|Yells, turns and runs at 3.1 m/s|

The framework spec calms a goose when a person leaves at 0.2 to 2.2 m/s and adds threat above that. From a display at 7.85 m, backing away takes (12.2 − 7.85) ÷ 1.2 = 3.6 s. A runner stops 20 m from the nest.

On a `charge` everyone raises both arms and keeps backing, or keeps running. Afterwards the person knows the nest. A person who sees someone chased stops at least 12.2 m away and watches.

### Photographs

A **subject** is a coyote, a heron or any species whose record says `photo: true`. The person must not have a phobia of its class. Keen people always want the picture and curious people with chance 0.35. Leaving out bird and wild-mammal phobias, that makes (248 + 0.35 × 924) ÷ 2,189 = 26% of people willing.

They must recognise the animal, so the limit is 20Q m, or 20 m in sun. From 15 m to that limit they stop where they are. A moving animal is noticed farther off, to 40 m in sun: a keen person then walks to 18 m along clear ground, for at most 10 s, and others look for 2 s. A person nearer than 15 m first backs along clear ground at 1.2 m/s to 15 m. In shade or rain, where 20Q is 15 m or less, or with no clear ground, they only look. If the animal's alert state rises, they stop approaching.

|Time, s|Step|
|---|---|
|0 to 0.4|Notices and turns the head|
|0.4 to 0.9|Stops and turns the body|
|0.9 to 1.8|Takes out the phone|
|1.8 to 2.1|Raises it. The 0.30 s lift is the one phone-in-hand uses|
|2.1 to 3.6|Frames the animal and follows it|
|3.6|First picture|
|to 3.9|Holds still|
|3.9 to 4.3|Lowers the phone|
|4.3 to 5.5|Looks at the picture|
|5.5 to 6.3|Puts the phone away and walks on|

One to three pictures are taken, 1.2 s apart, with equal chance, so the act lasts 6.3, 7.5 or 8.7 s. The picture is final at its own instant. Then this item reports `photo-taken`. If the animal leaves before 3.6 s, the person lowers the phone and shrugs, and no picture is reported. A person holding things in both hands only looks.

### Coyotes

Distance decides first.

- **Beyond 15 m:** photograph, watch or walk on by the rules above. A person walking a dog shortens the leash, and picks up a small dog when the rig allows it.
- **Within 15 m, or when it follows:** face it, back away at 1.0 m/s and wave both arms. At 8 m or less, shout "Hey! Go on!" at 32 m loudness, once every 2.5 s, up to three times. The framework's coyote flees from a 2 s stare or a shout.
- **Raw nerve of −45 or less, or a phobia of wild mammals:** turn and run at 3.1 m/s. The framework's coyote follows at 15 m for up to 10 s. The runner looks back after 2.0 s. If it is there, they stop, face it and shout.

Once safe, a person warns others walking toward it within 12 m, once: "There's a coyote back there."

### Wasps

A wasp record is a point near a person's head or food. The reaction starts when one comes within 1.0 m of the head or 0.5 m of food in the hand. `insects-and-small-creatures` decides when wasps exist.

|Band|Reaction|
|---|---|
|Steady|Keeps still, or walks on at the same speed, and follows it with the eyes. Covers a drink with a hand|
|Uneasy|Leans the head and chest 0.25 m away over 0.3 s and steps 0.5 m sideways|
|Jumpy|Swats: two to four open-hand sweeps of 0.45 s each, elbow leading, while stepping back 0.4 m|
|Panicky or phobic|Flinches in 0.15 s, shrieks for 0.6 s, sweeps both hands twice and runs 4 m at 3.1 m/s|

The act ends 1.5 s after the wasp is more than 2 m away. If it follows, uneasy becomes jumpy after 6 s and jumpy becomes panicky after 12 s. Steady people never change. A swat is reported with its hand path and instant, so the insect item can decide a hit, an alarm scent or a sting. Anyone with a child, hot drink or tool in that hand leans instead. Sweeps stay at least 0.10 m from any other person's body.

A shriek is emitted to perception as `shout`, 32 m. An emitted event has no cause field and its actor must be a person, so only this item's `shrieked` event names the animal. No shipped gameplay listener acts on a `shout`. This item makes hearers look round for 1.5 s, and nobody flees or calls 911.

Seated people lean or swat from the seat. Only the panicky get up, and they go back when the wasp has been gone for 5 s.

### Feeding ducks

A feeder needs bread or other feed in hand and must be standing within 3.5 m of water with a duck, goose or swan within 15 m. A person whose `feed` passes the limit and who starts a visit beside water carries bread with chance 0.5. Held props have no bread today, so Milestone 7 adds a bread profile.

They stop facing the water and throw 3 to 6 pieces, one every 2.5 s. Each throw takes 0.8 s and lets go at 0.45 s. The piece lands 1.5 to 3.5 m out, which must be water or open ground, and becomes one framework food record of class `bread` with one bite. Uneaten pieces are removed after 60 s. A throw is final when it leaves the hand. If birds come within 0.6 m of an uneasy, jumpy or panicky feeder, that person steps back 1 m and finishes.

A **sign** works within 15 m on the side it faces. Outdoorsy, honest or bossy people, 310 in the count, object with chance 0.4 when passing within 5 m of a feeder: "You're not supposed to feed them. There's a sign." Without a sign they say "Bread's bad for them, you know." A feeder with `feed` below 60 stops at once and says "Oh. Right." The others say "It's just bread" and throw once more.

Without a sign provider, no sign exists.

### Raccoons at bins

This starts when a raccoon or skunk is feeding within 2.0 m of a bin or cart and a person sees it within 12 m.

- **Shoo it:** tidy, bossy or brave people with nerve of −10 or more and no wild-mammal phobia. Bin owners will join them once an item records owners. They stop 5.5 m away, outside the framework's 5 m cornered radius, clap twice at 0.4 s and 0.8 s, step forward 0.5 m and shout "Go on, get!" from 1.0 to 1.8 s. The framework makes an animal flee from that 32 m shout. If it is still there at 2.5 s, they try once more. At 5.0 s they give up with "Fine. Enjoy," and leave.
- **Go round:** everyone else keeps 6 m away.
- **Back away:** when it displays, charges or is cornered, everyone backs off at 1.2 m/s to 8 m and does not shoo it again that day. A skunk is never shooed, and its display sends everyone back to 8 m at 1.6 m/s.

A person who shooed it from a waste station closes an open lid with the shipped `WasteStations.set(id, {lid: 0})`. Mapped bins have no lid to close. Nobody hits or throws at an animal.

### Moving off the route and back

A shipped walker's place depends only on time along a stroll.

- **Stop.** Once a frame this item sets `m.time = q + 2 × cycle − elapsed`, where `q` is the held place, so the position does not change. It must not use `m.time -= dt`: `Crowd.crossingUsers`, `clearCoach`, `trail-host` and encounters already do, and two holds in one frame would walk the person backward. The speed falls to 0 over 0.5 s and rises again over 0.5 s, and the missing distance is taken from the held clock, not skipped.
- **Step aside or go round.** The clock is held at the leaving point. The body follows a path of clear points, tested with the same wall, water and blocked checks as `pathways` uses, with turns of at most 120° a second. At the rejoining point the clock is set to that point's place on the route.
- **Turn back.** A stroll goes to its end and returns. With `q` the place in the double cycle, the same spot on the other leg is `2 × cycle − 2.7 − q`, where 2.7 s is the shipped rest at each end. The heading differs by half a turn, which the person makes in 1.2 s.

A person never leaves the path for a point on another floor, on water, in a building footprint or on a step higher than 0.15 m. A body more than 0.05 m from its route when rejoining walks there first. No position change in one frame may exceed the current speed × the frame time + 0.02 m.

## States and edge cases

- **States:** calm, noticing, approaching, engaged (asking, petting, photographing, feeding, shooing), avoiding, retreating, returning. One person has one state and one animal. The strongest cause wins: charge, wasp, display, coyote within 15 m, feared dog, raccoon, puppy, dog, subject, ducks.
- **Start.** The first decision waits 0.5 s, and nobody starts in the middle of an act.
- **Stop.** Poses are released with character-animation's fixed 0.1 s fade, held clocks are freed, and `onCleanup` removes every hook. Teardown puts each person back on their route at once. `enable(false)` is gentle: no new acts, people off their route walk back, and anyone in the roadway finishes crossing.
- **Startup.** If any feature's `setup` throws, the host stops every feature and the game does not load. So `setup` here catches its own errors, removes its hooks and returns a service that does nothing. If `update` throws, only this feature and those that require it are released.
- **Failure.** If a pose, line, phone or bread item fails to load, the act runs without it, or ends if it was the point of the act. A pet without a reachable coat ends after the sniff.
- **Late results.** A route or voice line that arrives after its act has ended is dropped by serial number.
- **Animal gone.** If the animal is released, killed or hidden, the act ends within 0.4 s. If a petted dog is hurt, the person stands up and `fight-or-flight-response` takes over.
- **Owner gone.** If the owner leaves with the dog during a greeting, the petter's hand is released when the gap passes 1.1 m.
- **Two askers at once.** The one with the lower gap wins, then the lower person ID. The other smiles.
- **Player in the way.** A person never pushes the player. If the player stands between petter and dog, the person waits 2 s and gives up. A blocked retreat goes round the player.
- **Walls, doors, glass and floors.** Perception today treats building windows as solid wall, so nobody indoors notices an animal outside. If it later opens windows, someone behind glass may only smile at or photograph an animal. An animal on another floor is ignored. Nobody backs through a door. Indoors, only wasp and dog reactions apply, and a room whose light reads 0 follows the night rule.
- **Night, rain and snow.** Q shortens recognition, so people step aside instead of crossing. On ice or snow with grip below 0.5 nobody runs above 2.0 m/s or crosses away from a crossing.
- **Vehicles.** Drivers, cyclists and bus passengers do not perform these acts.
- **Many causes.** When the player travels to another place, all acts end silently and residents return to their routes.
- **Saved.** Known nests, today's greeted pairs, today's owner answers and lasting scares are saved as `{version: 1, nests, pairs, answers, scares}`, with at most 500 entries of each and the oldest removed first. A person hurt by an animal has −30 on that class's number for 30 game days. An act in progress is not saved. If `accepts` refuses a save, save-state marks the whole record as damaged. So `accepts` checks only for an object with a known version, and loading drops each damaged row alone.

## Interfaces

### Module

Code goes in `src/things/residents-reactions-to-animals/`: `index.ts` for the pure decision, `subjects.ts` to read animals, `acts.ts` for the timelines, `route.ts` for leaving and rejoining, `poses.ts`, `lines.ts` and `thing.ts`. Tools go in `tools/things/residents-reactions-to-animals/`. There are no assets. Its `requires` lists the built features it calls: `resident-model`, `perception`, `character-animation`, `navigation`, `held-props-and-grips`, `voice-pipeline`, `localized-text-system`, `game-clock` and `save-state`. `ctx.get` throws for an unlisted ID, and a listed ID missing from the catalogue stops the game from loading. So an unbuilt feature is never listed: its builder lists this item and registers through a function below. It provides the service `residents-reactions-to-animals`:

- `attitude(personId, class)` returns the number, band and phobia flag. It is pure.
- `decide(input)` returns the act, the chance used, and the rule that matched. It is pure.
- `read(personId)` returns the frozen current act, animal, step and start, or nothing.
- `subscribe(listener)` delivers `noticed`, `asked`, `answered`, `petted`, `refused`, `avoided`, `crossed`, `retreated`, `photo-taken`, `swatted`, `shrieked`, `fed`, `shooed` and `ended`, each once, with person, animal, position and game time.
- `subjects(provider)` adds animals that the framework does not carry, as `{id, near(x, z, r)}` returning `{id, class, x, y, z, heading, speed, height, young, loose, owner, state, photo}`. Classes are `dog`, `goose`, `waterfowl`, `heron`, `coyote`, `raccoon`, `skunk` and `wasp`.
- `signs(provider)` adds no-feeding signs as `{x, z, yaw, rule: 'no-feeding'}`.
- `feeding(personIds, place, count)` asks people to feed at a place. It returns `accepted` or `refused` and is subject to the same limits.
- `claim(act, owner)` lets a later item replace the movement and pose of one act. It returns a release function.
- `crossing(provider)` lets `street-crossing-behaviour` answer `may(personId, from, to)`.
- `traits(provider)`, `duty(provider)` and `animals(provider)` let personality-traits, daily-routine-planner and the framework register when they are built.

Every function throws on an unknown class, act or rule, so a wrong name is never ignored. Listeners run after the frame's decisions, and one that throws is removed and logged.

### What it uses and the fallback

The animal framework, personality-traits, daily-routine-planner, every species item, `dog-behaviour`, `fight-or-flight-response`, `moods-and-emotions` and `waste-bins` have no code today.

|Need|Source|Fallback now|
|---|---|---|
|Animals and events|animal-behaviour-framework `near`, `read`, `subscribe`|`DogWalks.visible` and the player's pet, read by `subjects.ts`. `visible` holds positions only, so heading and speed come from the owner's stroll and scale from `DogWalks.routes`|
|Startling an animal|perception `emit` of a `shout`, which the framework will hear|nothing leaves, and the shoo ends in "Fine. Enjoy"|
|Bread|framework `food(provider)`|the piece is drawn, sinks out of use and is removed after 60 s|
|Species: heron, wasp, puppy, dog size|`herons-and-raptors`, `insects-and-small-creatures`, `dog-breeds`|stand-ins in tests, nothing in normal play. Dog height is 0.56 m × scale|
|`dogs`, `composure`, `warmth`, `has`|personality-traits|0 and no traits|
|Seen and heard|perception `probe`, `emit`|none needed, it is built. `hiss`, `honk` and `bark` are not known sounds, so their record gives a radius|
|Arms, head, crouch|character-animation `playLayer`, `owns`, `stopLayer`; `reach` in `src/gestures.ts` (the one in `src/pet-walk.ts` is private)|none needed, they are built. Layers only rotate joints, so `poses.ts` lowers the hips itself for a crouch|
|Route to the other side|navigation `project`, `plan`|no crossing, answer 2 is used|
|Vehicle times|`Traffic` lane positions and speeds|if they cannot be read, nobody crosses away from a crossing|
|Phone, bread, bags|held-props-and-grips, which has a phone and bags but no bread yet|a look instead of a photo, no feeding|
|Lines|voice-pipeline and localized-text-system|the subtitle alone. The IDs of lines still waiting for French go in `tools/things/localized-text-system/fr-CA-pending.json`|
|Duty in 10 minutes|daily-routine-planner|nobody is in a hurry|
|Saving|save-state|memory for the session only|

### Who decides

1. Falls, vehicle contact and `Encounters.active` always own the body.
2. `fight-or-flight-response` owns a person from the frame an animal's strike does damage, or when a person or weapon threatens them. A display or a charge without contact belongs to this item.
3. A conversation with the player, a quest, a paid job at a counter and an evacuation refuse all acts here except those for a charge, a display, a wasp or a near coyote.
4. Next comes this item. The dog tell of personality-traits, moods, gaze and idle gestures yield to it. A mood never changes a decision here, only `posture` and `speed`, through `claim`, once `moods-and-emotions` is built.

`dog-behaviour` owns a dog's consent, barking and pulling. `pet-and-feed-animals` and `fend-off-animals` own what the **player** does, and `onlookers-and-helpers` crowds at an attack.

### Changes to shipped code

A walker in `crowd.guidance` loses its `route` in `Crowd.find`. Its dog then disappears, and `Traffic.yieldWalk` ignores it, because that counts only people with a route or an encounter mode. So this item never uses `guidance` on a street. It adds an optional `Stroll` field, `adjust?(m, elapsed)`, called at the end of `sample` in `src/paths.ts`. It may change `m.x`, `m.z`, `m.a`, `m.phase` and `m.moving`.

A hook on `Crowd` would miss callers. `crossingUsers`, `find`, `tick` and `clearCoach` in `src/crowd.ts`, `src/trail-host.ts`, `src/dog-walk.ts`, perception's `population.ts` and level-of-detail's `residents.ts` all call `sample`, some on a `{...m}` copy, which carries the field. They call it several times a frame, sometimes for another time, so `adjust` only reads the pose stored by `update` and never advances anything.

|Existing user|How it keeps working|
|---|---|
|`src/crowd.ts` `passing`, crowd separation and vehicle adjustment|They run after the hook and may still nudge the body|
|`src/dog-walk.ts` `show`|Passes `standing` as true to `dogSlot.pose` when `m.moving` is 0, or the legs freeze in mid-stride. `dogClear` hides a dog when any body is within 0.5 m of its centre line, so the current petter is left out of `occupied`|
|`src/crowd.ts` `tick`|Skips a body that is behind the camera and over 17 m away, unless `detailAt` keeps it. The act's clock still runs, without poses|
|`src/traffic.ts` `yieldWalk`|Reads `r.route.speed × r.route.moving`, so a person crossing is seen and yielded to|
|navigation, door-handling, level-of-detail, messaging travel, room plates and physics lanes|They use `guidance`. A walker found there is never given an act that moves|
|`src/encounters.ts` protective dog|Keeps its bite. A dog in an encounter is never greeted|
|`src/pet-walk.ts`, `src/care.ts`|The player's dog gives its position and state|

Tests that must still pass, all in `tests/` with the ending `.test.mjs`: `dog-walk`, `park-dogs`, `pet-care`, `pet-route`, `encounters`, `traffic`, `city-life`, `park-transit`, `campus-lamp`, `ion-crossing` and `walkways`. So must `tests/pet-replay.mjs`, `tests/play.mjs` and the tests in `tools/things/perception/`.

### Hooks for others

`victoria-park-kitchener-life` uses `feeding` and `signs`. `canada-geese`, `ducks-and-waterfowl`, `herons-and-raptors`, `coyotes-and-foxes`, `raccoons-and-skunks`, `dog-breeds` and `dog-behaviour` need only framework records, and `insects-and-small-creatures` the `subjects` provider. `social-media-feed` reads `photo-taken`.

### Test controls

Milestone 1 delivers `walk.treat`, only with `?qa`:

- `reset(seed)` clears all acts, limits and stand-ins.
- `person(tag, {points, speed, traits, dog, wild, nerve, feed, phobia, warmth, knows, holding})` puts one selected walker, under its real stroll tag, on a given line and forces any number or draw.
- `animal(kind, points, {speed, height, young, loose, owner, state, id})` adds a plain stand-in, or ties a shipped dog to a `person`. Setting `state` to nesting, display, charge, flee or calm sends the event the framework will send later. A stand-in has no threat value. Once the framework is built, this calls its spawn control.
- `draw(name, value)`, `light(q)` to force Q or free it, `sign(x, z, yaw)`, `bin(x, z)`, `car(distance, speed)`. The clock uses the shipped `walk.clockQA.pin`.
- `trace(tag)` gives each step with its time, distance, position and rule. `audit()` gives the population counts. `cost()` gives the milliseconds used.
- `view(position, target)` sets the separate recording camera. `detail('auto' or 'full')` and `enable(on)`.

## Coverage

The rules apply to every selected resident in Waterloo and Kitchener, outdoors and indoors. Dogs are the 13 dog strolls (all out at 08:00 and 17:00, 4 at 13:00, 2 at 01:00), the player's dog and the two fenced Waterloo Park dogs, which are watched and never asked about.

Places come from the data: 54 water areas, 51 woods, 55 mapped bins, the waste stations and every registered nest. Milestone 8 must find a Kitchener point that loads, or report that none does.

Beyond 45 m decisions run 2.5 times a second and hands skip the final fit to the coat. People who are not selected do nothing, except that a stroll blocked by a known nest keeps its detour when it appears.

## Art direction

This item adds only poses to the shipped bodies: crouch, bend, offered fist, stroking hand, backward walk, raised arms, open-hand sweeps, flinch, phone in portrait at eye height, underarm throw and claps. Each must read in silhouette from 15 m. The backward walk's stride matches its speed within 5%. Start offsets of up to 0.4 s keep people in view out of phase. Stand-ins are never drawn without `?qa`.

The budget is no new draw call or triangle except a held phone or a bread piece, at the cost held-props-and-grips charges. The feature may average at most 0.10 ms of processor time a frame on the Mac mini called Ralph, with 43 selected residents and 12 animals (chosen, not timed). The Milestone 1 builder first measures one `probe` and reports if 43 × 5 decisions a second cannot fit.

## Milestones

```json
[
  {"title":"Decide how each resident feels and stay on the route","goal":"Numbers, phobias, pure decision, animal reader, Stroll.adjust hook with stop, detour and turn-back, limits, a safe setup and walk.treat. Nothing changes in normal play."},
  {"title":"Stop and ask to pet a dog","goal":"Residents ask, owners and dogs answer, petters crouch or bend and touch the coat, others smile, and the player's own dog is asked about without a prompt."},
  {"title":"Coo at puppies and keep away from big dogs","goal":"Puppy crouches, and wary or afraid people who cross the street safely, step aside, turn back or stand still."},
  {"title":"Respect a nesting goose","goal":"People who know a nest go round it or turn back. Others back away facing the goose, or run and make it worse."},
  {"title":"Photograph wildlife and handle a coyote","goal":"Phone photographs by at most three people, and backing away, waving, shouting or running from a near coyote."},
  {"title":"Shriek, swat, lean or keep still at wasps","goal":"Four reactions by nerve, standing, walking and seated, with escalation and the swat event for the insect item."},
  {"title":"Feed ducks and shoo raccoons","goal":"Bread throws, signs and objections, and claps, shouts and retreats at a raccoon."},
  {"title":"Prove it across the map","goal":"Saving and scares, both cities, night, rain and snow, reduced detail, the time budget, start and stop, and a blind review against footage."}
]
```

## Acceptance checks

### Common setup

- Load `?qa` at 960 × 540 with a device scale of 1, through a capture-harness case with `when: '2026-09-17T17:03:00-04:00'` and `seed: 12345`. The harness fixes the date and `Math.random` from these. Answer `/conditions` with that time and no report.
- Wait for `walk.things.ready`, the `ready` class on the body and the loading cover at opacity 0. Call `walk.freeze()`, `walk.clockQA.pin(1789678980000, 'Clear')` and `walk.treat.reset(73)`. Advance only with `walk.update(1/60)`. Unless a check says otherwise, every number not listed is forced to 0, no phobia is set, chances are forced by `draw` and `light(1)` stands for full sun. Every animal except a shipped dog is a `walk.treat.animal` stand-in.
- `trace` times are accurate to one decision step, 0.2 s, and pose times to one frame, 0.017 s. Distances have a tolerance of 0.10 m unless stated.
- **Place Q, Arts Quad.** The line runs from A (53.55, 47.15) to B (65.67, 63.42), 20.29 m along shipped stroll 0. Player camera: `walk.go(63.62, 52.3, 2.214, 0.12)`, 5 m from the middle of the line and facing it. Wide camera: (70, 9 up, 47.5) to (59.6, 0.8 up, 55.3).
- **Place S, Roslin Avenue North.** The east sidewalk is stroll 990. Points on it: P (788.23, 889.65), D (776.02, 868.98), which is 24.0 m ahead, and E (766.87, 853.48). The west sidewalk is stroll 991, 12.44 m away. Player camera: `walk.go(792.3, 896.54, 0.53, 0.12)`, 8 m behind P. Wide camera: (793, 9 up, 882) to (776, 0.5 up, 876).
- **Place M, Matthews Hall Green**, with its cameras from the animal-behaviour-framework spec: `walk.go(-251.3, -309.6, 0, 0.12)`, wide (−236, 9 up, −306) to (−251, 0.5 up, −321). The clock is 10:00 on 20 April 2027.
- **Place L, Silver Lake.** The path point (967.18, 471.97) is on stroll 682, and water begins 1.9 m to the north-east at (968.47, 470.58). Player camera: `walk.go(961.31, 466.53, -2.32, 0.12)`, 8 m along the path. Wide camera: (958, 9 up, 480) to (968, 0.5 up, 471).
- **Place W, waste station.** The station `physics` at (27.9, −26.8), yaw −0.48, 1.57 m wide and 0.48 m deep, 3.15 m from stroll 869. It replaces the mapped bin at (28.9, −26.01). Player camera: `walk.go(28.9, -14, 0, 0.12)`. Wide camera: (40, 9 up, −16) to (28, 0.5 up, −26.8).
- **Place C, the player's dog walk.** `courtWalk()` from (696.84, 446.92), 102.6 m long. Its straight part from (701.50, 443.57) to (741.28, 420.22) has clear ground 4 m to each side.

A node script tested the points, sight lines and distances against the shipped collision code, with a stub for the drawing library. No check was run in the game. `walk.treat` does not exist yet.

1. **Milestone 1, whole population.** Run `audit()` over `public/assets/population.json`. Expect every count under "What a person feels about a kind of animal", with 165 + 788 + 1,020 + 165 + 51 = 2,189, and the numbers for Nora, Ivo and Maya. Reverse the people, then rename them all, and expect equal results.
2. **Milestone 1, normal view.** At Q capture the player view with the feature on and off after 10 s. The images and `walk.info()` calls and triangles must be equal.
3. **Milestone 1, wide view: stop, detour and turn back.** At Q put a person on the line at 1.46 m/s. From the wide camera: (a) hold for 5 s at the middle, and expect the arrival at B to be 5.0 s late, plus at most 0.5 s for slowing and starting; (b) force a circle of 12.2 m round (55.6, 58.27), 5 m from the middle of the line, and lengthen the line by 10 m at each end. The person leaves it near (52.96, 46.36) and rejoins near (66.26, 64.21). The arc is 2 × 1.1486 rad × 12.2 m = 28.02 m, which takes 19.2 s. (c) Turn back at the middle and expect the same position before and after, within 0.02 m, and a half turn in 1.2 s. In every frame of all three the step must be at most speed ÷ 60 + 0.02 m.
4. **Milestone 1, edges.** Pass `dog` 45, 44, 10, 9, −34, −35, −59 and −60 and expect loves, likes, likes, neutral, neutral, wary, wary and afraid. Pass nerve 25, 24, −9, −10, −44 and −45 and expect steady, uneasy, uneasy, jumpy, jumpy and panicky. Pass a dog-lover with dog −40 and expect 45. With no traits provider, as today, expect personal parts only. Use an unknown person ID and expect no act and no error, and an unknown class and expect an error. Leave `adjust` unset and expect `tests/dog-walk.test.mjs` to pass. Hold one person, then call `crossingUsers`, `find` and `tick` in one frame. Expect the crowd and perception to give one position.
5. **Milestone 2, normal view: a greeting.** At Q start a person with `dog` 60 at A and an owner with the shipped dog at B, both at 1.30 m/s, with ask, yes and no extra bout forced. Expect the decision at 6.0 m, (20.29 − 6.0) ÷ 2.6 = 5.5 s after the start, within 0.2 s. Measure from the first word: the owner still by 1.0 s, the answer at 2.0 s, the crouch at 4.2 s, the hand on the shoulder from 6.5 to 9.5 s and both walking at 12.3 s, each within 0.1 s. The player camera must show the hand on the coat, the dog standing on four planted paws and the leash still attached.
6. **Milestone 2, wide view: different people.** At Q send six people past one dog standing at the middle, 8 s apart, with `dog` 60, 60, 20, 0, −40 and 20. Force ask for the first two only. Expect one greeting. The second asker arrives during it and only smiles, 1.6 m away. The third and sixth smile, the fourth walks on, and the fifth, being wary, moves aside only if the dog is forced to 0.60 m tall. Repeat the first person after 100 s and expect no second question.
7. **Milestone 2, edges: refusals.** At Q force the owner's no, and expect no crouch and the person past by 4.4 s. Force the dog's refusal, and expect no contact and the person standing up from 6.5 s. Give the owner warmth −40, 0 and 40 and expect chances of 0.60, 0.80 and 0.97. Punch the petter at 8.0 s: the hand is free within 0.15 s and the encounter owns the body. Put the player between them and expect the person to give up after 2 s.
8. **Milestone 2, the player's dog.** At C reach the `walking` phase as `tests/pet-replay.mjs` does, and hold forward to (710.13, 438.51). Put a person forced to ask 20 m ahead at (727.37, 428.39), walking toward the player. Release forward at the question, and expect the hand on the dog after 1.2 s of standing plus the steps from 3.2 s in the table. In a second run keep walking 1.1 m past the question, and expect "No problem." Only the care prompts already on that walk may show.
9. **Milestone 3, normal view: crossing the street.** At S put a person with `dog` −70 at P walking at 1.41 m/s and a big dog (0.60 m) with its owner at D walking toward P at 1.30 m/s. Recognition comes at 20 m, (24.0 − 20) ÷ 2.71 = 1.5 s after the start. The limit is 16.1 m, so the person looks for 0.8 s, crosses, and reaches the far sidewalk 0.8 + 7.67 = 8.5 s after the decision. The dog has then come 11.0 m and the person 1.1 m before stepping off, so the dog is 20 − 11.0 − 1.1 = 7.9 m short of the crossing line. Tolerances: 0.4 s, 0.6 m.
10. **Milestone 3, wide view: every answer.** At S from the wide camera repeat with the dog first seen at 20, 17 and 15 m, by a stand-in that appears there. Expect crossing, crossing and stepping aside (15 < 16.1). Then use a wary person at 20 m and expect stepping aside to 3.0 m. After a crossing the person must walk on and return only when the dog is 8 m behind. No step may enter a hedge, wall or parked car.
11. **Milestone 3, edges: traffic.** At S put a car at 40 km/h (11.1 m/s) so that it reaches the line in 7.0 s, then in 8.5 s. The need is 7.8 s, so the first makes the person wait and the second lets them go. With cars every 5 s the person gives up after 3 s and steps aside. On a road of 9.1 m nobody crosses away from a crossing. With `light(0.5)`, as in shade, the dog is recognised at 10 m and nobody crosses.
12. **Milestone 3, puppies, player camera.** At Q put a puppy on a leash at the middle and send people with `dog` 20, 0 and −40, with their chances forced to pass. Expect two crouches at 1.8 m, starting with the voice at 0.6 s, and one look. Force the puppy to stay away and expect the person up again after 5 s. Force the neutral person's draw to 0.26, over the 0.25 chance, and expect a look.
13. **Milestone 4, normal view: warned by the goose.** At M put a stand-in goose with `state` nesting at (−251.3, −321.6) and the player at `walk.go(-251.3, -305, 0, 0.12)`. Send a person who does not know the nest north from (−251.3, −309.6), 4.6 m ahead, at 1.31 m/s with nerve 0. Force the display at 7.85 m, (12.0 − 7.85) ÷ 1.31 = 3.2 s after the start. Expect the person to stop within 0.4 s, face the goose and back away at 1.2 m/s, reaching 12.2 m 3.6 s later, within 0.4 s. Once the framework is built, repeat with its goose and printed display distance. It must calm without a charge.
14. **Milestone 4, wide view: those who know.** At M run stroll 1499 toward its start at (−259.79, −317.96), 9.24 m from the nest, with `knows` true. Expect the person to stop 12.2 m from the nest, look for 1.0 s and go back. At Q force a nest at (55.6, 58.27) and expect the arc of check 3. Over 1,000 residents, those who know a campus nest must number 700 ± 45, about three standard deviations (√(1,000 × 0.7 × 0.3) = 14.5).
15. **Milestone 4, edge: the wrong move.** Repeat check 13 with nerve −50. Expect a yell and a run at 3.1 m/s round the ground that is blocked in places from z = −300 to −304.6. Set the stand-in to charge and expect the run to go on. Once the framework is built, its threat value must rise, and a strike must hand the person to `fight-or-flight-response` in the same frame, or without it to `Encounters`. With a wall on both sides of a path expect turning back and no step through the wall.
16. **Milestone 5, normal view: a heron.** At L put a person with `wild` 50 at the path point (959.7, 465.0) and a heron on the water at (977.7, 465.0), 18.0 m away and inside the 20 m limit. The player stands at `walk.go(967.18, 471.97, 0.82, 0.12)`, 10.2 m from the person. Expect the first picture at 3.6 s, one `photo-taken`, and the phone gone at 6.3 s, each within 0.1 s. The phone must point at the bird within 5°. Then put the person at (967.18, 471.97), the player at the usual L camera and the heron on the water at (973.8, 464.7), √(6.62² + 7.27²) = 9.8 m away. The ground straight behind is blocked and wet, so expect them to back 11.4 m along the path in 9.5 s to (958.8, 464.2), 15 m from the bird, and then frame.
17. **Milestone 5, wide view: a group and a coyote.** At the framework's Village Green place, `walk.go(-525.6, -84, 0, 0.12)`, put a stand-in coyote at (−525.6, −114) and five keen people 18 m from it, at 30° steps from (−541.2, −105) to (−510, −105), facing it. Expect at most three phones up, with starts at least 1.2 s apart. Move the coyote to 12 m from one of them: that person backs away at 1.0 m/s with both arms waving, and shouts only at 8 m or less.
18. **Milestone 5, edges.** With nerve −50 and a coyote at 12 m expect a run, a look back 2.0 s later and then a shout if it follows. Remove the animal at 3.0 s of the photo timeline and expect no `photo-taken`. Fail the phone and expect a look. Force `light(0.5)` at 18 m and expect no photograph. Put the person behind a building window and expect no reaction, because perception treats it as wall today.
19. **Milestone 6, normal view: four nerves.** At W send people with nerve 30, 0, −20 and −60 in turn along stroll 869 beside the bin, past a wasp held 0.8 m from the head for 3 s. Expect still, a 0.25 m lean, two to four sweeps of 0.45 s, and a shriek at 0.15 s with a 4 m run lasting 4 ÷ 3.1 = 1.3 s. Every act must end 1.5 s after the wasp passes 2 m.
20. **Milestone 6, wide view: a table and a crowd.** At W seat three people with nerve 30, 0 and −60 round one wasp and stand five people within 10 m. Expect one still, one leaning in the seat and one getting up. The five look round for 1.5 s, and nobody flees, calls or fights.
21. **Milestone 6, edges.** Force a wasp phobia on nerve 60 and expect the shriek. Keep a wasp with an uneasy person for 13 s: lean, swat from 6 s and shriek at 12 s. Put a hot drink in the hand and expect no swat with it. Stand someone 0.5 m to the side and expect every sweep at least 0.10 m from them.
22. **Milestone 7, normal view: bread and a sign.** At L give a person with `feed` 40 bread, with three ducks within 15 m and four throws forced. Expect throws at 0, 2.5, 5.0 and 7.5 s and four pieces on water in `trace`, 1.5 to 3.5 m out. The framework, once built, must get one food record for each. Add a sign 10 m away facing the person and expect no feeding (40 < 50). With `feed` 55 expect feeding again. Send an honest person past within 5 m with the objection forced, and expect one more line and an end (55 < 60).
23. **Milestone 7, wide view: a raccoon.** At W at 17:03 put a stand-in raccoon, feeding, at (27.4, −25.9), 1.0 m in front of the station, and a tidy person with nerve 10 walking along stroll 869. Expect a stop at 5.5 m, claps at 0.4 and 0.8 s and a shout at 1.0 s. Set the raccoon to flee at 1.8 s, and expect the person to walk on at 2.5 s. A second person with nerve −20 passes at 6 m or more. Repeat at 22:30 with the light not forced and expect no shoo, because Q is 0.
24. **Milestone 7, edges.** Hold the raccoon in place and expect two tries and the end at 5.0 s. Force its display and expect a retreat at 1.2 m/s to 8 m and no second try that day. Use a skunk and expect no shoo. With no framework, as today, expect bread to vanish after 60 s without an error. Open the station's lid, shoo the raccoon away and expect the lid closed.
25. **Milestone 8, performance and equal detail.** At Q with 43 selected residents and 12 animals step 600 frames with the feature on and off. `cost()` must be 60 ms or less in total (600 × 0.10). Then run the greeting, crossing and goose checks with `detail('auto')` and `detail('full')` from 50 m and 100 m. Every act and time must agree within one slower decision step of 0.4 s, and a reviewer shown both unlabelled must pick the reduced one at most 7 times in 10.
26. **Milestone 8, normal view against footage.** Record one greeting, one crossing, one goose retreat, one photograph and one wasp swat from the player camera. Compare them with public footage of real people, counted frame by frame at a known rate. Record the source and counted times, and change any chosen time that is off by more than 30%. A person who does not know the item must name all five acts from the clips.
27. **Milestone 8, wide view: ordinary play across the map.** With nothing forced run 30 minutes at 17:00 at Waterloo Park, `walk.go(388.976, 421.801, 1.5708, 0.2)`, then at S, at the east side, `walk.go(1404, 415, 0, 0.17)`, and at a Kitchener point that loads. In the park the dog of stroll 74 passes. Wildlife acts need their species items. Expect at most one greeting for each pair, no more than 40 requests an hour for that dog (the 90 s limit), and no act without a visible cause.
28. **Milestone 8, edges: weather, saving, stop and failure.** Repeat check 9 with the light not forced, in rain, in snow and at 22:30. In rain and snow (15 m or less, under 16.1 m) expect answer 2. At 22:30 expect no reaction beyond 4 m. Save after a greeting, a learned nest and a scare, and reload. Put the lost stand-ins back with the same tags and IDs, and expect no second greeting, a detour and −30 for 30 days. Damage one saved row and expect only that row lost. Call `enable(false)` with one person petting, one in the road and one on an arc. Poses end in 0.1 s, the person in the road reaches the sidewalk and nobody jumps. Run `walk.things.stop()` and expect no `adjust` left, then `walk.things.restart()` and expect check 5 to pass. Force an error inside `setup` and expect the game to load with no hook. Force one in `update` and expect only this item and those requiring it to stop.

## Out of scope

- What any animal does, its model, sounds and numbers.
- The player petting, feeding or fending off animals.
- Injuries, bites, stings and rabies.
- Bylaw officers, fines and putting up signs.
- Leash rules, barking and dogs meeting dogs.
- Children under 13 (`children-minors`), cyclists and drivers.
- Any screen, meter, prompt or reward.
