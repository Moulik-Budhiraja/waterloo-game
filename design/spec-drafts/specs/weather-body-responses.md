# How the body responds to weather

## Summary

The player's body fits the day without a new button. In rain the student bows their head, walks a little faster and pulls up a hood when the coat has one. An open umbrella leans into the wind, shakes in gusts and turns inside out when a strong gust gets under it, until the player faces the wind or folds it. In cold the student puts free hands in their pockets, breathes visible clouds and shivers if underdressed, and in low or sudden sun they bow, squint and shade their eyes. Residents use the same body poses, while [weather-reactions](weather-reactions.md) decides what each resident does. Nothing here ever slows, turns or stops the player.

## References

No footage was timed for this draft, because the computer it was written on cannot play video. No timing below is claimed to come from a game. Each one is either taken from a dependency spec or marked "chosen", and must be confirmed in the running game. All pages were read in December 2026.

| Source | How it was read | What to take |
|---|---|---|
| [Red Dead Redemption 2 details](https://www.dualshockers.com/red-dead-redemption-2-details-that-show-how-much-care-went-into-the-smallest-interactions/), DualShockers, 24 May 2026 | Page | Arthur and John visibly shiver in thin clothes and wipe off sweat when hot. The body warns the player before any number does. |
| [Red Dead Redemption 2 discussion](https://steamcommunity.com/app/1174180/discussions/0/3005556719744778711/), Steam, January 2021 | Page | Players complain that camp members call them cold in a warm coat. The reaction must match the clothes actually worn. |
| [GTA V weather thread](https://gtaforums.com/topic/562077-npcs-react-to-weather/), GTAForums | Search extract only, the page refused access | People in GTA V hunch, jog or cover their heads in rain. Take the hunch. Do better by including the player. |
| [Beaufort scale](https://en.wikipedia.org/wiki/Beaufort_scale) | Page | Force 6 is 10.8 to 13.8 m/s, "umbrellas used with difficulty". Force 7 is 13.9 to 17.1 m/s, when walking against the wind is inconvenient. |
| [Fair Go umbrella test](https://www.1news.co.nz/2024/09/10/theres-wild-weather-ahead-which-is-the-best-umbrella/), 1News, 10 September 2024 | Page | In a wind tunnel, cheap umbrellas failed at 30 and 45 km/h (8.3 and 12.5 m/s). A strong one inverted several times by 70 km/h (19.4 m/s) and came right each time. |
| [Characterizing exhaled airflow](https://engineering.purdue.edu/~yanchen/paper/2010-5.pdf), Gupta, Lin and Chen, Indoor Air, 2010 | Text of the paper | Breathing flow follows a sine curve. Mouth breath leaves about horizontally and spreads by 30°. |
| [Visible breath](https://enersection.io/why-can-we-see-our-breath-in-the-cold) | Page | Exhaled air is 30 to 35 °C. Breath shows clearly below about 5 °C with humidity above 30%. |
| [Cold shivering pathways](https://pmc.ncbi.nlm.nih.gov/articles/PMC3167123/) and [Gross and fine performance at cold shivering](https://www.tandfonline.com/doi/pdf/10.3402/ijch.v61i2.17449) | Search extract only, both pages refused access | Shivering muscle bursts cluster at 4 to 8 Hz and swell and fade about 6 to 12 times a minute. |
| [Rainfall and walking speed](https://ira.lib.polyu.edu.hk/bitstream/10397/102624/1/Tam_Modelling_Effects_Rainfall.pdf), Hong Kong, December 2017 | Text of the paper | People crossing under sprinklers slowed as rain grew, to 63.2 m/min (1.05 m/s) at 1.75 mm/h. Real evidence for hurrying is therefore weak. The hurry here is for character and stays small. |

The dependency specs used are [held-item-use](held-item-use.md), [weather-system](weather-system.md) and [temperature-and-comfort](temperature-and-comfort.md). lean-and-idle has no spec, so its [wishlist entry](../wishlist/player-mechanics.json) was used.

## Player experience

I step out of a building into rain. After a couple of seconds my student pulls up a hood without breaking stride. With no hood, the shoulders fold and the head drops, and the walk quickens a little. I let go of the key and I still stop where I expect.

I click and my umbrella opens. It leans into the wind, and in a gust the shaft jerks and the student braces against it. I turn my back to the wind at the wrong moment and the canopy snaps inside out. Rain lands on me again. I turn round, the wind claps it back into shape, and I walk on.

On a January morning a small cloud leaves the mouth with each breath and blows away with the wind. My hands go into my pockets when I stand still and come out the instant I act. In a thin top I begin to shake, in swelling bursts rather than a constant buzz.

Walking west at sunset, I see the student bow and lift a hand to the brow. The people around me do the same.

A good version looks like the weather is acting on a body. These would be defects: a pose that delays a punch, a jump or a door, an umbrella that pushes the player around, a shiver that looks like a broken joint, breath indoors in a warm room, a hand that shades eyes from a sun behind a building, and everybody changing pose in the same frame.

## Behaviour and numbers

### Inputs

All angles are degrees unless marked, all speeds m/s, and all temperatures °C.

| Name | Meaning | Source |
|---|---|---|
| R | `precipitation.rateMmH` at the feet when `precipitation.kind` is `drizzle`, `rain`, `freezingRain` or `hail`, otherwise 0. This item sets it to 0 when `exposure` is `covered` or `inside`. | `environment-state.at(point)` |
| N | The same rate when the kind is `snow`, `icePellets` or `mixed`, with the same shelter rule | same |
| W | Wind vector at 1.5 m above the feet. Set it to 0 here when `exposure` is `inside`. | `wind-field.sample(point).wind` |
| A | Apparent temperature at the player | `temperature-and-comfort.at(point).apparent` |
| T, h | Air temperature and relative humidity at the player | `environment-state.at(point)` |
| V | Speed of the air past the canopy: length of (W at 2.1 m above the feet, minus the body's velocity) | wind-field and player-controller |

Read the player's inputs 4 times a second, and V every frame while an umbrella is open. The rate is chosen because weather and shelter do not change faster than a 0.25 s delay would show. **Indoors.** Today the environment reports the outdoor temperature inside rooms, and a pinned wind reaches them too. Until an item supplies room temperatures, treat every `inside` point as T = A = 21, h = 40 and W = 0. These are chosen as an ordinary heated room. Without this rule the student would shiver and breathe clouds in a lecture hall.

The fields named `rain` and `snow` in the environment sample are strengths from 0 to 1, not rates. Do not use them for R or N. The shelter rule must be applied here, because pinned precipitation and pinned wind are returned unchanged at covered and indoor points.

An exposure of `unknown` means the ground there is not loaded, and it counts as open. That matches wind-field, which also gives such points wind. An exposure of `inside` needs a loaded room. A sample only sees roofs more than 0.35 m above its own height, so a point 2.1 m up can lie above a low roof. Take `exposure` from the feet, and use the V sample for wind only.

### Who decides, and which rule wins

Highest first:

1. Falling, ragdoll, swimming, climbing, driving, riding, being detained or being carried. Being detained is the only restraint the game reports today, so there is no separate cuffed state. Every response except breath eases out in 0.10 s, the present layer fade.
2. Player actions: attacks, item use, doors, pickups, jumping, talking gestures and aiming. They take their joints at once. This item never refuses, delays or queues one.
3. The hands of an open umbrella, under held-item-use.
4. Hood and eye-shading gestures.
5. lean-and-idle poses and fidgets.
6. The continuous pose from this item: hunch, lean, pockets and shiver.

Shiver is added to whichever pose of ranks 3 to 5 holds the chest and head, at half strength, because a cold person still shakes while leaning on a wall.

### The pose filter

Continuous responses must not be animation layers. An always-running `personal` layer would make `playLayer` refuse every later `personal` layer with `occupied`, including lean-and-idle's. Instead add one hook in [base.ts](../../src/things/character-animation/base.ts), directly before `applyLayers`:

`setBias(body, owner, fn)` stores one function per owner. `fn(bones, time)` runs after the procedural pose has been written and multiplies small rotations onto it. Real layers run afterwards and cover it. Contacts are fitted after that, so a hand on an umbrella stays on its grip while the chest leans. For the half-strength shiver over a layer, `applyLayers` calls an optional second function, `after(bones, taken)`, once its layers are written and before contacts are fitted. It may turn only the Chest and Head joints listed in `taken`, and only for layers of kind `held`, `gesture` or `personal`. A non-finite result is discarded for that frame and reported once.

Four facts in the present code shape this hook:

- `applyLayers` returns at once when a body has no layer state or is `controlled`. Call the bias from `base.ts` outside that return, so a body that never played a layer still hunches. A `controlled` body gets no bias, because physics owns its bones. With no layer state there is nothing in `taken`, so `after` is not called.
- `resetLayers` runs only for a body that has layer state. Store biases per body object and generation, and clear them in the body's own release as well. A resident's rig is released when the resident is deselected and rebuilt later, so register again for each new generation.
- `evaluate` can run with no `body`, or with a released one. Do nothing then.
- Several features turn bones after `evaluate` without using layers: the crowd's head turn and wave, `reactionPose`, gestures, reaching, home life, yard life and `life.pose`. They write last, so they win over the bias on the joints they set. That is the wanted order under rank 2.

In this skeleton a negative x rotation of Spine, Chest or Head leans forward.

### Rain: hunch and hurry

Hunch weight H is the largest of three parts, using the shared scales in weather-reactions:

- rain: min(1, R / 7.6), times 0.5 with a hood up, or 0 under a working umbrella
- cold: clamp((−5 − A) / 15, 0, 1)
- wind: clamp((|W| − 6) / 8, 0, 1)

At H = 1 the chest leans 6° forward, the head bows 10° and the arms swing half as far. These are the values residents use. Wind also leans the chest up to 5° towards the wind, times the wind part. Ease every change over 1.5 s with smoothstep.

Examples: the Rain preset, 3.68 mm/h, gives 0.48, so 2.9° at the chest and 4.8° at the head. With a hood that is 0.24. At 0 mm/h, A = 10 and 6 m/s the weight is exactly 0. At 7.6 mm/h, or A = −20, or 14 m/s, it is exactly 1 and grows no further.

**Hurry.** When R is at least 0.2 mm/h and the player has neither a hood up nor a working umbrella, the walk speed target is multiplied by 1.15. This is chosen: enough to see in the step rate, and less than the residents' 1.20 because the player is steering. Rules:

- It applies only to a keyboard walk, which is `run` false with a deflection of at least 0.95. Jog, run, sprint and every stick speed are unchanged. A stick pushed past 0.91 already sets `run`, so no stick or touch position is both a walk and at least 0.95. A stick player gets the hunch without the hurry and keeps full control of the pace.
- Today the walk rises from 1.93 to 2.22 m/s. That is below the 2.3 m/s where the run pose starts to blend in, so it stays a pure walk with a quicker step. With locomotion-gaits it rises from 1.40 to 1.61 m/s for the walk gait only.
- Stopping still takes 0.20 s. The stopping distance grows from 0.193 to 0.222 m, which is 29 mm.
- Every cap still wins: `Walker.pace`, ice or mud coatings, stairs and aiming. Any active coating, `ice-and-snow-footing` or `wading-and-mud`, turns the hurry off, because nobody hurries on ice or through mud.
- It eases in over 1.0 s and out over 1.0 s, so walking under a canopy is not a jerk.

The factor never goes below 1. This item has no way to slow the player.

### Rain: the hood

The hood is automatic, because the wishlist asks for the body to fit the day and a new key for it would be a chore.

- **Raise** when R ≥ 0.2 mm/h, N ≥ 0.5 mm/h or A ≤ −10 has held for 2.0 s, the coat has an integral hood that is down, no hat or helmet blocks it, no umbrella is open, one hand is free and speed is at most 3.0 m/s. The 2.0 s is chosen to give the player time to open an umbrella first.
- **Lower** when none of those has held for 20 s, or after 3 s inside. Both are chosen: the first avoids flapping in showers, the second suits someone entering a shop.
- **Motion**, shared with residents: raising lasts 1.1 s, with the hand at the hood at 0.4 s and the hood changing state at 0.8 s. Lowering lasts 0.8 s and changes state at 0.4 s. Use a `gesture` layer on one arm.
- **Cancel** before the state change leaves the hood as it was, and it may retry after 2.0 s. Cancel after it keeps the new state.
- **The player's own choice wins.** change-clothes has a spec, not yet built, in which H raises or lowers the hood by hand with its own shorter motion, 0.30 s to the change and 0.60 s in all. When its `changed` event reports a hood change that this item did not ask for, automatic changes stop until the player next goes from inside to outside.

The clothing-layer-system owns the hood itself. It has a spec but no code. The student already wears a hoodie, but its hood is part of the fixed mesh and [eng-hoodie.ts](../../src/eng-hoodie.ts) only recolours it, so today no outfit has a hood that moves and this rule stays silent in normal play.

The clothing spec says an integral hood shares the coat's ID and that a conflicting helmet blocks the raise, but it names no call for either. This item needs two hooks from it: `hood(person)`, returning `none`, `down`, `up` or `blocked` with a revision, and `setHood(person, up, revision, token)`, returning whether it was accepted. Until they exist, milestone 4 delivers a test provider with the same two calls that keeps the state without showing a hood.

### Wind: the umbrella fights back

held-item-use owns opening and folding on left click. It has a spec but no code. Its canopy is 0.96 m across and 0.18 m deep, held in two hands, latches at 0.55 s and unlatches at 0.35 s after a folding click. This item owns what the wind does between those two moments. It never opens an umbrella by itself.

What exists today is a grip and collision profile in [families.ts](../../src/things/held-props-and-grips/families.ts): one hand on the handle, and a canopy box 1.00 m across and 0.074 m deep, centred 0.443 m above the grip. There is no umbrella the player can take, no canopy mesh and no opening. Until held-item-use exists, milestone 3 stages that one-handed grip with a plain test canopy of the held-item-use size, 0.96 × 0.18 m. The other hand then stays free and braces nothing. When the owner supplies two grips, both hands hold. All wind rules below are the same in both cases.

The load follows from ordinary drag: 0.5 × 1.225 × V² × 0.724 m² × 1.3. The drag factor 1.3 is chosen, for a shallow cup. It gives 17 N at 5.5 m/s, 67 N at 10.8 m/s and 113 N at 14 m/s. These numbers explain the scale of the motion. They are not applied to the player as a force.

Let Vs be V smoothed with a time constant of 0.15 s, chosen so a one-frame spike does nothing. Let β be the angle between where the body faces and where the air comes from.

| State | Condition | What happens |
|---|---|---|
| Steady | Vs < 5.5 | The canopy leans towards the wind by 25° × min(1, Vs / 10.8). At 5.5 m/s that is 12.7°. |
| Fighting | 5.5 ≤ Vs, not inverted | The same lean, up to 25°. Strain s = smoothstep(5.5, 14, Vs). The shaft shakes by 6° × s at 3 Hz, and the chest braces up to 8° × s into the wind in place of the 5° wind lean. |
| Inverted | Vs at or above the limit for 0.30 s | The canopy flips in 0.15 s. It gives no cover. The shaft jerks 15° downwind and returns in 0.40 s. |

**The limit** is 14 m/s when |β| ≤ 100°, and 11 m/s when the wind comes from further behind. Both are chosen inside the range of the wind-tunnel test. The hand is in front of the chest, so it can hold the canopy into a wind from the front or side but not from behind. The lean direction is limited to 100° from the facing direction and turns by at most 180°/s.

Because V includes the player's own movement, running at 5.8 m/s into 8.5 m/s of wind gives 14.3 m/s and inverts the umbrella. Walking at 1.93 m/s into the same wind gives 10.4 m/s and does not. Natural gusts can reach these limits. At the full gust amplitude of 1, a mean of 6 m/s peaks at 6 + 17 × 6 / 18 = 11.7 m/s, and a mean of 8 m/s at 15.6 m/s. Wind-field draws each gust between 0.5 and 1 and gives a full 1 to the strongest fifth of winter gusts, so most gusts peak lower.

**Getting it back.** There are two ways:

- Face the wind. When |β| ≤ 60° and Vs is between 5.5 and 12.6 m/s for 0.50 s, the wind pushes the canopy back in 0.20 s. The upper bound is 90% of the front limit, so it does not flip straight back.
- Click. The normal folding action runs with its normal times, and the canopy returns to shape during the first 0.35 s. The next click opens a sound umbrella.

An inversion never breaks or loses the umbrella, never drops it and never hurts anyone. This is chosen because weather should be a nuisance here and not a repair bill.

**One use, in order.** Its spec promises this item the latch, shape and exposure of the umbrella. Follow that state for the latch and the unlatch, and its `cancel` and `lost` events for early ends. Its `changed` event is about swapping items, not opening one. Press at 0: held-item-use starts. Latch at 0.55 s: this item starts reading V, and cover begins. Fold press: cover ends at the unlatch, 0.35 s later, and wind stops acting. A cancel before the latch means this item never starts. If the umbrella is taken, dropped or stowed, all wind motion stops on that frame.

**Contact.** Before leaning or shaking, test the canopy as a 0.96 × 0.18 m cylinder against walls, ceilings, glass, doors and vehicles. If the new angle would overlap, keep the last clear angle. The flipped canopy uses the same cylinder raised by 0.16 m, and if a low roof blocks that, the canopy stays unflipped. Residents give way to the player's canopy under their own rule. The canopy pushes nobody.

### Cold: pockets, breath and shivering

**Pockets.** When A < 5, R < 0.2, speed is at most 3.0 m/s and a hand is free, that hand goes to its pocket after 3 s. It takes 0.60 s to go in and 0.25 s to come out. Each hand decides alone, so a coffee keeps one hand out. The wrist aims at 0.17 m to the side, 0.02 m above and 0.10 m in front of the hips, and that arm stops swinging. If any action takes the arm, its layer covers the pose from its first frame. All these values are chosen. If the outfit reports that it has no pockets, tuck the hands under opposite elbows instead.

**Visible breath.** Breath shows when warm wet air mixing with outside air passes saturation. Take exhaled air at 34 °C, saturated, which is 53.1 hPa. Step through 64 mixtures between it and the outside air. X is the largest amount, in hPa, by which the mixture's vapour pressure exceeds the saturation pressure 6.112 × exp(17.62 T / (243.12 + T)). Strength is B = clamp((X − 7) / 7, 0, 1). The two constants are chosen so breath starts near 5 °C, as the wishlist item steam-and-breath asks.

| Outside | X, hPa | B |
|---|---|---|
| 19 °C, 45% | 0.02 | 0 |
| 10 °C, 80% | 5.29 | 0 |
| 7 °C, 80% | 6.70 | 0 |
| 5 °C, 50% | 6.58 | 0 |
| 5 °C, 80% | 7.64 | 0.09 |
| 0 °C, 80% | 9.92 | 0.42 |
| −5 °C, 70% | 11.93 | 0.70 |
| −10 °C, 70% | 14.05 | 1 |

Use the air where the head is. Under the indoor rule a room gives no breath. An unheated garage or an ice rink will show it once an item reports that room's own temperature.

The clouds follow the chest that is already animated. `body.breath` is the phase, and the chest falls while its cosine is negative. Exhaling starts when the phase passes π/2. The phase is idle time × rate + offset, and each body's style sets both. The player's rate is 2.4 radians per second with offset 0, so a breath lasts 2.62 s and the exhale 1.31 s. Residents range from 2.4 to 2.9 with their own offsets. With no style, as when seated, the code falls back to 2.65 and offset 0, so the phase jumps when the student sits or stands. Compare the phase with its last value, and start an exhale only when it passes π/2 while moving forward by less than 0.5 radians in one frame. A jump then releases nothing. If exertion-feedback later drives the phase faster, the clouds follow it.

Each exhale releases 4 puffs, at 0, 25, 50 and 75% of its length, from the `mouth` socket in [rig.ts](../../src/things/character-animation/rig.ts), which is 0.04 m above and 0.105 m in front of the Head joint, along the face. A puff starts at 1.5 m/s relative to the body and slows by a factor of e every 0.25 s, so it travels 0.375 m in still air. Its radius grows from 0.03 m by 0.268 for each metre travelled, which is the 30° spread, to 0.13 m. It also drifts with W, reaching 95% of the wind speed in 1.0 s. It lasts 1.2 s × (0.6 + 0.4 B), and its opacity peaks at 0.22 × B. The speed, life and opacity are chosen.

**Shivering.** body-temperature will own warmth and any harm. Until it exists, use this rule, which depends on the clothes worn. Each clothing band has a lowest comfortable A: summer 24, light 15, jacket 5, coat −10 and parka −30. The first four are the lower ends of the bands in temperature-and-comfort, and −30 is chosen. The present student's hoodie counts as light.

Target S = clamp((lowest − A − 10) / 20, 0, 1). Above 3.0 m/s subtract a further 10 before dividing, chosen because running warms the body. The shown value rises by at most 1/30 per second and falls by at most 1/20 per second.

| Clothes, A | S |
|---|---|
| Light, 5 | 0 |
| Light, 0 | 0.25 |
| Light, −20 | 1 |
| Summer, −20 | 1 |
| Coat, −20 | 0 |
| Coat, −30 | 0.50 |
| Parka, −30 | 0 |

The motion is a 6.5 Hz shake in bursts, 8 bursts a minute, both inside the published ranges. A burst cycle is 7.5 s: rise 0.5 s, hold 2.0 s, fall 0.5 s, then rest 4.5 s. Between bursts the shake falls to 35% × S. At S = 1 the peaks are 0.6° at the chest, 0.5° at the head and 1.2° at the forearms, each with a different phase. The angles are chosen to read at 5 m without looking like an error. Shivering never moves the camera, the aim or the feet.

Publish `cold` for the readout in [hud-core-readouts](hud-core-readouts.md): true when the shown value reaches 0.25, false when it drops below 0.15. That readout is built and already reserves `cold` for this item. Call `attach(ctx.id, id, 'cold')` once at setup, then `publish(revision, value)` with a revision that rises each time, and `remove()` on stop.

### Sun: squint and shade

Let θ be the angle between the level direction the body faces and the sun. Use the glare rule residents use: g = 1 − smoothstep(10, 25, θ). It is 0 when the sun is down, when cloud is above 0.6, or when a line from the eyes towards the sun meets something solid within 200 m. Use 200 m because at a sun height of 8° a 28 m building still shades that far. Glass does not block the sun. Test 4 times a second for the player.

No service answers "is this point sunny" today, so this item delivers the test in milestone 4. environment-state has a private `shadow` in [geometry.ts](../../src/things/environment-state/geometry.ts) that looks 40 m towards the sun, but it only halves the `light` number and is not published. A building 60 m away is beyond its reach. It uses `liveScene(...).hits` in [scene.ts](../../src/things/perception/scene.ts), which tests walls, furniture, parcels, vehicles and terrain. Use the same call with a 200 m line. It has three gaps to plan for:

- It reports glass as an ordinary wall. Keep a short list here of barriers the sun passes, starting with the side and back panes of the bus shelters built by `shelter` in [streets.ts](../../src/streets.ts).
- It ignores roofs and tree crowns. Treat `inside` as shaded always, and `covered` as shaded when the sun is above 30°, because lower sun shines in under a canopy. Both are chosen. Tree crowns do not shade the eyes in this item.
- Nobody has timed a 200 m line. Milestone 4 must measure one first. If the median is above 0.10 ms, which is chosen, split one line into 50 m parts over successive frames.

Two more causes of squinting apply under the same sky and shade rule:

- **Stepping out.** After at least 10 s inside, bright daylight with the sun above 10° gives g = 0.6 for the first 4 s, then fades over 2 s.
- **Snow glare.** With snow at least 0.02 m deep and the sun above 10°, g is at least 0.4.

Responses, with 0.5 s easing:

- At g ≥ 0.25, bow the head 6° × g and publish `squint` = g. The present face has no moving eyelids. When facial-expression-and-speech exists it closes them from this value. Until then only the bow and the hand show the glare.
- At g ≥ 0.5 for 1.0 s, raise a free hand to the brow: 0.5 s up, 1.5 to 4.0 s held, 0.5 s down, then 12 to 30 s before the next. Only at 3.0 m/s or slower, and never with sunglasses, a brim or a raised hood. The hand also comes down if g falls below 0.25.

θ uses the body's facing before the bow, so the bow cannot switch itself off. All values except the shared resident ones are chosen.

### Residents

weather-reactions will decide for residents: delays, umbrellas, hoods, running and shelter. It has a spec but no code. Its umbrella rules stay as they are, so residents close at 10.8 m/s and never have one turned inside out.

Until it exists, this item gives drawn residents the hunch, wind lean, pockets, breath and glare bow on its own, with no gear, no route change and no speed change. A drawn resident is one in `crowd.selected`, at most 43 people within 107 m of the player. Bodies made by an activity are outside that list and get nothing. Each person starts after a delay of 0.8 + 5.2 × draw seconds. The draw is `dailyDraw(id + '/weather-body', date)` from [resident.ts](../../src/things/temperature-and-comfort/resident.ts), so a person keeps the same delay all day. Test the sun line for one resident per frame, in turn.

**Hand-over.** The feature list is fixed when the game starts, so nothing registers during a session. At setup, look for `weather-reactions` in the catalogue. When it is there, this item never writes a resident's hunch, lean, bow, pockets or shading hand, because that spec plays those itself through state-driven-gaits or its own `personal` layer. This item keeps the residents' breath and shiver, which that spec does not draw. `pose(body, input)` stays available to it, but its spec does not promise to call it. weather-reactions does not list this item in its `requires`, and this item must only read the catalogue and not require it, so no cycle can form.

Residents dress for the day, so they do not shiver while walking. A resident who has stood outside for 5 minutes at A ≤ −15 shivers at 0.3. This is chosen to suit a cold bus stop.

## States and edge cases

- **Doorways and canopies.** Inputs must hold for 0.5 s before a hood, pocket or hurry change starts, so one step under an awning changes nothing. Rain cover for the hunch follows at once but eases over 1.5 s.
- **Several causes together.** Rain at 0 °C keeps the hands out, because pockets need R below 0.2. A hood and an umbrella can both exist, but an open umbrella stops the automatic hood.
- **Umbrella under a roof.** Under an open roof W is what wind-field reports there. Indoors it is 0 and the umbrella hangs steady.
- **Carrying.** Two occupied hands stop hood, pocket and shading gestures. Hunch, breath, shiver and bow continue.
- **Vehicles.** Inside a car or bus only breath can run, and an enclosed cabin counts as inside. On a bicycle, breath and the glare bow run.
- **Sitting and sleeping.** Seated outdoors, use 50% of the hunch, and allow shiver, breath and pockets. Asleep, only breath.
- **Water.** Swimming stops everything but breath. falling-through-ice may call `chill(owner, value, seconds)` to hold the shiver at or above a value for up to 600 s.
- **Pause and photo mode.** Everything uses game time and freezes with it. No response is caught up afterwards.
- **Fast travel, respawn, save and load.** Reset weights to their targets without playing gestures. Shiver starts at 0. An umbrella always loads unflipped. This item saves nothing. Whether the hood is up belongs to its clothing owner, and the pause on automatic changes ends at a reload.
- **Failure at startup.** An error thrown in any feature's setup stops every feature and the map. Setup here may therefore only register things. Do not read weather, build geometry that can fail, or touch the player's body there. If the student model did not bind, character-animation returns no service and the first feature that asks for it throws, so the game does not start at all. Read the body from `ctx.avatar.body` each frame and do nothing while it is absent.
- **Failure while running.** An error thrown from `update` stops this feature and the features that require it, and the rest of the game goes on. Cleanup must therefore remove the biases, the speed reader and the `cold` channel.
- **Frame order.** The host runs `update` after the input steps and after residents are posed. A weight set in `update` shows on residents in the next frame. It shows on the player in the same frame when the pose waits for the physics solve, and otherwise in the next one. Placing or moving the player runs a frame with no host update, so weights stay as they were for it.
- **Late or failed results.** Each gesture carries a token. A hood result that arrives after its cancel is ignored. If an input read throws, keep the last value for 5 s, then ease to neutral, and warn once.
- **Restart.** Stopping removes bias functions, layers, puffs, subscriptions and the speed reader. Starting again gives the same state as a fresh start.
- **Missing neighbours.** The host throws for an ID that is not in `requires`. Build the `requires` list as a getter that tests `catalogue()`, as [seasonal-phenology](../../src/things/seasonal-phenology/thing.ts) does, so optional items join only once they exist. That test is private there, so copy the pattern. An unknown ID in `requires` also throws.

## Interfaces

Required and built: environment-state, wind-field, temperature-and-comfort, character-animation, player-controller, player-activity-state, sun-moon-ephemeris, held-props-and-grips and hud-core-readouts. The items in the next table have no code in this source. Those that have specs are held-item-use, clothing-layer-system, change-clothes and facial-expression-and-speech. The others have only a wishlist entry, so the hooks named for them are what this item needs, not what they promise.

| Optional item | Gives | Without it |
|---|---|---|
| held-item-use | Latch, fold, shape and hands of the umbrella | No umbrella in normal play. The test service stages the built umbrella grip. |
| clothing-layer-system, change-clothes | Hood, hat, pockets, band | Band light, no hood |
| headwear-and-eyewear | Brim and sunglasses | None worn |
| lean-and-idle | Calls `release(side)` before it uses a pocketed arm. It owns rubbing hands. | Pockets only |
| body-temperature | A shiver value from 0 to 1, replacing the clothing rule | The rule above |
| steam-and-breath | Draws puffs from `breath` events. It owns dogs, vents and manholes. | This item draws people's puffs |
| facial-expression-and-speech | Eyelids from `squint` | Bow and hand only |
| player-voice-efforts, weather-audio | Sounds from events | No new sounds. The breathing sound of the built [voice-pipeline](../../src/things/voice-pipeline/effort.ts) follows effort, not cold, and is left alone. |

**Service.** `current()` returns hunch, hurry, hood, umbrella state, breath, shiver, squint and cold. `pose(body, input)` and `release(body, side?)` serve residents and other owners. `chill(owner, value, seconds)` and `subscribe(owner, fn)` complete it. An unknown field, side or event name throws instead of doing nothing. Queue events and deliver them once at the end of `update`. A listener that throws is reported once and dropped, and it never stops the others. Events are `hood-raised`, `hood-lowered`, `breath`, `shiver-burst`, `cold`, `umbrella-strain`, `inverted`, `righted`, `shade-start` and `shade-end`, each with time, person and position.

**rain-rendering and wetness-dirt-and-washing.** Neither has code yet. Rain cover comes from the open canopy. Withdraw it on the `inverted` frame and give it back on `righted`. rain-rendering's spec offers `cover(owner, read)`, which registers a reader of moving boxes, so return the canopy box while it covers and no box otherwise. Until it exists, `current().umbrella.covers` is the only sign of cover, this item uses it for its own R, and drawn rain still falls through the canopy. Wetness is theirs.

**Changes to touched code.**

- `base.ts`, `layers.ts` and `rig.ts`: one call before `applyLayers`, one at its end, and the clearing on body release. `evaluate` is called for the player and for every resident with a rig, so with no bias registered the output must be identical to today's.
- [controller.ts](../../src/things/player-controller/controller.ts): add `hurry(owner, reader)`, which accepts only this item's ID, throws on a second reader and returns a removal function. `stage` calls `this.profiles.read(part, revision)` once per step, and `this.intent` (right, forward, run) is available there. Apply the factor to the returned `walk` at that line, on a copy because the profile is frozen, and clamp it to 1 to 1.15. Skip it when `intent.run` is true, when the deflection is below 0.95, or when the result carries a coating's `cap`. A throwing or non-finite reader counts as 1 and is reported once.
- [requests.ts](../../src/things/player-controller/requests.ts) does not change. `Profiles.read` never sees the input, `Profiles.bind` accepts only locomotion-gaits, `Profiles.apply` accepts only the two coating owners, and `Profiles.clear` runs on reset and in the air. The reader therefore belongs to the controller and must survive that clearing.
- [main.ts](../../src/main.ts): a `weatherBodyQA` getter beside `environmentQA`, `windQA` and `comfortQA`.
- The feature catalogue needs no edit. The build generates it from the folders in `src/things`, through `tools/things/feature-modules/catalog.mjs`.

New code goes in `src/things/weather-body-responses/`, tools in `tools/things/weather-body-responses/`. No asset folder is needed.

**Test service.** `walk.weatherBodyQA`, available only on a local `?qa` page, has `stage(case)`, `state()`, `trace()` and `reset()`. A case sets clothing band, hood, umbrella `none`, `folded` or `open`, held items, draws, breath phase and a `shade` override. `trace` lists events with game time, bone angles and weights. An unknown field or value in a case throws. Each milestone adds the fields its own checks use: milestone 1 delivers the service with `band` and `hideOthers`, milestone 2 the breath phase and held cups, milestone 3 the umbrella and `ceiling`, milestone 4 the hood, manual hood change and `shade`, milestone 5 `people` and milestone 6 `detail`.

- `people` takes up to six numeric IDs from `crowd.selected`, with a position, heading and draw for each. It holds them there after every crowd step, because the crowd sets its people's positions on each frame. An ID that is not selected throws.
- `detail` forces the residents' near or far flag. No control for that exists today.
- `schedule` is a list of `[tick, change]` rows, delivered in milestone 1. A change can replace the test's whole weather pin set, set the player's heading, or change any field of the case. The item applies it in `update`, counting ticks from the fixture's ready point. A harness fixture is applied only once, before the first tick, so without this list a case could not start rain at 2.0 s.

The same stage function is registered with `registerCapture('weather-body-responses', adapter)`, so a harness case can name it as a fixture. Staged state and weather pins do not survive a reload, so stage again after one.

**Tests.** Add `tests/weather-body-responses.test.mjs` for the formulas, the state table and the bias cleanup. Keep `tests/wind-field.test.mjs`, `tests/environment-state.test.mjs`, `tests/temperature-and-comfort.test.mjs` and `tests/feature-modules.test.mjs` passing without edits. The bias and speed hooks also touch the ground covered by `tools/things/character-animation/court.mjs` and `tools/things/player-controller/check.mjs`, so run those too.

## Coverage

This applies to the player everywhere on the map, in every season and interior, and to every resident in `crowd.selected`, who all share the skeleton. The current street data covers part of Waterloo and no street in Kitchener. The same rules apply in Kitchener when its streets are published. There are no placed objects and no location list. The rules read weather and shelter at a point, so new streets and buildings work without edits. The last milestone checks an open plaza, a covered canopy, a bus shelter and a heated interior.

Residents drawn by a future far-crowd system without a skeleton need the hunch and pocket poses in its baked set. That system owns the baking, and `pose` gives it the angles.

## Art direction

The body stays natural and slightly understated. Compare with the approved adult in [Art Reference Set](art-reference-set.md) once its decision record exists. No approval was found in this source, so `student.glb` is an interim calibration only.

- **Breath** is a soft round puff without an outline, lit by the sky and sun colours that [vapour.ts](../../src/vapour.ts) uses. It is thin enough to see a face through. Draw it in the shader with no texture.
- **Inverted canopy.** Use the umbrella owner's canopy. Scale its height about the crown from 1 to −0.78, so the rim moves from 0.18 m below the crown to 0.14 m above. Narrow the radius to 90% halfway through the flip. Draw both sides of the cloth.
- **Pockets.** No fingers may show through the cloth. If the outfit has no opening, the hand rests flat on the hip front.

**Budget.** These limits are chosen and nothing here has been timed. At most 64 people have breath at once, nearest first: 64 × 4 puffs × 2 triangles = 512 triangles in one draw, 0 MB of textures. Today the crowd draws at most 43 residents, or 26 on mobile, so with the player the present worst case is 44 × 8 = 352 triangles. The rest is room for a larger crowd. Four puffs is the most one person can have, because even at 2.9 radians per second a breath lasts 2.17 s, and the last puff dies 0.81 + 1.2 = 2.01 s after the first appears. The umbrella adds no triangles beyond its owner's 6,000.

**Distance.** There is no simplified version. At 960 × 540 with the 56° lens of the fixed harness cameras, one metre covers 508 / distance pixels, so a 0.13 m puff is still 2.6 pixels in radius at 25 m. The player camera is 55° outdoors, and 1.02 times as large. Draw puffs for every selected resident. The crowd selects people up to 107 m away, or 78 m on mobile, and at 107 m the radius is 0.62 pixel. Bias runs on every resident pose that is evaluated, near or far.

## Milestones

```json
[
  {"title": "The student hunches and hurries in rain and wind", "goal": "The player bows, leans and walks slightly faster in exposed rain, wind and cold, straightens under cover, and never loses speed, input or an action to it."},
  {"title": "Cold days show in hands, breath and shivering", "goal": "The player's free hands go to pockets, breath clouds follow the chest and the wind, and thin clothes bring on shivering in bursts with a cold signal for the readouts."},
  {"title": "Wind fights an open umbrella and can turn it inside out", "goal": "An open umbrella leans, shakes and inverts by wind speed and facing, loses its cover, and comes back when the player faces the wind or folds it."},
  {"title": "Hoods go up in rain and hands shade eyes from the sun", "goal": "The automatic hood works with a test coat and the player's own choice wins, and low sun, snow glare and stepping outside bring a bow, a squint value and a raised hand."},
  {"title": "Residents share the same weather poses", "goal": "Drawn residents hunch, pocket their hands, breathe and bow from the shared poses, and leave those poses to weather-reactions when the game starts with it installed."},
  {"title": "Weather responses across the whole city", "goal": "The responses are right in open, covered and indoor places across the published map, look the same at every distance and stay inside the frame budget."}
]
```

## Acceptance checks

None of these checks has been run. They were worked out from the code, the data and the formulas above. Run them in Chrome at 960 × 540, scale 1, seed 17, at 60 steps per second. Positions are metres east and south. Yaw and pitch are radians, yaw 0 faces north, and positive pitch looks down. "Ground" is the terrain height at the point.

| Pose | East, south | Height | Yaw, pitch |
|---|---|---|---|
| S player | 70.737, −290.666 | ground | 1.055, 0.12, following camera |
| S side | 71.970, −292.841 | ground + 1.5 | 2.626, 0 |
| S wide | 75.409, −304.310 | ground + 8 | 2.812, 0.45 |
| S walk | 56.260, −307.289 | ground | −2.489, 0.12, following camera |
| E player | 165.012, −371.311 | ground | 1.705, 0.16, following camera |
| E side | 164.677, −373.789 | ground + 1.5 | 3.276, 0 |
| E wide | 155.13, −369.73 | ground + 6 | −1.412, 0.46 |

S is the sidewalk at the Davis Centre bus shelter on Ring Road, and E is the plaza west of Engineering 7. Side and wide are fixed 56° cameras. By map data none of these points is inside a building or a tree, and no building crosses the wide views. A bus sign post stands at (68.40, −293.78) and a bin at (60.81, −297.56), both beside the walking line from S walk. Nobody has looked at these views in the game. Confirm that nothing blocks them, and move the camera, not the player, if something does. A harness camera needs an absolute height, so read the terrain height once and write the sum into the case.

**How to run them.** Checks 1 to 15 are capture-harness cases. The case field `when` sets the game's date and clock, for example `2026-10-06T12:00:00-04:00`, and `seed` sets the random numbers. Replacing `Date.now` sets neither. Use `sky` Clear, name `weather-body-responses` under `fixtures`, and change weather through its `schedule`. At 60 ticks a second, 2.0 s is tick 120. The harness replaces the page's clock and `performance`, so check 16, which measures time, runs on a normal `?qa` page. The stick part of check 2 and the present-build comparison in check 3 also run there, stepped with `walk.freeze(true)` and `walk.step(1/60)`.

Unless stated: 12:00 on 6 October 2026, `celsius` 9, `humidityPct` 60, wind 0, `precipitation` none, clothing light, no umbrella, no hood, other people and vehicles hidden. `hideOthers` in the staged case hides the other people and vehicles. The schedule calls environment-state's `replacePins('weather-body-test', {...})`, and on a normal page `walk.environmentQA` offers the same call. Every call replaces the whole set, so repeat the values that stay. Always pin `precipitation` with `rateMmH`. Clear the pins at the end. Pinned wind has no gusts. At S, wind from the front at speed w is `windEast` 0.870 w and `windSouth` 0.493 w, and wind from behind has both signs reversed. Read inputs may lag a pin by 0.25 s, and the ranges include that.

1. **Milestone 1, normal, side and wide.** At S, standing, pin rain at 7.6 mm/h at 2.0 s. By 3.9 s H is 1, the chest has moved 6° ± 0.3° and the head 10° ± 0.5° from the same frame of a dry run. Repeat at 3.68 mm/h: H is 0.48, the chest 2.9° and the head 4.8°. Repeat dry with wind 14 m/s from the front: H is 1 and the chest is 6 + 5 = 11° forward.
2. **Milestone 1, normal and wide.** At S walk, hold W for 8 s in 3.68 mm/h rain, then release. Speed settles at 1.93 × 1.15 = 2.22 m/s ± 1%. It reaches zero within 0.20 s ± one step of the release, after 0.222 m ± 0.02 m. Holding Shift and W gives exactly the dry run speed. On a normal page, `walk.controllerTest.signal(0.80)` holds the stick at 0.80 and gives exactly the dry 0.80 × 1.93 = 1.54 m/s.
3. **Milestone 1, edge, normal and wide.** At S walk, hold W with 0.19 mm/h pinned: no hurry. Repeat at 0.21 mm/h: the factor becomes 1.15. In a separate case start the player inside the shelter at (62.734, −294.616) in 7.6 mm/h: the exposure is `covered`, so H is 0 and `current().hurry` is 1. In full hunch at S, press jump and attack in separate cases: each starts on the same step as in a dry run. Before this milestone's first change, record the bone matrices of the player over 10 s of standing, walking and running. With no bias registered, the finished milestone gives the same matrices exactly.
4. **Milestone 2, normal, side and wide.** At S, `celsius` −10, `humidityPct` 70, breath phase staged at 0 and the player's own rate of 2.4. B is 1. The first exhale starts at 1.571 / 2.4 = 0.65 s and the next 6.283 / 2.4 = 2.62 s later, with 4 puffs each, 0.327 s apart. In still air each puff ends 0.37 m ± 0.03 m from the mouth. With wind at 5 m/s from the front, puffs pass behind the head and never move upwind for more than 0.3 s. Both hands are in the pockets by 3.0 + 0.6 + 0.25 = 3.85 s, with no finger visible through the cloth from the side.
5. **Milestone 2, normal and side.** At S, `celsius` −20, wind 0. S is clamp((15 + 20 − 10) / 20) = 1. `cold` comes at 7.5 to 7.8 s and the shown value is 1 at 30.0 to 30.3 s. In the next 60 s there are 8 bursts, and the chest peaks at 0.6° ± 0.1°. The camera and feet do not move more than in a run with shivering off. Set `celsius` to 20: `cold` clears after 0.85 × 20 = 17.0 s, within 0.3 s.
6. **Milestone 2, edge, normal and wide.** At S, pin 7 °C and 80%: no puffs. Pin 5 °C and 80%: B is 0.09 ± 0.01. Stage a parka at −20 °C: the shiver is 0. With hands in pockets, attack: the arm leaves on the action's first frame and the contact time is unchanged. Two staged coffees keep both hands out.
7. **Milestone 3, normal, side and wide.** At S, stage an open umbrella in 3.68 mm/h rain with wind 8 m/s from the front. The canopy leans 25 × 8 / 10.8 = 18.5° ± 1° into the wind, the holding hand stays within 0.005 m of its grip, and H is only the wind part, (8 − 6) / 8 = 0.25. Raise the wind to 13 m/s for 10 s: it leans 25° and does not invert. Raise it from 8 to 15 m/s: Vs passes 14 after 0.29 s, so `inverted` starts at 0.59 s and the flip ends at 0.74 s, each within 0.05 s. `current().umbrella.covers` becomes false on the `inverted` frame. Today's staged umbrella uses one hand. If held-item-use is installed, require the same 0.005 m of both hands.
8. **Milestone 3, edge, normal and wide.** At S with an open umbrella, wind from behind at 10.5 m/s for 10 s: it holds. From 8 to 12 m/s: Vs passes 11 after 0.21 s, `inverted` starts at 0.51 s. Turn the player to face the wind: `righted` comes 0.70 s ± 0.05 s after |β| falls to 60°. Invert again and fold it: the wind stops acting at 0.35 s, it is folded at 0.83 s, and opening it again gives a sound umbrella. Until held-item-use exists, the schedule sets the umbrella to `folded` and `open`, and the test stage plays that spec's times. When it exists, use a real left click. With the case field `ceiling`, which adds a temporary solid slab, put a ceiling 0.05 m above the canopy: no lean or flip crosses it. Through all of this the player's position moves by 0 m without input.
9. **Milestone 4, normal, side and wide.** At S with a hooded coat staged through the test provider of this milestone, which keeps a hood state but shows no cloth, start 3.68 mm/h rain at tick 0. `hood-raised` comes at 2.0 + 0.8 = 2.8 to 3.05 s. H is then 0.24 and the hurry ends. Repeat with an umbrella open: no hood. Cancel the gesture with an attack at 2.4 s: the hood stays down and retries.
10. **Milestone 4, normal, side and wide.** At E with `when` set to `2027-03-20T18:45:00-04:00`, `cloud` 0, with the `shade` override set to unshaded. The sun is 8.09° high at yaw 1.705. Facing it, θ is 8.09° and g is 1: the head bows 6° ± 0.3°, and `shade-start` comes at 1.0 to 1.3 s with the palm edge at the brow by 1.8 s. At 15° to one side θ is 17.0° and g is 0.55, so the hand still rises. At 20°, θ is 21.5° and g is 0.14: no bow and no hand.
11. **Milestone 4, edge, normal and wide.** Repeat check 10 with `cloud` 0.61, then with the override set to shaded, then holding two items. The first two give g = 0. The third gives a bow and no hand. Lower the hood through the manual hood change of the test provider: it stays down in rain until the staged exposure has gone to inside and back out. Clear the shade override and run the real sun line at E. By map data Engineering 5 begins 17 m from E towards the sun and is 22.18 m tall, so expect g = 0 and no hand. If the line reports sun, list what it passed and compare it with a still from E looking at yaw 1.705.
12. **Milestone 5, normal and wide.** At S, wait until `crowd.selected` holds at least six people. Stage the first six by numeric ID along the sidewalk, 1.5 m apart on the line from S towards S walk, with draws 0, 0.2, 0.4, 0.6, 0.8 and 0.99. Then pin −10 °C and 7.6 mm/h. Their delays are 0.80, 1.84, 2.88, 3.92, 4.96 and 5.95 s, each within 0.5 s, and all reach H = 1. All six show breath with different phases. In a second case leave the crowd unstaged and compare it with the item off at the same seed: every selected person's position is the same at each tick for 20 s, so speeds and routes do not change.
13. **Milestone 5, edge, normal and wide.** Start the game with a test catalogue entry named `weather-reactions`, because the catalogue cannot change during a session. The entry is a test-only feature built by the check and never shipped. Stage the six as in check 12: this item writes no hunch, lean, bow, pocket or hand on any of them, and breath still shows. In a normal start, bring the six to full hunch: no bone turns more than 2° in one frame because of this item, and each person has exactly one bias. Knock one down: its body is `controlled`, so only breath continues. Travel to E so that all six are deselected: their bias, layer and puff counts return to zero.
14. **Milestone 6, normal and wide.** At −10 °C with 7.6 mm/h pinned, visit E, the covered canopy point (160.982, −378.752), the shelter in check 3, the inside of Engineering 5 with the pose at (152.2, −317.2) and the case field `level` set to `1`, and the south end of King Street North at (1581.51, 535.82). If the harness reports that level as unresolved, use another building with a layout and record it. Today's street data holds no street in Kitchener, so list Kitchener as not available. Once streets there are published, repeat on one and record the position. The open places give H = 1. The covered ones give a rain part of 0 and a cold part of 0.33. The interior has no hunch or breath within 2 s and no shiver within 20 s, although the pinned city temperature is still −10 °C, because of the indoor rule.
15. **Milestone 6, detail, normal and wide.** At S and E, freeze a frame at −10 °C with every resident the crowd selected there, at most 43, and record the number. Capture it with the residents' `detail` flag forced on, then forced off, once with this item running and once with it stopped. The bias angles and puffs from this item are identical in both. No pixel differs by more than 8 of 255 beyond the difference already there with the item stopped. Repeat with one staged resident at 18, 20, 60 and 105 m, which lie on both sides of the crowd's own 19 m limit and just inside its 107 m range.
16. **Milestone 6, performance, normal and wide.** On a normal local `?qa` page, not a frozen capture, first record the frame time with this item off, at S with every selected resident at −10 °C, and give their number. Then turn it on with the player's umbrella open in 8 m/s wind. Over 60 s after a 10 s warm-up, it adds at most 0.20 ms on average and 0.60 ms at the 99th percentile, one draw and 512 triangles. These time limits are chosen shares of a 16.7 ms frame and have not been measured. If the off run varies by more than these limits between two repeats, lengthen both runs until it does not. After 20 cycles of `walk.things.stop()` and `walk.things.restart()`, which restart every feature, counts of layers, listeners, biases and speed readers equal the starting values.

## Out of scope

- Which residents carry umbrellas, run, shelter or shade themselves, and when: weather-reactions.
- Opening, folding, carrying and choosing the umbrella: held-item-use. Broken or lost umbrellas are not planned.
- Warmth, slowdown and harm from cold or heat, and sweating: body-temperature.
- Wet clothes and hair: wetness-dirt-and-washing. Slipping: ice-and-black-ice and stumble-and-balance.
- Leaning, fidgets and rubbing hands: lean-and-idle. Red cheeks: body-states.
- Eyelids and expressions: facial-expression-and-speech. Lens flare and glare on the screen: sun-glare-and-god-rays.
- Breath from animals, and steam from vents, exhaust and roads: steam-and-breath.
- Sounds of shivering, rain on cloth and a snapping canopy: player-voice-efforts and weather-audio.
