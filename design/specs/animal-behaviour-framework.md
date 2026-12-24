# Animal senses and behaviour

## Summary

Every animal in the game runs on one framework that decides what it senses, what worries it and what it does next. An animal sees, hears and smells within limits set for its species, keeps a flight distance, feeds, rests, moves with its group, defends a nest or young, chases prey and follows an owner. It reacts to residents, dogs, cyclists and vehicles by the same rules as to the player. A squirrel freezes and then bolts up a tree, and a nesting goose hisses, spreads its wings and charges anyone who keeps coming or runs. Species items supply a settings record and a body. This item places no wild animals; it delivers the working service, starter settings for sixteen kinds of animal, the shipped dogs as things other animals notice, and a test control that can run any kind anywhere on the map.

## References

All pages were opened on 23 December 2026. "Counted" means that the frames were extracted and counted for this spec, starting at 0.

| Source and date | What it shows | What to take |
|---|---|---|
| [Eason, Nason and Alexander, Frontiers, 2019](https://www.frontiersin.org/articles/10.3389/fevo.2019.00066/full) | A runner approached 122 grey squirrels off the path at 3.1 m/s. Flight began at 9.2 ± 0.33 m (standard error), range 1.6 to 18.8 m. 60 chose the nearest tree, 45 the second and 17 the third. | Flight distance, spread and refuge choice. |
| [ScienceDaily on New York squirrels, 24 July 2014](https://www.sciencedaily.com/releases/2014/07/140722102247.htm) | 5% were alert when a person stayed on the footpath without looking. 90% moved away when the person left the path and looked at them. | Path and gaze factors. |
| [Urban and rural birds, Royal Society Open Science, 2024](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11461048/) | At 0.5 m/s, flight distance was 5.860 ± 2.684 m in the city and 10.357 ± 4.406 m in the country. Mean alert distance was 10.769 m and mean flight distance 8.386 m. | Bird distances, place factor and alert ratio. |
| [Canada geese and vehicles, PeerJ, 2019](https://peerj.com/articles/8164) | A truck at 15.6 m/s made geese leave at 56.2 m when direct and 38.6 m when passing. | Margins of 3.6 s and 2.5 s. |
| [Barnacle geese at the nest, Journal of Animal Ecology, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8048547) | Females stay on the nest longer later in the season. | Sitting birds hold tighter near hatching. |
| [Ballerini and others, arXiv, 2007](https://arxiv.org/abs/0709.1916) | Each flying bird interacts with six to seven neighbours. | Seven neighbours in a flock. |
| [Popular Science, 23 March 2023](https://www.popsci.com/diy/avoid-getting-attacked-by-a-goose/) and [CBC on campus geese, 10 April 2017](https://amp.cbc.ca/news/canada/kitchener-waterloo/goose-watch-university-of-waterloo-canadian-geese-1.4063509) | A goose hisses, honks, spreads its wings and charges, often as a bluff. Keep eye contact and back away slowly without running. | Display order, bluff and calming. |
| [CTV on the campus nest map, 6 April 2026](https://www.ctvnews.ca/kitchener/article/waddleloo-map-helps-university-students-avoid-geese-during-nesting-season/) | Students publish a map of real campus nests. | `canada-geese` takes nest places from it. |
| [City of Kitchener on coyotes](https://www.kitchener.ca/bylaws-and-enforcement/pets-and-animals/coyotes-and-wildlife/), undated | Never run, because it brings out the chase instinct. Stand still, wave your arms and back away. | The coyote rule. |
| [Gematsu, publisher's text on Red Dead Redemption 2, 24 September 2018](https://gematsu.com/2018/09/red-dead-redemption-2-details-wildlife-hunting-fishing-and-horses) | Animals catch scent on the wind, rodents run into tree hollows and bears bluff charge. | Port scent, refuges and the bluff. |

No footage of fleeing animals in Red Dead Redemption 2 could be opened, so no timing here comes from it.

Counted footage:

- [Squirrel, 15 May 2026](https://tenor.com/view/backing-off-squirrel-escape-running-run-for-life-run-away-gif-18140191336905651427), 33⅓ fps: Head up at frame 17 (0:00.63), still until 23 (0:00.83), crouched at 24 (0:00.87), springing at 26 (0:00.93). The freeze is 0.24 s and the crouch 0.06 s.
- [Chipmunk into a hole, 18 April 2020](https://tenor.com/view/hiding-squirrel-viralhog-bye-hide-gif-16930057), 16⅔ fps: Still at 9 (0:00.54), gone at 13 (0:00.78): 0.24 s.
- [Flock, 29 April 2020](https://tenor.com/view/birds-cat-go-away-birdies-go-away-scared-gif-17039867), 20 fps: All feeding at frame 33 (0:01.65), all in the air at 34 (0:01.70), almost all out of view at 36 (0:01.80).
- [Goose bites a reporter, 5 May 2020](https://tenor.com/view/choppa-go-goose-chase-fall-peck-gif-17105898), 10 fps: Wings up at frame 9 (0:00.9), beak at the leg at 21 (0:02.1): 1.2 s. It stands off with raised wings from 23 to 29.
- [Geese chase a child, 17 May 2018](https://tenor.com/view/birds-kid-nope-run-attack-gif-11840434), 20 fps: The child runs at frame 54 (0:02.70) and two geese reach her at 63 (0:03.15). The others stay put.
- [Dog and cat at a fence, 10 February 2017](https://tenor.com/view/dog-chases-cat-over-fence-gif-7752050), 20 fps: The cat is on top at frame 60 (0:03.00) and the dog drops down at 80 (0:04.00): it gives up after 1.0 s.
- [Cat stalks a bird, 13 December 2023](https://tenor.com/view/cat-bird-cat-sneak-fall-over-give-up-gif-762907054719905498), 16⅔ fps: The bird is gone by frame 66 to 72 (0:03.96 to 0:04.32) and the cat lies down by 90 (0:05.40), about 1.1 s later.
- [Dogs follow a person, 17 December 2020](https://tenor.com/view/me-and-my-dogs-totally-forget-corey-vidal-apprenticeeh-dogs-following-gif-19600909), 16⅔ fps: The person passes the counter at frame 8 (0:00.48) and the first dog at 44 (0:02.64): 2.16 s behind.
- [GTA V, Chop's threat display, 11 March 2023](https://tenor.com/view/gta-v-chop-angry-rottweiler-mad-gif-5347797377789520264), 20 fps: Planted at frame 4 (0:00.20), forefeet up at 6 to 8, planted again at 42 to 44 (0:02.10 to 0:02.20): about 2.0 s.

## Player experience

**A squirrel.** The player leaves the path and walks at a squirrel digging in the grass. At about nine metres its head comes up and it stops dead. At about seven metres it crouches, springs away to a tree that does not lie toward the player, climbs, and goes round to the far side of the trunk. If the player stays on the path looking elsewhere, most squirrels keep eating.

**A nesting goose.** It lowers its neck and hisses at about eight metres. If the player keeps coming it charges at about four metres with its wings spread. If the player stops and watches it, it slowly settles, and if the player backs off watching it, it returns to its nest. If the player runs, it charges. The neck, wings, hiss and movement teach this; there is no meter or prompt.

**A flock.** When a dog runs in, one bird goes and the rest follow in a fraction of a second. They land together and drift back later.

**Animals living.** A fox rushes a rabbit, loses it in cover, stands for a second and gives up. A dog trails its owner and stops when they stop. A deer downwind lifts its head long before it could have seen the player.

A good version shows a moment of decision between noticing and moving, gives each animal its own nerves, and uses real trees and water. In a bad version animals always run at the same distance, run into walls, slide without a gait, flee from strollers, or notice a player behind a brick wall. A goose that hits the player through a closed door is a defect.

## Behaviour and numbers

Distances are horizontal metres between body centres and times are game seconds. A value without a source is chosen, and its reason follows it or heads its table.

### Terms

A **presence** is anything an animal can react to: the player, a resident, a cyclist, a moving vehicle, a dog or another animal. A **threat** is a presence that the animal has sensed and that its record does not call harmless. **F** is the flight distance to one threat now, and **A** is the alert distance. **Wariness** is a fixed multiplier for one animal; more than 1 means timid.

### Senses

The framework calls `perception.probe(pose, sample)` for sight and hearing. The Pose `horizontal` and `vertical` are half-angles, so 150 means a 300 degree field. Sight keeps perception's limits: a body shows at up to 4 + 36q metres, q being light times weather and glass, and never beyond 40 m. Walls, floors and closed doors end sight and take 16, 24 and 8 m from hearing.

- **Two probes.** Perception's `max` limits every channel together, so sight (points only) and hearing (a sound only) are separate calls.
- **Night sight.** An optional Pose value `night`, 0 to 1, replaces the light for that observer when the real light is lower. At 0.5 a body shows at 4 + 36 × 0.5 = 22 m in full darkness, against 4 m for a person.
- **Hearing factor.** The sound's radius R is multiplied by the species' factor and clamped to 512 m. A walking step has R = 6 m, so a rabbit with factor 2.0 hears it at 12 m in the open and not at all behind a wall, because 12 − 16 is below zero.
- **Footsteps.** A moving presence makes the loudness that `ground-material-behaviour` reports, or without it perception's kinds: quiet step 2 m below 0.8 m/s, walking 6 m below 3 m/s, running 12 m above.
- **Touch.** A presence within 0.5 m of the body is always noticed, even asleep, unless something solid separates them.
- **Smell.** This item owns smell. Each source has a class: person, dog, predator, prey, food or carrion. It is smelled within S × f metres:

`k=clamp(w,0,1)`, `f=(0.4×(1−k)+k×max(0,c)²)×min(1,6/max(w,6))×rain`

Here w is the wind in m/s from `wind-field` at the source, c is the cosine between downwind and the line from source to animal, and `rain` is 0.5 in rain or snow and otherwise 1. The numbers are chosen so that still air gives a short round reach and a breeze a long tongue.

| Wind and position | f | Deer, S = 60 m |
|---|---:|---:|
| 0 m/s, any side | 0.40 | 24 |
| 0.5 m/s, downwind | 0.70 | 42 |
| 1 to 6 m/s, downwind | 1.00 | 60 |
| 4 m/s, 45° off downwind | 0.50 | 30 |
| 4 m/s, crosswind or upwind | 0.00 | 0 |
| 12 m/s, downwind | 0.50 | 30 |

Smell gives the class and a 45 degree upwind sector, never an identity or position. It fails when the straight line meets a closed door, glass, floor or wall. A smelled threat makes the animal alert and turns its head to the sector for 4 s. Smell alone never starts flight, but a prey species that smells a predator doubles its wariness for 30 s, up to 2.0.

### Flight distance

`F=clamp(base×speed×path×gaze×kind×place×wariness×memory,0.5,40)` metres, and `A=min(40,1.284×F)`.

- **base** is in the species table. The squirrel's 6.0 m is fitted to Eason: 6.0 × 1.53 = 9.18 m at 3.1 m/s against 9.2 m measured.
- **speed**: `clamp(0.6+0.3v,0.6,2.4)`, v being the threat's speed in m/s. It is 0.60 at 0, 0.75 at 0.5, 1.18 at 1.93, 1.53 at 3.1, 2.34 at 5.8 and 2.40 from 6. Chosen so that an ordinary walk is 1.
- **path**: 0.45 when a person on foot stands on a mapped path, pavement or indoor floor; otherwise 1. Fitted with gaze to the New York result.
- **gaze**: 0.45 when the animal is more than 20° from the centre of the threat's view; otherwise 1. The player's view is the camera yaw, and everyone else's is the head yaw. Pressing S turns the avatar's back but not the camera, so camera yaw is used.
- **kind**: Adult 1.0, child 1.2, leashed dog 1.5, loose dog 2.0, cat 1.5, coyote or fox 2.5, large plant-eater 0.5. A species can override any of them. Chosen by how often each chases small animals.
- **place**: `1+0.77×clamp((p−10)/40,0,1)`, p being the distance in metres to the nearest mapped path or road edge. 1.77 is 10.357 ÷ 5.860. The 10 to 50 m ramp is chosen from the size of campus lawns.
- **wariness**: `clamp(1+0.40z,0.3,2.0)`, z being a normal draw from the animal's seed. The spread is 3.64 ÷ 9.2 = 0.40 for squirrels.
- **memory** runs from 0.6 to 1.6; see Memory.

The smallest squirrel product is 6 × 0.6 × 0.45 × 0.45 × 0.3 × 0.6 = 0.13 m, so the 0.5 m floor applies. The largest deer product far exceeds 40 m, so the cap applies.

A script with 122 even wariness draws at 3.1 m/s printed a mean of 9.23 m, a standard deviation of 3.52 m and a range of 2.75 to 18.36 m; the study has 9.2, 3.64 (0.33 × √122) and 1.6 to 18.8. For a person passing at 1.33 m/s, 2 m away (chosen, because the page states no distance), 200 draws printed 11 squirrels (5.5%) reacting to one on the path looking away and 190 (95%) to one off the path looking at them. The study says 5% and 90%.

**Vehicles.** A moving car, bus, train or bicycle uses time instead: `F=clamp(margin×v,0.5,40)`, multiplied by wariness and memory before the clamp. The direct margin applies when its straight path passes within 3 m of the animal, and the passing margin within 10 m; beyond that it is ignored. A goose has 3.6 s direct and 2.5 s passing. At 15.6 m/s the direct case would be 56.2 m and is cut to 40 m by the limit of sight, a known shortfall.

### Freeze, load and bolt

Animals are checked ten times per second when any threat is within 1.5 × A, and otherwise twice per second.

- **Notice.** The first check with a sensed threat at distance A or less. A reaction time of 0.10 to 0.20 s follows, drawn from the seed.
- **Alert.** The head comes up, the feet stop and the body turns at most 45° so that one eye holds the threat. Others can see this state from now on.
- **Decision.** The first check at distance F or less, at least 0.24 s (the counted freeze) after the head came up. The refuge is chosen here and is final.
- **Load.** The body crouches for 0.06 s, as counted. Birds take 0.05 s.
- **Release.** Speed rises to the species' sprint at its acceleration times the ground's `response`.
- **Arrival.** The animal climbs, dives, enters the hole or lands, and hides.
- **Recovery.** It hides for 8 to 25 s, looks out for 2 s, and hides again if a threat is still within A. It feeds again 20 to 60 s after the last threat left A.

For a squirrel of wariness 1 and a player walking at 1.93 m/s off the path with the camera on it, A is 9.08 m, F is 7.07 m and the freeze lasts (9.08 − 7.07) ÷ 1.93 = 1.04 s. For a runner at 5.8 m/s it lasts 0.69 s, and for a threat that first appears inside F 0.24 s.

If the threat stops between A and F, the animal stays alert for 4 s, then feeds with its head-up share doubled until the threat moves. If the threat leaves A first, the alert ends after 1.5 s. The load is never cancelled. After the release the refuge changes only when the route is blocked or a second threat is nearer to it than the animal. All of this is chosen so that the animal looks undecided before the decision and committed after.

**Birds on foot** have a middle step. Between 0.5F and F, a threat at 2.2 m/s or less makes the bird walk away. It takes off at 0.5F, or at F from a faster threat. A duck or goose within 15 m of water goes into the water instead.

### Refuge

The candidates are the three nearest refuges of a kind the species uses within 25 m. For each, `cost=d+10×max(0,cos θ)`, d being its distance and θ the angle between the directions to it and to the threat. The 10 m penalty is chosen so that a squirrel passes by a tree that lies toward the person. A candidate is rejected if the threat, at its own speed or 1.93 m/s if slower, would arrive first, if a predator holds it, or if navigation finds no route. The lowest cost wins, and a tie goes to the lower id.

- **Trunk** (`trees` in `public/assets/campus.json`, height 5 m or more). Climb 3 to 5 m at 2.5 m/s and keep the trunk between the body and the threat, moving round it at 1.0 m/s.
- **Burrow or hollow** (records from species items). Enter in 0.24 s, the counted chipmunk time, and disappear inside the opening.
- **Water** (`water` areas and `phys.wet`). Go 8 m from the bank.
- **Air** (open sky above). Climb out at 35°, fly at 12 m/s (both chosen) and land 20 to 60 m away on a permitted surface, outside A for every threat.
- **Cover** (`wood` areas, hedges, the underside of parked cars for cats and rats). Go 4 m in, or stop under the car's centre.
- **Open flight** (no candidate left). Run directly away for 2F, taking the first clear direction of 0, ±0.61 and ±1.27 rad, as the game's walkers do.

Rabbits jink while they run: the heading swings ±35° every 0.6 s. An animal whose five directions are all blocked within 1.5 m, with a threat within 2 m, is **cornered**. A species with a strike uses the stand-ground rules with its provocation set to 100. A species without one dashes past the threat through the wider gap. It keeps 0.35 m from the person's surface, and with no such gap it stays pressed to the wall, so the bodies never overlap.

### Memory

Memory is kept per animal and per class of presence. It starts at 1.0. Each time a threat enters A and leaves without coming inside 0.5F, memory drops by 10%, no lower than 0.6, which the fifth visit reaches (0.9⁵ = 0.59). It recovers half the way to 1.0 every 10 game minutes. Each chase, hit or cornering multiplies it by 1.25, no higher than 1.6, and that recovers linearly over 24 game hours. Being fed by a person counts as two harmless visits. All are chosen so that patience pays within minutes and chasing is remembered for a day.

### Standing its ground

An animal with a nest, with young within 5 m, or cornered keeps a **provocation**, P, from 0 to 100, for each threat. The warning radius W is 10 m for a goose. While the distance d is at most W, P changes each second by the sum of those that apply:

- Nearness: +20 × (1 − d/W).
- Threat closing faster than 0.3 m/s: +25.
- Threat leaving faster than 2.2 m/s: +40.
- Threat leaving at 0.2 to 2.2 m/s with the animal within 45° of its view: −30.
- Threat slower than 0.2 m/s with the animal within 45° of its view: −10.

Beyond W, P falls by 25 per second. A rising P cannot pass the ceiling `100−70×(d−4)/6` between 4 and 10 m, so a slow walker is not charged from far off. Inside 4 m the ceiling is 100. While the display runs, two events add to P at once and ignore the ceiling, at most one of them every 5 s: the threat starts to leave faster than 2.2 m/s (+70), or starts to walk away with the animal more than 110° from its view (+30). The numbers are chosen so that the published advice works and running is the worst choice.

- **P reaches 30: display.** The goose stands, drops its neck, faces the threat and hisses. The wings half open at 60. A mammal instead plants its feet, lunges on the spot and plants them again every 2.0 s, as counted.
- **P reaches 100, d falls below 3 m, or the animal is hit: charge.** With wings full and a honk, the goose runs at 4.5 m/s, accelerating at 6 m/s². A seeded 60% of charges are bluffs that stop 1.5 m short, chosen from the source's word "often"; a charge after a hit never is.
- **Strike.** Within 0.9 m the goose winds up for 0.30 s, the beak or wing is live from 0.30 to 0.45 s, and it recovers by 0.90 s. One more strike can follow, and then it stands off for 2 s with wings raised, as counted.
- **End.** The charge ends after 6 s, at 15 m from the nest or young, or when the threat has left W. P becomes 40 and no new charge starts for 3 s. After 3 s at P = 0 the goose folds its wings and walks back to the nest.

A script at 60 steps per second, with the player starting 12 m away, printed these results. Walking in at 1.93 m/s starts the display at 2.150 s and 7.85 m and the charge at 4.250 s and 3.80 m. Running in at 5.8 m/s starts the charge at 1.567 s and 2.91 m. At 0.5 m/s it starts at 4.00 m. A player who stops at 5.98 m facing the goose has P = 58.2, falling 2 per second, because 20 × 0.4 − 10 = −2. Backing away at once brings P to 0 at 10.46 m, walking away with the back turned gives 90.1 and no charge, and running away gives 100 and a charge.

A standing person is hit about 1.32 s after the charge starts: 0.75 s of acceleration covers 1.69 m, the next 1.20 m takes 0.27 s, and the wind-up takes 0.30 s. The counted bite took 1.2 s.

**Both bodies at contact.** The strike is a swept sphere of 0.10 m radius. It applies the species' damage once through `damage-model`, 5 points for a goose, and the person is not moved. The goose stops with 0.35 m between surfaces. If the sweep first meets a wall, closed door, glass, vehicle or gate, nobody is hurt and the goose recovers by 0.90 s. A person more than 0.8 m higher or lower is out of reach. A person who leaves during the wind-up is missed, and the recovery is the same.

**Sitting birds.** On eggs, the 3 m limit that starts a charge becomes 3.0 × (1 − 0.5p) m, p running from 0 at laying to 1 at hatching. That is 3.0 m at first and 1.5 m at the end; the direction is sourced and the metres are chosen. If the second parent is present, it stands within 6 m and does the charging.

**Young** run to within 0.5 m of the parent on the side away from the threat; in a line they keep 0.35 m apart. At most two adults charge one threat, as counted, and the rest display or walk off.

**Coyotes, foxes and raccoons** use these rules only at a den or when cornered. In the open a coyote follows a person who leaves faster than 2.2 m/s, at 15 m, for up to 10 s, and never attacks. A person who faces it for 2 s or shouts makes it flee with memory × 1.25.

### Feeding, water and rest

Each animal has hidden hunger and tiredness from 0 to 1. Hunger rises by 0.10 per game hour, or 0.25 below 1 kg. Tiredness rises by 0.06 per active hour and falls by 0.125 per resting hour, chosen to give about eight hours of rest. The act with the highest score wins, and the running act gets +0.10 so that it does not flicker:

- Feed: hunger × activity where the species' food lies within 40 m, otherwise 0.
- Rest: tiredness × (1.2 − activity).
- Groom, drink or stand: 0.15.
- Drift: 0.20 when farther than four times the group spacing from the group centre, otherwise 0.

**Activity** follows the sun's altitude from `game-clock`. Day animals have 1.0 above 0° and 0.1 below −6°, with a straight line between; night animals have the reverse. Twilight animals have 1.0 from −6° to +10°, falling over 5° to 0.4 by day and 0.5 by night. Rain or snow halves it, except for ducks, geese and frogs.

**A feeding bout** is head down for 4 to 10 s, head up for 1 to 2 s, then a step of 0.3 to 1.5 m. In a group of n the head-down time is multiplied by `1+0.1×min(n−1,6)`. The mean head-up share is 1.5 ÷ 8.5 = 18% alone and 1.5 ÷ 12.7 = 12% in a group of seven or more. In a group of four or more, if no head is up for 1.0 s, the member nearest the edge looks up. A bout lowers hunger by 0.02. Grazers eat only where `ground-material-behaviour` reports grass or turf under at most 0.10 m of snow.

**Food records** from other items hold a position, a class and a number of bites. The nearest hungry animal claims one for 10 s. An animal of at least twice its mass can take the claim, and the smaller one steps back 1.5 m. The owner removes an empty record.

**Rest** is at the nest, burrow, roost, water or home. After 60 s without an alert the animal sleeps with `sleep: true` in its Pose, so it sees nothing and perception adds 32 m to its hearing cost. Touch, a heard sound or its fleeing group wakes it, and it can act 0.6 s later.

### Groups and flocks

A group has a home place, a spacing and up to 60 members; larger flocks are several groups with one home. A moving member steers by its seven nearest neighbours: away from any closer than the spacing (weight 1.5), toward their mean heading (1.0) and mean position (0.8), and toward the group's goal (1.0). The weights are chosen so that spacing wins at close range.

When a member bolts, each of its seven nearest neighbours within 15 m bolts after a delay drawn from 0 to 0.025 s, and passes the alarm on in turn. In a flock of 20 the alarm needs at most three links, so everyone has started within 0.075 s plus the 0.05 s load; the counted flock left the ground within one 0.05 s sample. The flock takes one landing place, 20 to 60 m away, chosen by the first bird. It returns after 60 to 180 s if no threat is within A of the old place.

### Hunting

A hunter with hunger above 0.5 seeks the prey classes in its record, which never include people. It picks one animal it sees, or walks upwind along a scent until it sees one.

1. **Stalk.** It moves at 0.6 m/s toward the prey with its body low and freezes whenever the prey's head is up and facing within 60° of it. The prey senses it normally.
2. **Rush.** At the rush distance, or when the prey bolts, it sprints. It aims at the prey's position 0.3 s ahead.
3. **Catch.** At 0.4 m between surfaces it pounces for 0.20 s. The contact applies 40 damage points through `damage-model`, the full health of a small animal, and both bodies stop. A miss costs a 0.6 s recovery and the rush continues.
4. **Give up.** It gives up 1.0 s after the prey is out of reach (up a trunk, in a hole, over water or behind a barrier), 1.1 s after it loses sight of the prey during a stalk, after 12 s of rushing, or when a person or larger dog comes within its own F. The first two are counted. It then stands, and will not hunt for 5 game minutes.

The body of a caught animal belongs to `injured-and-dead-animals`. Until that item exists the pounce always misses in normal play, and only the test control can force a catch.

### Following an owner

The owner is the player or a resident. The framework drops a crumb every 0.25 m of the owner's travel and keeps the last 200, or 50 m. The follower walks the crumbs.

- The wanted gap is `clamp(1.0+1.0×v,1.0,4.0)` metres, v being the owner's speed: 1.0 m standing, 2.93 m at 1.93 m/s and 4.0 m at a run. At an indoor 1.0 m/s it is 2.0 m, or 2.0 s behind, close to the counted 2.16 s.
- The follower's speed is `clamp(v+0.8×(gap−wanted gap),0,sprint)`. It never walks backward to restore a gap.
- When the owner has been still for 3 s it sits, and after 60 s it lies down. A second follower trails the first.
- It is **lost** when the gap has been more than 25 m for 3 s, or when it has not sensed its owner for 10 s. It goes to the last crumb, looks round for 30 s, then goes home, or waits there if it has none.
- Doors, gates, elevators and buses belong to their own items. The follower waits 1.0 m from a closed door, and the lost rule applies.

**Commands** are `follow`, `stay`, `come` and `free`, heard through perception as a conversation at 12 m or a shout at 32 m. The animal answers after 0.3 to 0.6 s. `stay` holds until another command, a threat inside 0.5F or 10 game minutes. `come` runs to 1.0 m from the caller. A command during a load, strike or pounce is held until that act ends, and a second one replaces it. Only the owner's commands count.

### What decides between acts

The first line that applies wins, and a lower one never interrupts a higher one.

1. Dead, down, carried, or in a vehicle.
2. Claimed by another item through `claim()`. A hit ends the claim.
3. Standing its ground. A blast with R of 256 m or more makes the animal flee instead.
4. Flight.
5. Alert.
6. Following or a command.
7. Hunting.
8. Feeding, resting, grooming and drifting.

With several threats, each has a pressure of F ÷ d. The highest decides, and the current one is kept unless another is 1.2 times higher. P is kept for each threat and never added up. Flight steers away from the sum of the threat directions, weighted by pressure.

A sudden heard sound with R of 32 m or more makes an animal flee from its sector for half the normal distance. A quieter one makes it alert.

### Starter species settings

Every row is a chosen starting point, except where a source is named, and a species item replaces its own row. Sight is a half-angle; the vertical one is 80° for all. Speeds are in m/s and accelerations in m/s².

| Kind | Sight ° | Night/hearing/smell S | Base F | Walk/sprint/accel. | Refuge | Active | Stands ground |
|---|---:|---|---:|---|---|---|---|
| Grey squirrel | 150 | 0.0/1.5/5 | 6.0 | 1.0/6/20 | trunk | day | never |
| Chipmunk | 150 | 0.0/1.5/5 | 4.0 | 0.8/5/20 | burrow | day | never |
| Rabbit | 170 | 0.4/2.0/15 | 7.0 | 0.8/9/14 | cover, burrow | twilight | never |
| Groundhog | 140 | 0.0/1.2/10 | 12 | 0.6/4/8 | burrow | day | cornered |
| Canada goose | 140 | 0.2/1.0/0 | 4.0 | 0.9/4.5/6 | water, air | day | nest, young; W 10 |
| Duck | 160 | 0.2/1.0/0 | 4.0 | 0.6/2.5/5 | water, air | day | young; W 4 |
| Songbird | 160 | 0.0/1.2/0 | 7.8 | 0.5/1/5 | air, trunk | day | never |
| Pigeon or gull | 160 | 0.0/1.0/0 | 3.0 | 0.7/2/5 | air | day | never |
| Raccoon or skunk | 100 | 0.6/1.5/25 | 6.0 | 0.9/5/7 | trunk, cover | night | cornered, young; W 5 |
| Coyote | 120 | 0.6/2.0/80 | 25 | 1.6/14/8 | cover | twilight | den; W 15 |
| Red fox | 120 | 0.6/2.0/60 | 20 | 1.4/11/9 | cover, burrow | twilight | den; W 8 |
| White-tailed deer | 155 | 0.6/2.0/60 | 30 | 1.3/13/7 | cover | twilight | never |
| Cat | 100 | 0.6/2.0/15 | 5.0 | 1.1/10/12 | cover, trunk | twilight | cornered; W 2 |
| Dog | 120 | 0.4/1.8/40 | 0.8 | 1.5/9/8 | home | day | owner's item |
| Rat or mouse | 150 | 0.4/1.8/10 | 3.0 | 0.6/3/15 | cover, burrow | night | cornered; W 0.5 |
| Hen or duckling | 150 | 0.0/1.0/0 | 2.0 | 0.5/3/6 | cover, home | day | never |

The songbird's 7.8 m is sourced: at the study's 0.5 m/s the speed factor is 0.75, and 7.8 × 0.75 = 5.85 m against 5.860 m measured. A record also holds mass, harmless, prey and food classes, group spacing (1.2 m for geese, 0.4 m for pigeons), rush distance (8 m for a cat, 15 m for a fox), vehicle margins (1.2 and 0.6 s except for the goose, chosen for small animals that dash late) and strike damage. Default strike damage by mass is 0 below 1 kg, 5 from 1 to under 10 kg, and 20 from 10 kg, which matches the shipped dog bite.

## States and edge cases

The states `calm`, `alert`, `load`, `flee`, `hide`, `display`, `charge`, `strike`, `standoff`, `feed`, `rest`, `sleep`, `groom`, `stalk`, `rush`, `pounce`, `follow`, `stay`, `come` and `lost` begin and end as given above. The others are:

- `loading` lasts from `spawn` until the body is ready, or fails after 10 s. A failure frees the record, sends `failed` once and leaves nothing on screen.
- `claimed` lasts from `claim()` until its release, the claimer's shutdown or a hit.
- `remote` lasts while the animal is out of the live range.
- `down` and `dead` come from `damage-model` and end only with a new record from the species item.

**Blocked.** A moving animal that covers less than 0.1 m in 0.5 s picks the next refuge or clear direction. After three failures in 5 s it counts as cornered. It is never moved through a solid thing.

**Floors and glass.** A threat on another floor can be heard but never raises P or starts flight. Glass passes sight, so a pigeon outside a window can go alert for a person inside, but it flees only from one moving faster than 2.2 m/s, chosen because window birds are used to people.

**The player's situation.** In a vehicle the player is that vehicle's presence. Seated or asleep, they have speed 0. Animals keep 12 m away from a scripted scene and do not hunt during it.

**Slow frames.** A long frame is split into at most four steps of 1/30 s of game time, and the rest is dropped.

**Weather and season.** Fog, rain and snow shorten sight through perception. Snow deeper than 0.10 m multiplies the sprint speed of animals below 10 kg by 0.6. Species items decide migration, hibernation and nesting.

**Reload.** `save-state` keeps, under the key `animals.1`, owned animals (id, species, owner, position, last command, hunger, tiredness, memory) and nests. Wild animals, flight, provocation and hunts are not saved. An owned animal returns within 3 m of its owner on ground checked by `phys.blocked`, or at home if it was there. A record of an unknown species is kept unchanged and reported once.

**Stopping and restarting.** Stopping releases every claim, body, listener and reader and leaves the shipped dogs running. Each start has a number; a body, route or save that arrives for an earlier number is disposed of and changes nothing. If one species throws, it stops with a reported error and the others run on. Without a route after 0.5 s, the animal uses the five steering directions.

**Far animals.** An animal is live within 90 m of the camera, or within 250 m when it is on screen and at least 2 pixels high. Others are `remote`: they are advanced once every 10 s within their group's home area, run no probes, and cannot flee, strike or hunt. An animal changes between the two only while off screen or under 2 pixels high. Above 120 live animals, the farthest off-screen ones become remote first.

## Interfaces

### Provided

The service is `animal-behaviour-framework`. Code goes in `src/things/animal-behaviour-framework/`, with the rules in pure functions that can be tested without a browser.

- `registerSpecies(record)`: checks every field, throws on an error, replaces the starter row with the same id, and returns a release function.
- `spawn({id, species, pose, group?, owner?, home?, seed, body})`: Adds an animal. Returns a handle with `ready`, `read()` and `release()`.
- `adopt(id, species, readPose)`: Adds a body that other code moves. It is sensed and never steered.
- `presence(provider)`, `food(provider)`, `refuge(provider)`: Add sources. A provider is `{id, near(x, z, r)}` and returns frozen records.
- `nest(record)`: `{id, species, x, y, z, eggs, laidAt, hatchAt, parents}`.
- `group(record)`: Home, spacing, kind and members.
- `command(id, verb, callerId)`, `feed(id, item)`, `startle(id, x, z, R)`: Outside inputs. Each returns `accepted`, `held` or `refused`.
- `claim(id, owner)`: Another item takes the body. Returns a release function.
- `read(id)`, `near(x, z, r)`, `decide(input)`: Frozen views and the pure decision.
- `subscribe(listener)`: Events `alert`, `flee`, `hide`, `display`, `charge`, `strike`, `hit`, `calm`, `feed`, `sleep`, `caught`, `lost`, `found`, `failed`, each with id, species, position, cause and game time.

For each hiss, honk, charge, flush and strike the framework also calls perception's `emit`, so that residents notice in the normal way.

### Used, and small additions needed

- `perception`: `probe`, `emit`. **Two additions, made in Milestone 1 of this item:** `onEvent(listener)`, called with a frozen copy at the end of `publish`, and the optional `Pose.night`. `track` and `listen` are not used, because `write()` in `accounts.ts` needs a resident record for the observer. Without it: no animals start.
- `navigation`: `plan`, `next`, `cancel`, `project` with one profile per body size. This item supplies the permissions: which surfaces, slopes, water and doors each species may use. Without it: five-direction steering.
- `animal-rigs-and-locomotion`: it has no spec yet. The hooks needed are `bind(id, rig, mass)`, `move(velocity, yaw)`, `look(point)`, `play(action)` with contact and end events, `climb(tree)` and `fly(path)`. Without it: a plain box-and-sphere stand-in of the right size, shown only with `?qa`.
- `damage-model`: `registerBody`, `applyBatch`, `subscribe`, keys `animal:…`. Without it: strikes and pounces run and hurt nobody.
- `ground-material-behaviour`: `at()` for kind, response, snow depth and loudness. Without it: `response` is 1, snow is ignored and grass comes from `campus.json`.
- `wind-field`: wind at a point. Without it: w is 0.
- `game-clock`, `save-state`, `world-streaming`: sun altitude, saving, loaded areas.

Perception changes in no other way. Its tests in `tools/things/perception/` (`perception.test.mjs`, `accounts.test.mjs`, `coverage.test.mjs` and `check.mjs`) must give the same results before and after.

### Who decides

- `fight-or-flight-response` decides what a threatened **person** does, in the contact frame of a strike that does damage. This item decides what the **animal** does. A display or a charge without contact is not one of its threat kinds, so `residents-reactions-to-animals` decides the person's reaction from this item's events.
- The shipped protective dog in `src/encounters.ts` and `src/connections.ts` keeps its bite, 0.88 m reach and 1.35 s interval until `dog-behaviour` claims it. This item only adopts its pose.
- `ground-material-behaviour` decides what the ground is, its grip and its footstep loudness. This item decides where an animal grazes and how much speed it loses in snow.
- `perception` decides whether something can be seen or heard, and this item whether the animal cares.
- `damage-model` decides health, injury and death.
- `wildlife-population-and-habitat` decides which animals are where.

### Hooks for the items that depend on this one

A wishlist query printed 31:

- `canada-geese`, `ducks-and-waterfowl`, `songbirds`, `urban-birds`, `herons-and-raptors`: Species record, `nest`, `group`, water and air refuges.
- `squirrels-and-chipmunks`, `rabbits`, `groundhogs`, `mice-rats-and-voles`, `wetland-mammals`: Species record, `refuge` for burrows and lodges.
- `raccoons-and-skunks`, `coyotes-and-foxes`, `white-tailed-deer-and-edge-wildlife`: Species record, prey classes, scent, den as `nest`; a skunk's spray uses `claim`.
- `cats`, `dog-behaviour`, `horses`, `small-pets-and-aquariums`: `command`, `adopt`, home, `claim` for riding and leashes.
- `turtles-frogs-and-snakes`, `insects-and-small-creatures`, `fish`: Species record; fish move only inside water areas, and insects can use `near` alone.
- `eby-farmstead-animals`, `backyard-hens-and-farm-animals`: `home` with a fence as the walking limit.
- `wildlife-population-and-habitat`, `quest-wildlife-in-house`, `job-goose-control`: `spawn`, `near`, `nest`, `startle` and events.
- `residents-reactions-to-animals`, `animal-vocal-sounds`, `seasonal-wildlife-sounds`: `subscribe` and `near`.
- `fend-off-animals`: `charge` and `strike` events with the live window, `startle`, and P in `read`. It owns every player move against an animal.
- `pet-and-feed-animals`, `injured-and-dead-animals`: `feed`, `claim`, memory; `caught` and `hit`.

### Existing code

Nothing is moved or deleted. Keep `src/dog-walk.ts`, `src/pet-walk.ts`, `src/care.ts`, `src/park-dogs.ts`, `src/park-canine.ts` and the dog show in `src/crowd.ts` as they are, and the save key `oak.care.1`. Milestone 5 adopts their dogs by reading `DogWalks.visible`, the pets, and the park dogs' meshes, which `src/park-canine.ts` names `Golden retriever` and `Border collie`. A dog whose mesh or parent is hidden is not a presence. `parkDogs` in `src/things/damage-model/animals.ts` belongs to `damage-model` and is not wrapped. Until `dog-behaviour` is built, these dogs do not react to other animals; other animals react to them.

## Coverage

The service runs at every walkable place on the map and indoors. In normal play the shipped dogs are its only animals until species items arrive: at most two walked dogs in view, or one on a phone, the owner's pets, and the two dogs in the Waterloo Park leash-free area.

Refuges and food come from `public/assets/campus.json`, where a count printed 16,206 trees, 288 grass areas of 1,677,489 m², 51 woods of 546,861 m² and 54 water areas of 207,182 m². Places outside that file supply the same records through `refuge()`; without them, animals use open flight.

No two animals of a group share a seed.

## Art direction

This item draws nothing in normal play. Bodies belong to `animal-rigs-and-locomotion` and the species items, so its own budget is 0 triangles, 0 draw calls and 0 MB of textures.

The test stand-in is boxes and spheres in one flat mid-grey from the material library, with a dark wedge for the facing direction and two flaps for wings. It uses at most 200 triangles and no texture, with one instanced draw call per kind, so 120 animals use at most 24,000 triangles and 16 calls. It has the size of its kind, for example 0.25 m long for a squirrel and 0.9 m tall for a goose, and loads only with `?qa`. Render it beside the shipped `/assets/dog.glb`, the approved size reference.

Head down, head up, crouched, neck low, wings half open, wings full, sitting and lying must differ in silhouette from 15 m. Far animals think less often but are drawn from the same path every frame, so the picture never changes.

**Time budget.** At most 16 probes run in one frame. With 120 live animals, 24 near a threat take two probes ten times a second and 96 take one probe twice a second: (480 + 192) ÷ 60 = 11.2 per frame. At perception's budget of 0.1 ms each that is 1.12 ms on average and 1.6 ms at the limit. The whole framework may use 1.5 ms per frame on average and 2.5 ms at the 99th percentile. Further checks wait for the next frame, nearest threats first.

## Milestones

```json
[
  {"title": "Senses, scent and the pure decision", "goal": "Species records, sight, hearing, scent, flight distance and act order run as pure functions and on stand-ins, with the walk.animals test control and the two perception additions."},
  {"title": "Freeze, bolt and refuge", "goal": "Animals notice, freeze and bolt to the best refuge, hide and return, with wariness, memory, vehicles and the cornered case."},
  {"title": "Standing its ground", "goal": "Animals with a nest or young display, bluff, charge, strike and calm down, with contact, walls, doors and glass handled."},
  {"title": "Feeding, rest and flocks", "goal": "Animals feed, rest and drift by need and time of day, share lookout duty, pass the alarm and land together."},
  {"title": "Hunting, following and the shipped dogs", "goal": "Predators stalk, rush and give up, owned animals follow and obey commands, and other animals react to the dogs already in the game."},
  {"title": "Whole-map coverage, saving and performance", "goal": "Every starter kind runs at named places across the map, far animals become remote unseen, owned animals and nests survive a reload, and 120 live animals stay inside the time budget."}
]
```

## Acceptance checks

**Common setup.** Serve and open the game as `tools/things/perception/check.mjs` does, with `?qa`, in a 1152 × 720 window at pixel ratio 1, with the capture harness set to `2026-10-13T13:00:00-04:00`, `Clear` and seed 73. Unless a check says otherwise it uses these, `walk.animals.only(['player'])`, and animals of wariness 1, memory 1 and reaction time 0.15 s. Positions are metres east (x) and south (z), and yaw 0 faces north. The player camera is the normal one after `walk.go(x, z, yaw, pitch)`. The wide camera stays apart from the player and is given as a position, with height above the ground, and a point it looks at. After a move wait for `__take.drain()` and for the `ready` of every animal, then step at 1/60 s. The player moves by real key presses: W walks at 1.93 m/s, Shift and W runs at 5.8 m/s, and S walks at 1.93 m/s with the camera still facing forward. Checks compare distances, because starting from rest costs about 0.3 m.

**Places.** G is Graduate House Green, `walk.go(70, 41, 0, 0.12)`, wide camera (48, 9 up, 42) to (70, 0.5 up, 26). M is Matthews Hall Green at 10:00 on 20 April 2027, `walk.go(-251.3, -309.6, 0, 0.12)`, wide camera (−236, 9 up, −306) to (−251, 0.5 up, −321). V is the Village Green at 08:30, `walk.go(-525.6, -84, 0, 0.12)`, wide camera (−503, 9 up, −124) to (−526, 0.5 up, −99).

**Test control.** `walk.animals` exists only with `?qa`. Milestone 1 delivers it, except the calls marked with a later milestone.

- `reset(seed)`, `spawn(kind, x, z, yaw, options)`: clears the test, and adds a stand-in with any forced state.
- `threat(id, class, points, options)`, `only(ids)`: a scripted presence on `[time, x, z]` points, looking at or away, on or off a path; and ignoring all others.
- `wind(speed, dx, dz)`, `sun(altitude)`, `light(q)`, `panel(kind, …)`, `draw(name, value)`: force wind, sun, light, a test wall, door or pane, and any random draw.
- `probe(id, presence)`, `trace(id)`, `cost()`: the senses' result; each decision with time, distance, F, A, P and cause; and real milliseconds used.
- `view(position, target)`, `detail('auto' or 'full')`: the wide camera, and full-rate thinking.
- `body(id, 'late' or 'fail')`, `enable(on)`: hold or fail a body, and stop or start the feature.
- `nest` (Milestone 3), `food` (4), `owner` (5), `reload` (6): force those records.

1. **Milestone 1, player camera: seeing by day and night.** At G put a rabbit at (70, 28) facing south, 13.0 m from the player. Expected: the player is seen at 13:00. At 22:30 with light forced to 0, the player is seen with `night` 0.4 (4 + 36 × 0.4 = 18.4 m), not seen with 0 (4 m) and seen with 1 (40 m).

2. **Milestone 1, wide view: scent.** At M put a deer with sight off at (−251.3, −321.6), wind 4 m/s, and move a scripted person to 20, 29, 31, 59 and 61 m. Expected: directly upwind of the deer all but 61 m are smelled (60 × 1 = 60 m); at 45° only 20 and 29 m (60 × 0.5 = 30 m); downwind none. In still air only 20 m is smelled (60 × 0.4 = 24 m), and in rain directly upwind only 20 and 29 m. The deer turns its head to the right sector and never flees.

3. **Milestone 1, edge case: solid things and residents' memory.** At M at 13:00 put a goose at (−251.3, −321.6) and a person first at (−245.0, −306.4) and then at (−243.1, −301.7), behind the solid object that stands 17.5 m from the goose. Expected: seen, then not seen. Then, with wind at 4 m/s toward a rabbit, put a wall, a closed door and a pane in turn between it and a person walking 7 m away. Expected: the person is not heard behind the wall (12 − 16 < 0) or the door (12 − 8 = 4 m), is heard and seen behind the pane (12 − 4 = 8 m), and is smelled only with nothing between. Emit a gunshot: the animal hears it, nothing throws, and every resident's perception account equals that of a run without the animal.

4. **Milestone 1, the numbers.** Run `tests/animal-rules.test.mjs`. Expected: speed factors of 0.60, 0.75, 1.18, 1.53, 2.34 and 2.40 at 0, 0.5, 1.93, 3.1, 5.8 and 10 m/s; F of 0.5 m and 40 m at the smallest and largest inputs; the mean of 9.23 ± 0.01 m and the counts of 11 and 190 given above; every row of the scent table to 0.1 m; and the higher act chosen for every pair of acts.

5. **Milestone 2, player camera: freeze and bolt.** At G put a feeding squirrel at (70, 28). Hold W for 4 s. It is 10.08 m from a path edge, so place is 1.002, F = 6 × 1.179 × 1.002 = 7.09 m and A = 9.10 m. Expected in `trace`: notice between 8.90 and 9.10 m and decision between 6.89 and 7.09 m, because one check of 0.1 s covers 0.19 m. It is still in between, crouches for 0.06 s, and takes the tree at (70.29, 19.71) at cost 8.29. The trunk then hides at least half its body from the player camera. In a second run release W at 8 m: it does not bolt, and feeds again after 4 s.

6. **Milestone 2, wide view: refuge choice and nerves.** At G put a squirrel at (70, 28) and run a scripted adult at 3.1 m/s from (74, 8) toward it, watching it. Expected: the tree at (70.29, 19.71) costs 8.29 + 10 × 0.99 = 18.2, the one at (60, 18) costs 14.14 + 10 × 0.56 = 19.7 and the one at (81.1, 39.37) costs 15.88, so it takes the third. Then walk an adult past 200 evenly drawn squirrels, one at a time, 2 m to the side at 1.33 m/s. Expected: 11 ± 2 bolt when it is on the path looking away, and 190 ± 3 when it is off the path looking at them.

7. **Milestone 2, edge case: cornered, blocked and vehicles.** At G: (a) A scripted person walks into a box of three panels 2 m wide that holds a groundhog. It reports `cornered` at 2 m, passes through no panel, and overlaps no body by more than 0.01 m. (b) Mark the chosen tree as taken during a run: the next refuge is chosen within 0.2 s without a stop. (c) Drive a scripted car at 10 m/s past a goose. With its line 2 m away F is 3.6 × 10 = 36 m, 8 m away it is 25 m, and 12 m away nothing happens. (d) A person appears 3 m from a squirrel: the freeze is 0.24 to 0.35 s.

8. **Milestone 3, player camera: walking up to a nest.** At M put a nest and goose at (−251.3, −321.6), 12.0 m north, with the bluff forced off. Hold W until the charge, then release. Expected: display at 7.85 ± 0.3 m, charge at 3.80 ± 0.3 m, and one contact of 5 damage points 1.32 ± 0.2 s later. The gap between surfaces stays at 0.33 m or more and the player is not pushed. The goose then stands off for 2 s. Neck low, wings half open and wings full show as three outlines.

9. **Milestone 3, wide view: four answers.** As check 8, but release W at 6.0 m and at once: (a) stand for 10 s: no charge, and P falls by 2.0 ± 0.3 per second. (b) Hold S: P is 0 at 10.5 ± 0.5 m, and the goose is back on the nest within 8 s. (c) Turn the camera 180° and run: the goose charges within 0.2 s, never reaches the player, and stops within 15.5 m of the nest. (d) Turn the camera 180° and walk: P peaks at 90 ± 5 and there is no charge.

10. **Milestone 3, edge case: solid things and misses.** At M: (a) Force a charge at a scripted person behind a wall, a closed door and a pane in turn: no damage, and no part of the goose passes. (b) Move the person 2 m back 0.10 s into the wind-up: a miss, with the same 0.90 s recovery. (c) Force the bluff: it stops 1.5 ± 0.2 m short. (d) With P held at 0 and incubation at 0 and then 1, the charge starts at 3.0 and 1.5 m. (e) Stop the feature during a wind-up: no hit, no error and no body left.

11. **Milestone 4, player camera: geese on a lawn.** At V put twelve geese with hunger 0.8 round (−525.6, −99). Wait 120 s, then hold W. Expected: a mean head-up share of 8% to 18% (1.5 ÷ 12.7 = 12% plus lookouts), never more than 1.2 s with no head up, and no two geese closer than 0.9 m. The nearest goose, 28.3 m from a path, has F = 4 × 1.179 × 1.352 = 6.38 m: it walks away from there and flies at 3.19 m or less.

12. **Milestone 4, wide view: the flock goes up.** At V put 20 geese in the same place and run a scripted loose dog from (−525.6, −140) toward them at 8 m/s. Expected: F is 4 × 2.4 × 2.0 × 1.352 = 26.0 m. The last goose leaves within 0.13 s of the first decision (three links of 0.025 s and 0.05 s of load). All land inside one circle of 15 m radius, 20 to 60 m away, off roads and roofs, and return 60 to 180 s after the dog goes.

13. **Milestone 4, edge case: night, food and young.** At V: (a) With the sun at −20° and tiredness 0.8, geese are asleep 60 s after settling and a raccoon with hunger 0.8 feeds. A person walking 8 m from a sleeping goose is not noticed; at 0.4 m it wakes and acts 0.6 s later. (b) Between a hungry pigeon and goose put one food record: the goose has it and the pigeon stands at least 1.5 m off. (c) Walk a person at a goose with four goslings: each gosling is within 0.5 m of it, on the far side, before it charges.

14. **Milestone 5, player camera: a dog follows.** At V put an owned test dog 1.0 m behind the player. Hold W for 6 s, Shift and W for 3 s, then release. Expected gaps: 2.93 ± 0.5 m walking, up to 4.0 ± 0.7 m running and 1.0 ± 0.3 m after the stop. It sits 3 s later and never touches the player. `stay` stops it within 0.6 s plus braking, and `come` brings it to 1.0 ± 0.3 m.

15. **Milestone 5, wide view: a fox and a rabbit.** At V put a fox with hunger 0.9 at (−525.6, −125), a rabbit at (−525.6, −99) and a burrow at (−525.6, −87), with only these two as presences. Expected: the fox stalks at 0.6 m/s, freezes when the rabbit's head is up toward it, and rushes at 15 m or when the rabbit bolts. It gives up 1.0 ± 0.1 s after the rabbit is in the burrow. Hide the rabbit during a second stalk: it stops 1.1 ± 0.1 s later. Force a catch: one contact and one `caught`.

16. **Milestone 5, edge case: shipped dogs and getting lost.** (a) `walk.go(388.976, 421.801, 1.5708, 0.2)` in Waterloo Park, wide camera (372, 10 up, 436) to (392, 1 up, 420), where a shipped golden dog and its walker pass on the path beside the player. Put a squirrel on the grass 8 m from the dog. Expected: its trace names the dog as a leashed dog, and the dog's positions over 60 s equal those with the feature off. The `dog-walk`, `park-dogs`, `pet-care` and `pet-route` tests and `tests/pet-replay.mjs` pass unchanged. (b) Close a test door behind an owner: the follower waits 1.0 ± 0.2 m from it and sends `lost` once, 10.0 ± 0.3 s after it last sensed the owner, and `found` once after the door opens.

17. **Milestone 6, player camera: every kind in every place.** At G, M, V, `walk.go(461.62, -688.55, -0.32, 0.17)` on Lester Street in snow at 13:00 on 20 January 2027, the Waterloo Park start of check 16 and `walk.go(1404, 415, 0, 0.17)` among parked cars in the east, spawn each starter kind on the nearest open dry ground to 10 m ahead (5 m in the east) and walk at it. Expected: 6 × 16 = 96 results with causes, each fleeing, standing or staying as its settings say. None ends inside a solid thing, stuck for 5 s, or in water unless it swims. `walk.go(3840, 2050, 0, 0.17)` in Kitchener answers "Unavailable destination" today: report it and pass, or run the sixteen there once it opens.

18. **Milestone 6, wide view: reduced thinking looks the same.** At V put 40 animals 20 to 200 m from the wide camera. Draw the state at 10.0 s with `detail('auto')` and again, at the same tick, with `detail('full')`. Expected: no colour channel of any pixel differs by more than 2 of 255, also at 22:30 and in Rain. Move the camera from 300 m to 60 m over 20 s: no animal on screen and over 2 pixels high appears, vanishes or jumps more than 0.05 m beyond its own motion between frames.

19. **Milestone 6, performance.** At V put 120 animals round (−525.6, −99), 24 with a threat within 1.5 × A. Load without the capture harness's frozen clock, which replaces `performance.now` and would make every timing zero. After 5 s measure 1,200 frames. Expected: `cost()` averages at most 1.5 ms with a 99th percentile of at most 2.5 ms, no frame runs more than 16 probes, and the stand-ins add at most 16 calls and 24,000 triangles. Ten cycles of adding and removing them leave the heap within 2 MB.

20. **Milestone 6, edge case: reload and late results.** At V save an owned dog told to `stay` with memory 1.25, a nest, and a wild goose in flight, then `reload()`. Expected: the dog is within 3 m of its owner with its command and memory, the nest is unchanged and the goose is gone. Hold a body `late`, turn the feature off and on, and release it: nothing appears, and listeners, bodies and claims count the same as after a first start. A failed body sends `failed` once, and a saved record of an unknown species is kept.

**Setups run in the current game on 23 December 2026.** `walk.animals` does not exist yet, so only places, cameras, weather, objects and player routes were tried. G, M and V loaded in both cameras; the routes at G and M were walked with W and S, and the one at V was walked and run to (−525.6, −117.8). The Waterloo Park, Lester Street and east arrivals loaded, the walked dog was visible, and Kitchener answered as stated. Perception gave both results of check 3. On a busy Mac a whole frame took 29.0 ms at V and 24.1 ms in Waterloo Park. The two leash-free park dogs were not seen from (320, 664), so no check places them.

## Out of scope

- Models, gaits, foot placement and slip poses: `animal-rigs-and-locomotion`.
- Which animals live where, how many, migration and seasons: `wildlife-population-and-habitat` and the species items, which also own their final numbers, looks and special acts.
- Residents' reactions: `residents-reactions-to-animals` and `fight-or-flight-response`.
- The player's moves against animals: `fend-off-animals`; petting and feeding: `pet-and-feed-animals`.
- Leashes, fetch, training, command buttons and voices, the protective dog and lost dogs: `dog-behaviour`. Riding: `horses`.
- Health: `damage-model`; injury, carcasses and care: `injured-and-dead-animals`.
- Sounds: `animal-vocal-sounds` and `seasonal-wildlife-sounds`.
