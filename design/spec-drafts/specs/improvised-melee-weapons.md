# Fighting with whatever is to hand

## Summary

Anything the player holds can be swung, and each object swings like what it is. A hockey stick reaches 2.41 m. A folding chair takes 0.41 s to come round. A bottle breaks and leaves its neck in the hand. One formula turns mass, length and balance into timing, reach and damage, so unplanned objects also work. Every weapon wears, can be knocked away, and can then be picked up and swung by the other side.

This item adds the swing, the clash, the wear and seven authored families. It follows [melee-punching](melee-punching.md) and [pick-up-and-hold](pick-up-and-hold.md), which have no code yet, and the shipped drop rule of [held-props-and-grips](held-props-and-grips.md). Today a click with a bat in the hand does nothing.

## References

I timed no footage; frame counts come from other finished specs, credited there. "Search extract" means only the search result was read. "Chosen" marks a design value to tune in the running game. Pages were checked on 24 December 2026.

- [Baseball Bat, GTA Wiki](https://gta.wiki/w/Baseball_Bat), page undated, read. In GTA III two hits finish a person, "the first hit flooring them". It outreaches most melee weapons, and in San Andreas its weight stops sprinting. Take all three.
- [Melee weapons, GTA V Wiki](https://gta5wiki.com/weapons/melee/), undated, read or search extract. Bat, golf club and broken bottle share one damage figure. We differ on purpose.
- [Dead Rising 2 folding chair](https://deadrising.fandom.com/wiki/Folding_Chair_(Dead_Rising_2)) and [baseball bat](https://deadrising.fandom.com/wiki/Baseball_Bat_(Dead_Rising_2)), undated, search extract. The chair lasts 5 uses and the bat 30. Take a life the player can learn.
- [Sleeping Dogs weapons](https://sleepingdogs.fandom.com/wiki/Weapons), undated, search extract. Disarmed enemies drop weapons. Take the exchange of one weapon between fighters.
- Fortnite long tool, [clip](https://tenor.com/view/farming-wood-tree-item-fortnite-gif-13566576), 21 February 2019, at 50/3 frames per second, counted in [held-item-use](held-item-use.md): raised to impact takes 0.24 s, to the low end 0.36 s. The bat formula gives 0.27 s to first contact.
- GTA Online punch, tenor 19183579, 13 November 2020, and GTA V drawn-back blow, tenor 27263463, 18 December 2022, both at 25/3 frames per second and counted in melee-punching: 0.24 s and 0.36 s to contact. Take this as the natural range of a deliberate blow.
- [Smith, Broker and Nathan, A study of softball player swing speed](https://www.researchgate.net/publication/228402040_A_study_of_softball_player_swing_speed), date not confirmed, search extract, with the [corked bats paper](https://arxiv.org/pdf/1009.2549), 14 September 2010, search extract. Swing speed follows the moment of inertia about the handle to the power −n, with n from 0.20 to 0.29. Take n = 0.25.
- [Are full or empty beer bottles sturdier](https://www.britglass.org.uk/knowledge-base/digital-library-and-information-services/are-full-or-empty-beer-bottles-sturdier-and), Bolliger and others, 2009, abstract read. Half-litre bottles broke at 30 J full and 40 J empty, so many survive a blow. Ours always break, as the wishlist asks.
- [Injury potential of 0.5 L and 0.33 L bottles](https://pmc.ncbi.nlm.nih.gov/articles/PMC8354923/), date not confirmed, search extract. Injuries were both blunt and sharp. Take a blunt first blow and a cutting neck.
- [Alkali 350 g stick](https://www.thehockeydepot.com/products/alkali-revel-1-senior-composite-ice-hockey-stick) and [Sherwood 475 g stick](https://www.thehockeydepot.com/products/sherwood-code-prime-ii-senior-composite-hockey-stick), undated listings, search extract: 60 in shafts, 350 to 553 g across ten models. Take a 1,524 mm shaft and 480 g.
- [Maple bat C271](https://www.amazon.com/C271-33-Baseball-Barrel-Diameter-Weight/dp/B0CC9D184D), undated listing, search extract: 33 in, 30 oz, 2.5 in barrel. That is 838 mm, 850 g and 64 mm.
- [31 × 8 in complete skateboard](https://www.ebay.com/itm/198847263519), undated listing, search extract: 2.13 kg. The owner of skateboards may change it.
- [330 mL longneck](https://raudkull.eu/product/longneck-330ml/), undated, search extract: 220 to 230 g, about 229 to 234 mm tall and 60 mm across. Take 235 × 61 mm and 220 g for 341 mL.
- [Calculus: Early Transcendentals, 8th edition](https://www.ebay.com/itm/334311000652), undated listing, search extract: 10.3 × 8.8 × 2.1 in and 91.4 oz. That is 262 × 224 × 53 mm and 2,590 g. Take the size and mass, never the title or cover.
- [Tables and chairs](tables-and-chairs-home.md) gives the steel folding chair at 3,311 g and 1,000 mm long when folded. [Held-item use](held-item-use.md) gives the umbrella at 350 g: a 900 mm shaft when open, and a closed bundle of 300 × 60 × 60 mm.

## Player experience

At the Icefield I take a hockey stick from behind the bench. A click whips the blade across at chest height and touches a man too far away for a fist. He goes down, but less hurt than by a bat.

In a basement I pick up a folding chair. It drags behind my shoulders before it comes round. The man goes down and the frame rings. If I miss, I am turned half away for a second and he gets to me first.

At a party a click sips my beer, as always. Then someone hits me. My hand turns the bottle over by the neck, and now a click swings it. It bursts on his shoulder and leaves me the neck.

In another fight he hits me first. The bat falls by his foot and he picks it up. Now I am the one stepping back.

**A good version:** I can tell a stick, a bat and a chair apart from the silent wind-up alone, and each hits where I see it hit. **A bad version:** every object plays one bat animation, a blade passes through a door frame, my beer is swung when I wanted a drink, or a dropped bat vanishes.

## Behaviour and numbers

### What a click does with something in the hand

Held-item-use will own the click. This item registers a `swing` mode for every held unit with it and answers which mode is armed.

Until then this item registers its own provider with interaction arbitration, `slot:'primary'`, for the unit in `activity.read().hands`. Its policy is `on:'release'` with `tap:true`, and it calls `controls.afterAction` itself. The `equipment` source in `src/main.ts` cannot serve: it offers only food, fists and a satchel, and forwards only the start of a press. `Inventory.bindUse` and `dispatch` already route a click to a selected unit's `def.use`, and stay for everyday use. `query` must catch its own errors, because one throw removes a provider.

| Held object | Not in a fight | In a fight |
|---|---|---|
| No everyday use: stick, bat, skateboard, folding chair, bottle neck, empty extinguisher, broken pieces | Swing | Swing |
| Everyday use: bottle, umbrella, book | A tap of less than 0.25 s does the everyday use on release. A hold of 0.25 s or more raises it to swing | A click swings |
| Tool with work under the crosshair, such as a shovel at snow or a putter at a ball | The tool's own work | A click swings |
| A phone, wallet, key, card or food without a bottle | Everyday use | Everyday use. Held-item-use will change to fists with Q, which has no handler today |
| A satchel | The punch of melee-punching | The same |

- **In a fight** is true while a resident in the `fight` state is within 4.0 m and facing off with the player, and for 4.0 s after the player hits a person or is hit by one. Both are chosen.
- **The cue** is the grip, never a prompt. When a fight starts, the bottle turns neck-down in the fist, the closed umbrella swaps ends and the book closes. Each takes 0.20 s, chosen. A click during it is kept and acts at its end. When the fight ends the grip returns in 0.20 s.
- **The tap rule.** Only three families wait for the release, so only they can be up to 0.25 s late. A press from 0.25 s on is counted as if it began at that moment. At exactly 0.25 s it is a hold.
- **An open umbrella** closes first by held-item-use's own action. That press never also swings.
- **A thrown item** belongs to throw-objects. While its aim is up, that mode is armed and this one is not.
- A mode change drops the old press. A refused swing never becomes a punch.

### One formula for every object

An owner supplies these values, or the fallback below makes them.

- m, mass in kg, with contents. L, overall length in m.
- c, d and t, distances in m from the middle of the hands to the balance point, the striking part and the far end.
- q, hardness from 0 to 1, chosen by family: 1 for solid ends, 0.9 for springy or flat faces, 0.7 for a curved shell, 0.6 for a furled umbrella, 0.35 for paper.

```text
Swing inertia, kg·m²          I = m(c² + L²/12)
Slowness                      s = ((I + 0.021)/0.021)^0.25
First contact, s              w = 0.133s + 0.03m
Launch, aim fixed, s          A = w − 0.05
Contact window, s             D = 0.187·sqrt(w/0.133)
Finish after a miss, s        F = w + D + 0.16 + 0.6(w − 0.133)
Finish after a hit, s         later of F − 0.08 and contact + 0.21
Striking speed, m/s           v = 11(0.55 + d)/s
Moving mass there, kg         M = min(m, I/d²)
Damage points                 P = min(80, 10 + floor(19q·sqrt(M·v)))
Reach, centre to centre, m    R = max(1.28, 1.10 + t)
Hit-stop, s                   min(0.10, 0.05 + 0.001·max(0, damage − 20))
```

**Why these forms.** The power 0.25 is the measured one. The rest is chosen. The 0.021 kg·m² stands for the arm, so an empty hand gives the punch's own numbers. The 0.03 s per kg slows heavy things further. The 11 rad/s gives a fist 6.05 m/s. The damage scale makes a bat give 50, damage-model's own `tool` blow. The 1.10 m is a bent arm, half a body and a lean, so a bottle reaches as far as a fist.

### The authored objects

Sizes marked in References are sourced. Values of c, d, t and q are chosen from them, because no listing gives a balance point.

| Family | Size, mm | m | c, d, t | q | Hands |
|---|---|---:|---|---:|---:|
| `stick` | 1,590 × 320 × 75 | 0.480 | 0.60, 1.15, 1.31 | 0.9 | 2 |
| `bat` | 838 × 64 × 64 | 0.850 | 0.45, 0.58, 0.738 | 1 | 2 |
| `umbrella`, closed | 300 × 60 × 60 | 0.350 | 0.08, 0.15, 0.24 | 0.6 | 1 |
| `skateboard` | 787 × 203 × 130 | 2.130 | 0.24, 0.45, 0.637 | 0.9 | 2 |
| `folding-chair`, folded | 1,000 × 455 × 70 | 3.311 | 0.30, 0.55, 0.80 | 0.9 | 2 |
| `bottle`, empty or full | 235 × 61 × 61 | 0.220 or 0.564 | 0.075, 0.11, 0.175 | 1 | 1 |
| `textbook` | 262 × 224 × 53 | 2.590 | 0.09, 0.12, 0.20 | 0.35 | 1 |

A full bottle is 220 g plus 341 mL at 1.01 g/mL. An opened one is linear between the two. The results, worked out with a script:

Launch is always 0.050 s before first contact, and a hit normally finishes 0.080 s before a miss.

```text
Object                     first contact  window ends  finish, miss  damage  reach, m
bare fist, to compare          0.133 s      0.320 s      0.480 s       20      1.28
bottle, empty                  0.143        0.337        0.503         31      1.28
bottle, full                   0.158        0.362        0.537         44      1.28
umbrella, closed               0.151        0.350        0.520         24      1.34
textbook                       0.248        0.504        0.733         35      1.30
bat                            0.271        0.538        0.780         50      1.84
hockey stick                   0.272        0.539        0.783         34      2.41
skateboard                     0.312        0.598        0.865         54      1.74
folding chair                  0.406        0.733        1.057         63      1.90
empty extinguisher, 3.8 kg     0.362        0.670        0.967         57      1.48
round shovel, 1.427 kg         0.348        0.650        0.939         48      2.30
bound, 20 kg and 1.2 m         1.157        1.709        2.483         80      2.00
```

- **Extremes.** The smallest item swung by this rule, 0.2 kg and 120 mm, gives w = 0.140 s and 25 points with the fallback q of 0.9. Anything lighter than 200 g or shorter than 120 mm is held inside the fist and uses the punch's times, reach and 20 points. The bottle neck is the one exception. The 20 kg row only bounds the formula: Inventory limits the carried total to 20,000 g and the player's usual load is 5,900 g, so about 14 kg is the real maximum.
- **No single blow kills outright.** The most any swing can do is 80 + 20 = 100, below the 120 at which damage-model makes one impact fatal.
- **People have 60, 80 or 100 points.** A bat takes two hits for each of them. A stick takes 2, 3 and 3. An umbrella takes 3, 4 and 5.
- **Zero from a weapon is serious.** Damage-model makes it `critical`, with ten game minutes to get help. A fist only knocks a person out.

**The long stick.** Inventory refuses anything over 1,200 mm, and the real stick is 1,590 mm. The `carrier:'long'` definition planned by [tools-and-yard-equipment](tools-and-yard-equipment.md) is not built: two hands, up to 3,700 mm and 16,000 g, outside the carried total. If it is still missing at milestone 2, this item adds that same optional field with those same limits. Held-item-use's planned 1,100 mm short stick stays a separate object with t = 0.82: contact from 0.233 s, 34 points, reach 1.92 m. The rink action in `src/city-wmrc-stick.ts` is not touched.

**Too long to swing.** An object over 1,800 mm, such as a ladder, is refused. The student shifts their grip once, in 0.3 s, and nothing is hit. The limit is chosen.

**Fallback for an object without values.** L is its longest side, two hands' middle is at 0.12 L from the end, c = 0.38 L, d = 0.70 L, t = 0.88 L, and q = 0.9. For one hand on an object of 600 mm or less, the grip is at 0.25 L, so c = 0.25 L, d = 0.50 L and t = 0.75 L. All are chosen from the seven objects above. Inventory gives sizes in whole mm and mass in whole g, so divide both by 1,000. Its longest side over 600 mm, gross mass over 5,000 g or `hands:2` means both hands.

### One swing from press to finish

Times are u, the age of the swing on `player.elapsed`. S is the start.

1. **Press.** Accepted when the player is on the ground, awake, not seated, not in a vehicle, the hands hold this unit with a settled grip, and the previous swing has finished. It begins Activity's `use` action with owner `melee`, which this item registers with `{use:0}` and removes on stop, and with `movement:'free'`, because the default `anchored` stops walking. Activity allows `use` while seated or as a passenger, so the swing refuses those itself. It must not ask for `fight`, which Activity refuses with two hands full.
2. **Raise, u from 0 to A.** The object goes back on the side the next swing starts from. If the button is still down at A the swing waits there. S is the press time for a shorter press and release − A for a longer one, as in melee-punching.
3. **Charge.** `c₀ = max(0.25, w)` and `charge = clamp((hold − c₀) / 0.60, 0, 1)`. While charging, the player walks at up to 1.93 m/s. A hold of 3.0 s lowers the object and cancels.
4. **Launch, u = A.** Yaw, swing kind, charge and damage become final. The clearance test below chooses the kind.
5. **Window, from w to w + D,** each 0.07 × charge later. The object is swept along its path. The first thing it touches is the only thing it hits.
6. **Contact.** See below. Damage is `P + floor(20 × charge + 1e-9)`, applied inside the `effect` of Activity's `commit(token, {effect})`.
7. **Miss.** If nothing was touched, the window's end publishes one `miss` with no damage.
8. **Finish.** The arms return to the carry pose. A charged swing finishes 0.27 × charge later.

**Buffered input.** One press in the last 0.30 s before the finish is kept and starts at the finish. An earlier one is refused. **Chain.** A swing that starts within 0.67 s of the last finish continues the chain, as the punch does. Otherwise it starts again at swing 1.

**Running.** A swing pressed at 3.87 m/s or more with run held adds 10 points and 0.35 m of forward travel, as the punch's lunge does. Loads over 5 kg swing normally instead. Lunge and charge never combine. After launch the speed limit is 1.93 m/s until the finish.

### The three swings

1. Flat, from 80° right to 60° left at 1.25 m height.
2. Backhand, flat, from 80° left to 60° right.
3. Overhead, and every charged swing: from 110° back over the head to 20° below level, within 12° of the aim.

- The path turns evenly through its angle during the window. Raise and recovery ease in and out. For a target straight ahead at 0.83 m, half its width plus the object's is about 0.29 m, so the first touch comes at asin(0.29 / 0.83) = 20.5°. For a bat that is 0.271 + 0.267 × (80 − 20.5) / 140 = 0.385 s.
- Two-handed objects keep the 0.40 m hand spacing of held-props-and-grips on a shaft, 0.10 m on a bat, the rear truck and tail on a skateboard, and the two back legs on a chair. A book is held by its spine edge and strikes flat.
- The hips lead by 0.05 s, the chest follows, and the object is last. Heavier objects pull the body: lean is `min(18°, 4° + 4° × m)`. A stick gives 5.9° and a chair 17.2°.
- The feet stay planted except in a lunge.
- **Drawing.** The grip's `held` layer already owns the arms, so a second layer on them is refused as `occupied`. Drive the swing through `grips.targets(token, {time, partRevision, use:{kind:'work', pose}})`. Grips then solves both arms, and ends the grip if a palm cannot reach, so check every swing pose offline. Chest and hips need a layer without arm joints. Grips has a closed list of modes, so add the six holds below as modes and profiles.

**Clearance at launch.** Test the unit's boxes against solids, with people ignored, in this order:

1. The planned path, for its first 60°.
2. The other kind. Overhead needs a height of 1.35 + 0.55 + t: 2.64 m for a bat and 3.21 m for a stick.
3. A thrust along the aim, with reach R − 0.15 m and 0.6 of the damage, rounded down. A bat gives 30 and a stick 20.

If even the thrust starts inside a solid, the swing is cancelled with a dull knock and no damage. A solid met later in the path is simply hit.

### What a hit does

**The sweep decides.** Test the unit's real boxes, moved in steps of at most 10° and 0.02 s, against people and solids together. `physics.sweep` moves one convex shape between two poses, so each update needs one sweep per box per step. Its results include posed people as `rig/<bone>` handles, which `falls.resident(handle)` turns into a resident. Leave out the attacker's own rig and the held unit through `filter.test`. The earliest touch wins. Physics orders ties by owner and ID, so sort equal fractions here: solid first, then the lower ID. So a door frame can stop a swing, and a friend beside the target can be hit. Physics leaves out people who are seated, in a car, in custody, swimming or falling, so they cannot be hit. The cost of these sweeps has never been measured; milestone 1 measures it first. A person must also be within R, within 0.72 m of height, in front (forward part more than 0.65 of the distance), and not behind a solid.

**People under 16 are never struck.** If one is inside the reach and the forward cone at launch, the swing stops short at w and counts as a miss. The object does not pass through them.

**Order of events at a contact, all in one update:**

1. Witness samples are taken (`perception.prepare`).
2. The defence owner is asked, if block-and-dodge has registered one.
3. Damage is committed once with cause `tool` and the damage value, and the fall starts.
4. The `strike` report and the incident are published. Perception has no `strikeObject` for solids until melee-punching adds it; until then a hit on a solid makes only a sound.
5. `city.impact` makes Grips release what the victim holds.
6. The weapon's own wear is committed, and it breaks if it reaches zero.
7. Subscribers hear `contact`, then sound and hit-stop start.

Steps 1 and 3 to 5 are the shipped order of `Connections.hit`. If step 3 is refused, nothing after it happens and the swing plays as a miss.

**The victim** reacts by melee-punching's table for the damage. An umbrella's 24 puts slight and narrow builds down, staggers medium and full ones, and makes a broad one flinch. At 30 or more damage-model puts anyone down for 2.4 s. The push is `90 N·s × min(1.5, damage / 30)`, so a chair gives 135 N·s. `falls.residentDown` passes no impulse today, although `knockDown` beneath it accepts one, so add an optional argument. A thrust pushes straight back and the flat swings push sideways.

**The attacker** stops with the object against the body for the hit-stop, then lets it slide off at half speed. On a solid it bounces back by 15°, and 2 kg or more also turns the attacker's chest 8°. Neither costs health, and glass does not cut a hand that holds a tool.

**Solids** with a damage record take the damage value through damage-model's own divisors. A solid without one only stops the swing. A bat's 50 takes floor(50 / 4) = 12 points from masonry, 25 from sheet metal and 50 from wood, and breaks ordinary glass (50 / 0.2 = 250). After glass breaks, that same swing does not go on to hit a person.

### Clash, and losing the weapon

- **Any accepted hit disarms.** This is already the Grips rule for player and residents: a hit that does damage releases every registered grip of the victim, packs included. A blocked or refused hit does not. A unit without a grip would not drop, so it cannot swing.
- **Weapon against weapon.** If the sweep touches another person's held object before their body, nobody is hurt. Compare the damage value with the holder's grip: 25 for one hand and 45 for two (chosen). At or above it, that object is released. Below it, both hold on and both recover for 0.35 s. A bat (50) knocks out a bat. A stick (34) does not, but it knocks out a bottle.
- **The flight.** A plain Grips release adds no push. Only in a clash, add `min(3.0 m/s × m, 0.5 × M × v)` along the swing, after the release. A bat gives 0.5 × 4.45 = 2.2 N·s, or 2.6 m/s. Grips cannot do this today: `flight.ts` drops a load straight down in 0.34 s, ignores its velocity and makes no physics body for `impulseAt` to push. Milestone 6 gives a clashed object a solver body, as `service.launch` does for thrown food, and hands its resting pose back to Grips. If that fails, it falls straight down.
- **It stays real.** The object keeps its ID, owner, wear and contents. Either side can pick it up once it settles. Inventory saves a loose unit, but nothing draws one after a reload, so this item draws its own loose units from their saved places.

**The other side picks it up,** until resident-combat-behaviour takes over. A resident of 16 or older who is in the `fight` state, on their feet, with empty hands and resolve of 0.50 or more takes the nearest settled weapon within 1.6 m that has a clear path, a mass of 5 kg or less and at least 1 wear point. If the player is closer to it than they are, they do not try. The reach has the times of the shipped loose pickup: contact at 0.58 s and ready at 1.12 s. Any hit before 0.58 s cancels it. They then attack with their usual pause of 0.55 + 0.30 × resolve, then the object's own full raise and window. Their damage equals the player's. When the encounter ends they put it down where they stand.

This needs a new branch in `Encounters.step`, which walks a `fight` resident to 1.05 m and times the counter; an armed one stops at reach − 0.10 m. It will be rare: any blow of 30 points or more ends in `down` and then `return`, never in `fight`. A resident with a satchel has a full left hand and cannot take a two-handed object.

**Rights.** Taking another person's unit is Inventory's `take` with `case`, `location` and `place`. The unit's own provider must commit it, and it records a theft; the owner taking it back is `recover`. So each family supplies a `pickup` callback, and a unit without one is not offered.

If two people reach for the same object, the first contact time wins, and in the same update the lower permanent ID.

### Wear and breaking

Each weapon is one damage-model part of 100 points. The loss is fixed per hit, so the player can learn it. All values are chosen.

```text
Loss when it hits a:          person     soft (wood,       hard (metal,     hits to break
                                         drywall,          steel, masonry)
                                         plastic, glass)
bat, solid wood               2          5                 10               50, 20, 10
skateboard, laminated wood    2          4                 8                50, 25, 13
stick, composite              4          10                20               25, 10, 5
folding-chair, steel tube     5          8                 15               20, 13, 7
umbrella, thin frame          20         34                50               5, 3, 2
textbook, paper               1          2                 5                100, 50, 20
bottle, glass                 100        100 *             100              1
other wood, metal, plastic    5, 2, 10   10, 5, 20         20, 10, 34       by the row
* 0 on drywall and upholstery
```

A charged hit wears the same as a quick one. A clash wears both objects by the hard column. A miss wears nothing. Damage-model divides each request by its profile. It has no composite or paper profile and treats an unknown name as masonry, so register the stick as `plastic`, the bat, board and book as `wood` (request the loss itself), the chair and umbrella as `metal` (request twice the loss) and the bottle as `glass`. `contact()` always takes a new serial, so commit wear through this item's own producer (`bindOwner` and `applyBatch`), where an identical retry returns the first receipt. Owners of an object, such as the chair, keep their part and receive the request instead of a second record.

At zero:

- `bottle`: the body shatters. The neck, 90 mm and 90 g, stays in the hand. Any drink left falls at the contact point.
- `stick`: snaps 0.70 m from the top. The 0.21 kg handle stays a weapon: 26 points, reach 1.70 m.
- `bat`: splits. The barrel flies off. The 0.30 m handle stays and does 20 points.
- `skateboard`: the deck snaps between the trucks. One half stays in the hands and uses the fallback rule.
- `folding-chair`: the hinge bends. It cannot be sat on, and still swings, with q of 0.7.
- `umbrella`: the ribs fold back. It no longer opens, and still swings, with q of 0.3.
- `textbook`: the cover tears. It still reads and swings.

**The bottle neck** uses the punch's times, reach 1.28 m, and 21 points with cause `glass`, which leaves a cut. It does not wear.

Wear shows at 74, 24 and 0 points: scuffs, then cracks or bends, then the broken form. Only a unit's own provider may retire it, and `update` cannot change its `kind`, so `broken` runs through that provider. The old grip ends as `stale` and the broken form's grip begins one or two updates later; draw the new form at the old pose between them. Broken pieces go to breakage-and-debris. Until that is built, this item keeps at most 24 of its own pieces as settled bodies and removes the oldest one that is out of view.

### Crime, witnesses and fear

- A hit on a resident records the present `Assault` incident once, with `weapon` set to the family. `city.incident(description, fine, witnesses, victim)` has no such field: milestone 7 adds an optional last argument and receipt field, and old receipts stay valid. Its cost and stars do not change here.
- A resident counts as a witness only by perception's `strike` rule: within 40 m, 55° to each side, with a clear view and enough light. Indoor light can read 0, and then nobody sees it.
- When the object is raised for 0.25 s within 6 m of a person who sees it, call `threaten` from [fight-or-flight-response](fight-or-flight-response.md) with `blunt`, or `blade` for a bottle neck. Call it at most once per person and kind per 5 s. A miss calls it with `miss`. `threaten` has no code today, so until it exists nobody reacts to a raised weapon and the call is only traced.
- Just carrying a bat, board or chair frightens nobody. A bottle neck in the hand does, within 3 m.
- Taking a team's stick is a `take`, recorded by Inventory.

## States and edge cases

The states are `carried`, `regrip`, `raise`, `held`, `launch`, `window`, `contact`, `miss`, `recovery` and back to `carried`. `cancelled` and `lost` end a swing early.

- **Who decides.** The defence owner before damage, Grips for drops, the object's owner for everyday use, and the sweep alone for what was hit.
- **Player hit during a swing.** Before contact, the swing ends as `lost`, the object drops and no damage is done. Two hits cannot land in one update: `Connections.fight` resolves the player's first and resets the struck resident's counter, so the other swing ends as `lost`.
- **Phone, map or lost focus.** Activity refuses the phone from the press to the finish. The map can open. Opening it, or losing focus, before launch cancels and lowers the object; after launch the swing finishes.
- **Drop key.** T drops only a satchel or throws food today. Until pick-up-and-hold owns it, this item makes T drop the held weapon through Grips. T before launch cancels and drops. After launch it is refused.
- **Jump.** Refused from the press to the finish. Walking off a ledge before contact cancels.
- **Changing the item** (Q, once held-item-use is built) before launch cancels the swing. After launch it is kept until the finish, once.
- **Stairs, ledges and doors.** Height difference over 0.72 m is a miss. A moving door is a solid at its present angle, and takes damage as wood.
- **Glass between fighters.** The glass is hit and breaks. A second swing can reach the person.
- **Water and ice.** No swing while swimming. On ice, when its owner reports the surface, hitting a solid slides the attacker back 0.10 m.
- **Vehicles.** A car panel or window is a solid. A driver inside cannot be hit through closed glass.
- **Dogs and other animals** are not targets. The sweep ignores them, and the shipped dog rules stay.
- **Someone already down** is not hit. Physics leaves falling people out, and the sweep refuses a resident in `down`.
- **Bags.** A pack on the back is left out of the clearance test. A hit on its wearer still drops it, as today.
- **Long updates.** An update of up to 0.40 s is divided into sweep steps, so a contact cannot be skipped or doubled.
- **The unit vanishes** during a swing: it ends as `lost` with no damage and empty hands.
- **An owner callback fails.** The damage already done stays. The wear is retried once in the next update with the same serial, and then logged and dropped.
- **Stop and restart** act on every feature, and one that fails in setup stops them all and the map. So setup must not throw for missing art or an optional service. On stop any swing ends as `lost`; Inventory keeps the object with its holder, and a new grip begins after the restart. A late result with an old generation number is ignored.
- **Reload.** A swing is not saved. Position, owner and holder come from Inventory, and wear from damage-model. A bottle neck, a snapped stick and a split bat are saved as their own definitions, issued in the same Inventory change that retires the whole object, with `expected` revisions taken from a fresh `preview`. If that change fails, the object stays whole with 1 point and breaks at the next hit.

## Interfaces

Code goes in `src/things/improvised-melee-weapons/`, tools and Blender sources in `tools/things/improvised-melee-weapons/`, and exports in `public/assets/things/improvised-melee-weapons/`. The descriptor requires inventory-and-ownership, damage-model, player-activity-state, held-props-and-grips, character-animation, perception, physics-and-ragdoll and interaction-arbitration. All eight exist. A missing entry in `requires` stops the whole host, so unbuilt items are never listed there. `register` throws on an unknown `hold` or `cause`. `onSwing` listeners run after the commit, and one that throws is logged and skipped.

```ts
type Family = {
  key: string, matches(unit: Unit): boolean
  length: number, balance: number, strike: number, tip: number   // metres: L, c, d, t
  hardness: number, hands: 1 | 2, everyday: boolean
  boxes: Solid[], hold: 'shaft' | 'bat' | 'deck' | 'frame' | 'neck' | 'spine'
  wear: {person: number, soft: number, hard: number}
  cause?: 'tool' | 'glass', broken?: (unit: Unit) => Definition | null
  pickup?: (unit: string, actor: string) => boolean   // the unit's provider commits hold, take or recover
}
type Swing = {
  id: string, attacker: string, unit: string, family: string, generation: number
  chain: number, kind: 'flat' | 'backhand' | 'overhead' | 'thrust', charge: number, lunge: boolean
  phase: 'raise' | 'launch' | 'contact' | 'clash' | 'miss' | 'finish' | 'cancel' | 'lost'
  time: number, yaw: number, damage?: number, target?: string, material?: string, point?: Vec
  wear?: {before: number, after: number}, broke?: boolean, receipt?: Resolution
}
interface ImprovisedMelee {
  register(family: Family): () => void             // throws if the key is taken
  numbers(unit: string): Numbers | undefined       // the table row for this unit, with contents
  armed(unit: string): 'swing' | 'use' | 'wait'    // read by held-item-use at a press
  swing(attacker: string, options: {yaw: number, charge?: number}): Swing | {refused: string}
  read(attacker: string): Swing | undefined
  pose(person: Person): void                       // sends the swing pose to grips.targets
  loose(near: Point, radius: number): string[]     // settled weapons, nearest first
  claimPickup(owner: string): () => void           // resident-combat-behaviour takes over
  onSwing(fn: (swing: Swing) => void): () => void
}
```

**Needed from others.** Items not marked present have no code today.

- **held-item-use:** one registration in mode `swing`, and `armed` asked at each press. `wait` is a new answer: ask again at release or 0.25 s. Until then: the directly registered provider above.
- **melee-punching:** `resolveDefence`, the reaction table, hit-stop, `strikeObject`. Until then: copy the thresholds and make the hit-stop here. No defence is asked.
- **pick-up-and-hold:** `candidate`, `plan`, `begin` for both sides. Until then: a pickup made here with E, from milestone 6. The shipped `loose.ts` takes only the player's phone, food orders and pack.
- **fight-or-flight-response:** `threaten`. Until then: traced only.
- **tools-and-yard-equipment:** `carrier:'long'`. Until then: added here in milestone 2.
- **breakage-and-debris:** pieces and glass. Until then: the 24-piece rule.
- **material-impact-sounds, combat-and-body-foley:** until then, four sounds (swish, thud, ring, shatter) through the existing audio system.
- **held-props-and-grips**, present: `begin`, `targets`, `inspect`, `sweep`, `read`, `release`, and its drop on a hit. Modes, profiles and flight are new.
- **damage-model**, present: `contact` with cause `tool` or `glass` and an explicit `dose`; `registerPart`, which throws if saved terms differ; `bindOwner`, `applyBatch`.
- **physics-and-ragdoll**, present: `sweep`, `ray`, `impulseAt`, `falls.residentDown`. The impulse argument is new.

**Changes to existing code.**

- `Connections.hit` and `Encounters.strike` know only a fist and a thrown impact. Add one optional last argument `{cause, dose, point, zone}`. fire-extinguisher-use and melee-punching ask for the same change, so make it once. Every present caller passes nothing and behaves as before: `resolveStrike`, thrown items, `collision` and the tests that call `strike`.
- `Encounters.damage` always uses cause `counter` and 20 points. It needs the same argument for a resident's armed blow. When a resident holds a weapon, `Encounters.step` and `Connections.fight` call `swing` and skip their own walk and touch test, and `reactionPose` leaves the arms to Grips. Without a weapon nothing changes.
- `Connections.punch` is not called while a swing is armed, so `resolveStrike` does nothing. The `equipment` source already offers nothing for another held unit, so the two never compete.
- Also changed: the T branch in `src/connections.ts`; `incident` in `src/city-state.ts`; `falls.ts` in physics-and-ragdoll; `families.ts`, `profiles.ts` and `flight.ts` in held-props-and-grips; the size rule in inventory-and-ownership for `carrier:'long'`; and `src/things/feature-modules/catalog.ts`, which lists this feature.
- No saved key is renamed. New records are Inventory definitions and damage-model parts, and a save without them loads as before.
- After every milestone run the present tests of the eight required features, `tests/play.mjs`, `tests/contact.mjs` and `tests/encounters.test.mjs`.

**Hooks for later items.**

- **resident-combat-behaviour:** `loose`, `numbers`, `swing`, `claimPickup` and `onSwing`.
- **crafted-melee-weapons-and-gear:** `register`, with its own mass, hardness and wear. A shield uses the grip value of a clash.
- **block-and-dodge:** the defence question at step 2, with the weapon's damage and family.
- **melee-targeting:** may set the yaw before launch, never after.
- **throw-objects and carry-and-throw-street-props:** share `Family` for cones, bins and café chairs. While they aim, `armed` returns `use`.
- **player-hit-reactions, combat-and-body-foley:** `onSwing`, with family, damage and point.
- **police-response and arrest-and-custody:** `read` and the `weapon` field of the incident. Custody takes the object through Inventory.
- **fire-extinguisher-use, sport-mini-golf and tools-and-yard-equipment:** the empty unit, putter and tools are registered as families. The extinguisher's own swing is withdrawn.
- **sport-slow-pitch and columbia-icefield:** they place bats and sticks. This item supplies the models.

## Coverage

This item places nothing on a street. Objects are where their owners put them:

- Hockey stick: 12 slots, six behind each south bench of the Columbia Icefield, filled only during a hockey block (columbia-icefield), and sports shops (shop-stock-and-assortment).
- Bat: dugouts during slow-pitch games, and players' homes (sport-slow-pitch).
- Folding chair: four in 25% of homes, and event rooms (tables-and-chairs-home, event-structures).
- Skateboard: campus and skate parks, with its rider (skateboards-and-small-wheels).
- Bottle: homes, bars and shops (food and bar owners).
- Textbook: desks, bags and the marketplace (books-media-and-paper, classifieds-and-marketplace).
- Umbrella: homes, bags and hands in the rain (held-item-use, bags-and-carried-belongings).

None of these owners places such an object as an Inventory unit today, so before milestone 6 the player meets a weapon only through `meleeQA`.

This item fills the 12 Icefield slots, because that spec leaves them to it. The benches exist in `src/rink.ts`; the slots do not. Each stick has the ID `cif-stick/{bench}/{1–6}` and belongs to the team using the bench. A slot fills when the block starts and empties when it ends. A stick taken away stays missing until it is returned, or until the next calendar day's first block, when the team brings a new one.

The final audit reads every Inventory definition in the build and lists: authored family, fallback, fist-sized, everyday only, or too long. A definition with no answer fails the build. It also reports which of the seven families have no real source yet.

## Art direction

**Shapes to recognise.** Stick: a long thin line with a short bent foot. Bat: a taper with a round knob. Skateboard: two upturned ends and four wheels. Folded chair: a flat rounded frame with an X of legs. Bottle: a long neck and square shoulders. Book: a thick block with a pale page edge. A reviewer must name each from its outline at 10 m.

**Materials** come from material-library. Stick: black carbon composite, cloth tape. Bat: clear-coated maple, worn grip tape. Board: seven-ply maple, black grit. Chair: painted steel, vinyl. Bottle: brown glass. Book: coated card, paper. No real maker, team mark or book title appears.

**Wear.** At 74 points: scuffs on the striking edge. At 24: a crack along the grain, a bent chair leg, a split page block. The tape on a stick is frayed from the start. No blood is drawn here.

**Models from this item** are the stick, bat, bottle, neck and the worn and broken forms. Skateboard, chair, umbrella and book come from their owners; until those ship, this item makes a stand-in with the owner's sizes.

Triangles, near/far: stick 900/220, bat 800/200, bottle 900/220, neck 500/140, each broken piece 600/160. Stand-ins: skateboard 1,800/450, chair 2,500/600, umbrella 600/160, book 300/80.

- **Worst view, chosen.** 12 sticks in the slots, 4 armed fighters with chairs, and 24 loose pieces: 12 × 900 + 4 × 2,500 + 24 × 600 = 35,200 triangles.
- **Draw calls, chosen.** One instanced draw for slotted sticks, 4 for held objects and 4 for pieces: 9, and 9 more in the shadow pass.
- **Textures.** One shared 1,024 × 1,024 set of colour, normal and roughness in KTX2 with ASTC 4 × 4: 1.0 MB × 1.333 × 3 = 4.0 MB. Glass uses the material-library glass.
- **Reference beside it.** Render the stick, bat and bottle next to `public/assets/satchel.glb`, and the chair next to `public/assets/lounge-seating.glb`.
- **Reduced detail** switches only where the far model's error is under 0.25 pixels, the rule used by tools-and-yard-equipment. At 540 pixels high and 56° that is 6.09 m for an error of 3 mm.

## Milestones

```json
[
  {"title":"Swing a bat at a person","goal":"The formula, families, sweep, press to finish timing, one flat swing, damage and reactions, the click provider, the Activity owner, the bat hold in Grips, dropping with T, the optional blow argument, the bat model, the measured sweep cost and the meleeQA control. A bat given to the player and swung at Alex lands where it is seen to land."},
  {"title":"Seven objects that feel different","goal":"Stick with the long carrier, umbrella, skateboard, folding chair, bottle and textbook, with their holds, all three swings, chains, charge, running swing, lean and hit-stop."},
  {"title":"Drink or swing","goal":"The armed rule for bottle, umbrella and book, the fight test, the regrip cue, the tap and hold rule, and the tool rows, with no prompt and no lost everyday use."},
  {"title":"Walls, corridors and glass","goal":"Clearance tests, overhead and thrust choices, hits on solids and car panels, rebound, long updates and people under 16."},
  {"title":"Wear and breaking","goal":"Wear points, visible stages, the shattering bottle with its neck, the snapped stick, bat and board, the bent chair and umbrella, saved broken forms, loose weapons drawn after a reload and the piece limit."},
  {"title":"Knocked away and picked up","goal":"Drops on a hit for both sides, weapon against weapon, a physics flight for a clashed object, a pickup for the player, and residents who pick up a loose weapon and swing it."},
  {"title":"Witnesses, speed and the whole map","goal":"Threat calls and the weapon field of an incident, the 12 Icefield sticks once columbia-icefield has built their sockets, registered tools, far models, the performance limits, and the audit of every definition in both cities."}
]
```

## Acceptance checks

### Common setup

Nothing here was run for this spec. Places F, M, Lester Street, the park and the east side were run by [fight-or-flight-response](fight-or-flight-response.md) at commit 207043e0. The run-up at L was never seen clear. All other places and times were worked out from code.

- **Harness.** The capture harness with `?qa`, viewport 960 × 540, `when` `2026-09-17T17:03:00-04:00`, `sky` `Clear`, `seed` 12345. It holds the game clock at that minute. The start place is the case field `pose`, [x, z, yaw, pitch]; `walk.go` is for plain pages.
- **Input.** `buttonDown` and `buttonUp` at pixel (600, 360), `down` and `up` for keys. The harness accepts E, T, W and Shift, but not Q. A row at tick n acts in update n + 1, so every time may be 0.0167 s late. Release every input before the end. Unless a check says otherwise, a click lasts 0.05 s, the player camera is recorded, and each run starts fresh.
- **F:** `pose` (45.899, 42.648, 2.2 + π, 0.22). Alex, resident 100064, is 0.83 m ahead at (46.57, 42.16), resolve 0.567. Alex and Kiran have no recorded build, so damage-model's stamina gives full with 100 points and medium with 80.
- **M:** `pose` (46.151, 44.320, 2.95 + π, 0.22). Alex is 2.2 m ahead.
- **L:** `pose` (41.702, 45.608, 2.2 + π, 0.22). Kiran, resident 100063, is 4.5 m ahead at (45.34, 42.96).
- **Q, the wide camera:** `fixed`, `at` (53.57, 10.54, 49.16), `angles` (0.785, 0.384), 56°, 10.68 m from Alex.
- **Test control.** `meleeQA` does not exist today. It goes on `walk`, with its trace in the harness through `registerCapture`:
  - Milestone 1: `reset()`; `trace()`; `person(id, {x, z, a, build, age, hp, resolve, mode, bag})`, which places a resident and, unless `mode` is `fight`, holds them until the first contact; `give(family | {size, mass, carrier})`, which issues a real Inventory unit with a settled grip. Until milestone 6, `give` is the only way to hold a bat.
  - Milestone 2: `force(true)`, which arms the swing for everyday objects until milestone 3 replaces it.
  - Milestone 3: `everyday(unit)`, a counter that stands in for sipping, opening, reading or digging until those owners exist.
  - Milestone 4: `fixture(material, distance)`, a panel of 1.2 × 2.2 m with a damage record and a physics solid; `corridor(width, height)`, two masonry walls and an optional ceiling around the player.
  - Milestone 5: `wear(unit, points)`.
  - Milestone 6: `arm(id, family)`, `loose(family, x, z)` and `hold(id, seconds)`, which keeps a held object in the sweep's path.
  - Milestone 7: `block(minute)`, which runs the slot rule for that minute; `view()`, `detail('auto' | 'full')`, `cost()` and `bypass(true)`.
  - Issued units are saved by Inventory. People, fixtures and corridors are not: they vanish at `reset()` or reload and must be set again.

### Checks

1. **Milestone 1, normal view.** At F, give a bat and click at 0. Expect `launch` at 0.221 s and one `contact` with Alex at about 0.385 s, always between 0.271 and 0.538 s. Alex has 50 points and falls. `finish` is at 0.700 s. In the contact frame the drawn barrel must be within 0.02 m of the tested boxes and must touch Alex.
2. **Milestone 1, wide view.** At M, give a bat, click at 0 and 0.60 s, and record Q. Expect no contact, because 2.2 m is beyond 1.84 m. The second press is kept, since it comes after 0.780 − 0.30 = 0.48. Misses are at 0.538 and 1.318 s, and the last finish at 1.560 s. Alex keeps 100 points. The bat must be readable in Q.
3. **Milestone 1, edges.** At M, click at 0 and 0.30 s and expect one swing, because 0.30 is before 0.48. Press T at 0.10 s and expect `cancel`, a dropped bat and no launch. Press it at 0.30 s and expect it to be refused. On a plain `?qa` page call `walk.things.stop()` during a swing and then `await walk.things.restart()`, which restarts every feature: expect `lost`, no damage, the bat still held in Inventory and a new grip on it. Place Alex at 1.80 m and expect a hit, then at 1.88 m and expect a miss. Punch with empty hands and expect the shipped result, 20 points.
4. **Milestone 2, normal view.** At F, with `force(true)`, click once with each object. Expect contact at these times, within 0.02 s, and these points left for Alex: empty bottle 0.226 s, 69; closed umbrella 0.235 s, 76; textbook 0.357 s, 65; bat 0.385 s, 50; stick 0.386 s, 66; skateboard 0.434 s, 46; folding chair 0.545 s, 37. The umbrella staggers him and every other object puts him down. The bat's hit-stop is 0.080 s, five updates within one. The rest of the street must keep moving through it.
5. **Milestone 2, wide view.** At M, click once with each object and record Q. Only the stick reaches 2.2 m: contact at about 0.410 s and 66 points left. The other six miss. Then move Alex 6 m away and click with the stick at 0, 0.60 and 1.40 s. Expect flat, backhand and overhead swings starting at 0, 0.783 and 1.566 s, and the last finish at 2.349 s.
6. **Milestone 2, edges.** At F, hold a bat for 0.871 s. S is 0.871 − 0.221 = 0.650 and charge is (0.871 − 0.271) / 0.60 = 1. Expect an overhead swing, 70 points and 30 left. Contact is between 0.991 and 1.258 s, and `finish` at 1.620 s. Hold for 3.1 s and expect a cancel at 3.0 s and no launch. At L, first confirm that the run-up is clear. Run with W and Shift from 0 and click at 0.50 s with the bat: expect `lunge` and 80 − 60 = 20 points on Kiran. A run without contact does not pass: change the click time and report it. Repeat with a 6 kg load and expect a normal swing. A 1,900 mm load must be refused. In a unit test all rows of the results table must match within 0.001 s and exactly in points.
7. **Milestone 3, normal view.** At M, give a full bottle and tap for 0.10 s. Expect one `everyday` count at release and no swing. In a new run hold for 0.30 s: the press counts from 0.25 s, so `miss` is at 0.25 + 0.362 = 0.612 s and the count stays 0. At F, punch Alex once, then give a full bottle: expect the regrip in 0.20 s after the grip settles, and a click after it, within 4.0 s of the punch, that swings at once and does 44 points.
8. **Milestone 3, wide view.** At M, use `person` to put Alex in the `fight` state, facing the player. Record Q while the bottle, umbrella and book are given in turn. Each must change grip in 0.20 s with no text on screen. Move Alex to 4.2 m with no blow in the last 4.0 s and expect the everyday grip again. A reviewer shown both grips must say which one is ready to strike.
9. **Milestone 3, edges.** Release after 14 updates (0.233 s) and expect one everyday use. Release after 15 (0.250 s) and expect a swing. Use `person` to start a fight while the button is held at 0.10 s: the old press is dropped, with neither use nor swing. With a satchel expect the shipped punch and with a phone no swing. An open umbrella and a shovel at snow have no owners today, so test them with `everyday` stand-ins: one count and no swing. No click may do two things.
10. **Milestone 4, normal view.** Move Alex away and stand 1.0 m from each fixture in turn. Click once with a bat. Expect losses of 12 for masonry, 25 for metal, 50 for wood and 100 for drywall, laminated and ordinary glass. The bat bounces back 15° and is never more than 0.02 m inside an unbroken panel. The player loses nothing. Then put ordinary glass between the player and Alex at F: the pane breaks and Alex keeps 100 points.
11. **Milestone 4, wide view.** At F, use `corridor(1.2, 2.4)` with a bat, and a view from 4 m behind the player along the corridor. The flat path needs 0.73 m to the side and has 0.60. Overhead needs 2.64 m and has 2.40. Expect a thrust, 30 points and Alex at 70. Remove the ceiling and expect an overhead swing and 50 points. The bat must never cross a wall in any frame.
12. **Milestone 4, edges.** In the 2.4 m corridor place Alex at 1.60 m and expect the thrust to hit, then at 1.75 m and expect a miss, since its reach is 1.84 − 0.15 = 1.69 m. Stand touching a wall and click: expect a dull knock and `cancel`. Set Alex to 15 years at F: expect a stop at 0.271 s, a miss and 100 points. Force one update of 0.40 s from u = 0.20 and expect exactly one contact. Hit a parked car's panel and expect metal, with nobody inside hurt.
13. **Milestone 5, normal view.** At F, click with an empty bottle. Expect Alex at 69, and the bottle retired and the neck issued to the hand in the update of the contact. Its grip may begin up to two updates later, but no frame may show an empty hand. Wait until Alex stands, at least 2.4 s later, place him at 0.83 m again with `person` and click: expect 21 points with cause `glass`, a cut, and 48 left. The neck remains.
14. **Milestone 5, wide view.** At 1.0 m from a masonry fixture, swing each object until it breaks, with a new fixture after each hit. Expect 5 hits for the stick, 10 for the bat, 13 for the board, 7 for the chair, 2 for the umbrella, 20 for the book and 1 for the bottle. View from 6 m to the side. Wear must first show at or below 74 points and again at or below 24. The snapped stick must then do 26 points to Alex at 1.60 m, and miss at 1.80 m.
15. **Milestone 5, edges.** Swing a bottle at drywall and expect it to stay whole. On a plain `?qa` page with a real save, break a stick, a bat and a bottle in turn, dropping each. Reload, and expect the same three broken forms drawn where they lay, with the same owner and no whole copy. Make the Inventory change fail and expect a whole object with 1 point, which breaks on the next hit. Make 30 pieces and expect 24, with none removed while in view unless all are in view. A full bottle that breaks must leave no drink in the hand.
16. **Milestone 6, normal view.** At F, `arm` Alex with a bat and punch once. Expect the bat released in the update of the contact, still with its ID, owner and wear. Alex has 80 points. Pick it up with E: expect one theft record in Inventory, because the bat is his. Swing it at him: expect 30 points left.
17. **Milestone 6, wide view.** At M, use `person` to put Alex in the `fight` state with no satchel, and `loose` to lay a bat 0.90 m from him and 1.40 m from the player. Record Q. Expect his hand on it at 0.58 s and ready at 1.12 s. He pauses 0.72 s, so his first possible contact is at 2.11 s, plus any walking. If it lands, the player loses 50 points and drops what is held. The full wind-up must be visible.
18. **Milestone 6, edges.** Use `arm` and `hold` to keep Alex's object in the path of the swing. Bat against a two-handed bat: 50 is at least 45, so it is released at about 2.6 m/s and nobody is hurt. Stick against that bat: 34 is less, so both hold and recover for 0.35 s. Stick against a bottle: 34 is at least 25, so it drops. Hit Alex 0.50 s into a pickup and expect it to be cancelled. Set his resolve to 0.49 and expect no attempt. Put the bat nearer to the player and expect no attempt. Let both swings be due in the same update and expect only the player's to land: Alex is hurt and drops his object, his swing is `lost`, and the player keeps theirs. Hit the player at u = 0.20 and expect `lost` and no damage to Alex.
19. **Milestone 7, normal view of witnesses.** At M, turn Alex to the player and place Kiran 3 m away, facing away. Hold a bat up for 0.40 s and release. Read the calls from `trace()`, because `threaten` is not built. Expect one with `blunt` and one with `miss` for Alex, and none for Kiran. Carry the bat past Alex without raising it and expect none. Hold a bottle neck 2.5 m from him and expect `blade`. At F, one hit must record one `Assault` with `weapon` `bat`, the field this milestone adds.
20. **Milestone 7, wide view of the sticks.** Set `when` to `2026-10-29T19:19:00-04:00`, `level` `1` and `wait` `columbia-icefield/ready`. That feature and its sockets are not built, so this check cannot run until they are. The cameras in its spec face the north stand, so use these, worked out from `src/rink.ts` and not seen. The south benches span 19.6 m. Stand on the ice at `pose` (−563.406, −623.137, −2.687, 0.05), 11 m north of them. Set the fixed camera `at` (−562.923, 21.5, −622.149), `angles` (−2.687, 0.36). If the boards hide a slot, add a camera behind the benches and report its position. Expect 12 sticks, six behind each bench, none floating or through a board. Take one, call `block` for a minute after the block, and expect 0 in the slots and one in the hand. Call it for the next block of the same day and expect 11.
21. **Milestone 7, edge of performance.** In a plain `?qa` page on Ralph, because the harness replaces `performance.now`, use 43 selected residents, 12 sticks from `loose`, four residents with chairs from `arm` and 24 settled pieces. Run 600 updates of repeated swings. The chosen limit for `cost()` is 90 ms in total, 0.15 ms per update. Nothing has been timed, so report milestone 1's measured sweep cost beside it. Against `bypass(true)`, `walk.info()` may grow by at most 18 calls and 2 × 35,200 = 70,400 triangles with shadows. The median of 20 warm frames must be at most 16.7 ms. If the frame is already slower with `bypass(true)`, report both and allow 0.3 ms more.
22. **Milestone 7, full against reduced detail.** With `view()` at 56° and 960 × 540, look at each model from 5.5, 6.5, 12 and 25 m, whole and broken, in `auto` and `full`. The switch is at 6.09 m or beyond, so 5.5 m must be identical. At the other distances no more than 2% of the pixels inside the outline, grown by one pixel, may differ by more than 8 of 255 in any channel. No object may vanish or change place at the switch.
23. **Milestone 7, coverage.** Repeat checks 1, 4 and 13 with a selected adult 0.83 m ahead at Lester Street `walk.go(461.62, -688.55, -0.32, 0.17)`, Waterloo Park `walk.go(388.976, 421.801, 1.5708, 0.2)`, the east side `walk.go(1404, 415, 0, 0.17)`, one room, one stair and one Kitchener street. Do one in rain, one in snow and one at night. Points and times must equal those at F for the same build. Kitchener at (3840, 2050) answered "Unavailable destination" to an earlier spec, so find a loaded place first, or report that part as not passed. The audit must give every Inventory definition exactly one answer and list families with no real source.
24. **Milestone 7, blind review.** Show a reviewer who has not read this spec silent player-camera clips of the seven objects, cut at the contact frame. They must name at least six and put stick, bat and chair in order of weight. Then they play for five minutes and must report no drink swung by mistake, no hit that looked like a miss and no vanished weapon.

## Out of scope

- Blocking, dodging and lock-on (block-and-dodge, melee-targeting), and aimed throwing (throw-objects).
- Whether residents fight, how they choose weapons well, and group fights.
- How the player's body and camera react to being hit.
- Police response, charges, custody and gossip.
- Crafted weapons, knives, guns and spray.
- Riding a skateboard, playing hockey or baseball, and drinking itself.
- Placing objects, apart from the 12 Icefield sticks.
- Recorded sounds, controller vibration, wound art and repair.
