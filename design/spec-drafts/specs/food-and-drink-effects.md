# What food and drink do to the player

## Summary

Every bite and sip the player finishes has a short, visible result, and nothing ever has to be eaten or drunk to stay well. A meal restores 40 health at 4 health per second, a snack about 10, and food eaten at full health stays ready for two minutes to heal the player in the next fight. Coffee and energy drinks give back stamina at once, halve the cost of running for up to 90 seconds and end in a small dip that only slows recovery. Beer and cider make the player tipsy, drunk and very drunk within a minute and wear off within nine minutes, with a short hangover that water shortens. Cannabis makes the player high through the same service, ready for the item that sells it. The health meter, the condition strip and the player's posture show each effect, and the state survives a reload and a time skip.

## References

No video was played for this spec. Timings marked "counted" come from animated GIFs, decoded frame by frame with their stored delays. Everything else comes from text.

| Source | Date | What it shows | What to take |
| --- | --- | --- | --- |
| [Fortnite, drinking a potion](https://tenor.com/view/fortnite-fortnite-drink-video-game-drink-potion-gif-17417899) | clip posted 6 June 2020, read 24 December 2026 | Counted: 107 frames at 50 ms, 20 frames per second. Hands rise at frame 33 (1.65 s), bottle at the mouth at 38 (1.90 s), drink ends at 86 (4.30 s), body lights up at 87 (4.35 s) and still fades at the last frame, 106 (5.30 s). | The result appears 0.05 s after the drink ends, and the signal lasts about 1 s. Do not take the glow. |
| [Red Dead Redemption 2, coffee mug](https://tenor.com/view/cowboy-red-dead-redemption2-arthur-morgan-drink-up-coffee-gif-21648263) | clip posted 21 May 2021, read 24 December 2026 | Counted: 66 frames at 50 ms. The mug comes down from frame 28 (1.40 s) to 36 (1.80 s). The head drops between frames 47 and 52 (2.35 to 2.60 s). | Small head and chest movements of about 0.25 s after the drink carry the feeling. |
| [Fortnite wiki, Slurp Juice](https://fortnite.weirdgloop.org/w/Slurp_Juice) | patch notes to v44.10, read 24 December 2026 | 2 health per tick, 80 in all, over 20 s. It takes 2 s to drink. | 80 ÷ 20 = 4 health per second, in ticks of 2 every 0.5 s. This is the healing rate used here. |
| [Fortnite wiki, Slap Juice](https://fortnite.weirdgloop.org/w/Slap_Juice) | patch notes to v44.10, read 24 December 2026 | Restores 100 energy at once and gives a stamina effect for 50 s. A second one resets the timer. | Stamina back at once, followed by a timed effect that another drink extends. |
| [Epic, Slap items](https://dev.epicgames.com/documentation/en-us/fortnite/using-slap-items-in-fortnite-creative) | undated, read 24 December 2026 | Slap Berry gives unlimited energy for 20 s, Slap Juice for 40 s. | One small item is worth about 20 s and a full drink 40 s or more. |
| [GTAForums, snacks and health](https://gtaforums.com/topic/787754-do-all-snacks-regenerate-health/) | seen only as a search summary, 24 December 2026 | Players report that each snack restores its own fixed amount of health. | Different foods restore different amounts. |
| [GTAForums, how long intoxication lasts](https://gtaforums.com/topic/717119-is-it-just-me-or-does-intoxication-last-way-longer-now/) | seen only as a search summary, 24 December 2026 | Players describe GTA Online drunkenness as lasting from about 30 s to 2 or 3 minutes. | Drunkenness is counted in minutes and not in hours. |
| [Canada's Guidance on Alcohol and Health](https://www.ccsa.ca/sites/default/files/2023-01/CCSA_Canadas_Guidance_on_Alcohol_and_Health_Final_Report_en.pdf) | January 2023 | A Canadian standard drink is 341 ml of 5% beer, or 13.45 g of alcohol. | The unit for the player's alcohol level. |
| [ISSN position stand on caffeine](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7777221/) | January 2021 | Caffeine peaks in the blood 30 to 120 minutes after drinking, and helps endurance. | The direction only: caffeine makes running easier. The real delay is ignored. |

Project sources are the [direction](../direction.md), [damage-model](damage-model.md), [game-clock](game-clock.md), [food-and-drink-items](food-and-drink-items.md), [hud-core-readouts](hud-core-readouts.md), [intoxication-states](intoxication-states.md) and [wait-and-sleep-interface](wait-and-sleep-interface.md), and the installed code named under Interfaces. The dependency eat-and-drink has only a wishlist entry, and so do sprint-and-stamina and impairment-effects.

## Player experience

The player is at 45 health after a fight outside a shawarma shop. They click, the wrap goes to the mouth, and as the bite is swallowed the health meter appears and climbs in small steps. A row beside it says "Fed" with the health still to come. Four bites later the player walks away and the meter still rises.

Before a fight, a full-health player eats a meal. The health meter does not move, but "Fed, 40 health" stays on the strip. One second after the first punch lands, health starts to come back.

Coffee works at once. On the first swallow the head lifts and the shoulders roll back, "Caffeine" appears with its seconds running down, and running costs half as much. When the time is up the shoulders sink and the row reads "Wearing off" for 20 seconds. The player still moves exactly as fast. Only the recovery between runs is slower.

One beer makes the player tipsy: a slight sway when they stand still, and a row that says so. Two make them drunk, with the drunk icon and a clear sway. The staggering walk, soft camera and slurred speech come from impairment-effects. A few minutes later it is over. After real drunkenness the head hangs a little and "Hangover" counts down. A bottle of water takes a full minute off it.

In a good version the first response comes with the swallow, the same thing always does the same amount, every effect shows its start and end, and eating is useful while hurt, before being hurt and while moving. A bad version has one of these faults:

- A hunger, thirst or tiredness meter, or any message that tells the player to eat, drink or sleep.
- Health that jumps by 40 in one frame, or healing that forces the player to stand still.
- A coffee dip that slows the player, blocks sprinting or makes them faint.
- Drunkenness that lasts for an hour of play, or that starts while the player is only carrying a drink.
- A glowing body, particles, blur, floating text or a screen tint.
- Two healings for one bite, because the old code and the new code both answered it.

This item adds no button, press or wait. The player eats and drinks with the controls that eat-and-drink defines.

## Behaviour and numbers

### Words and units

- **HP** is a point of the damage model. The player has 100.
- **Points** are hundredths of the full stamina meter.
- **Drinks** are Canadian standard drinks of 13.45 g of alcohol.
- **Commit** is the instant at which a bite or sip is really taken. Food-and-drink-items publishes a `portion` event with a dose at that instant.
- **Effect time** is a millisecond counter that this item keeps and saves. All times below use it. It rises by `dt × 1000` in each call of the feature's `update({dt})`, which does not run while the game is paused, and by `reached − old` for each clock skip, as Time skips states. It must not read `clock.now()`: `begin()` in `src/things/game-clock/live.ts` stops the game clock while the player has chosen a fixed time of day, and in every `?qa` or capture run that sets the minute.

### What each kind does

The recipe's `effect` in `src/things/food-and-drink-items/catalogue.ts` decides the kind. The counts are the output of a script run over the current catalogue of 100 recipes.

| Kind | Recipes | Effect of one portion at standard quality |
| --- | ---: | --- |
| `meal` | 32: wraps, boxes, pizza slices, sandwiches, burgers, bowls and plates | 10 HP |
| `minor`, solid | 36: sushi, salads, cones, baked goods, chips, bars, tubs, tins and produce | 5 HP |
| `minor`, drink | 17: tea, cocoa, pop, juice, milk, bubble tea and alcohol-free beer | 5 points of stamina at once, with no burst and no dip |
| `stamina` | 3: filter coffee, latte and energy drink | the caffeine effect below |
| `water` | 1: bottled water | the water effect below |
| `alcohol` | 7: four tall cans and three draft pints | the alcohol effect below |
| `none` | 4: frozen raw food | nothing, and the food item already refuses to let anyone eat it |

The sum is 32 + 36 + 17 + 3 + 1 + 7 + 4 = 100. The 5 and 10 HP come from damage-model, which also gives a drink 0 HP, so that free refills cannot heal. The minor recovery that food-and-drink-items asks for from soft drinks is stamina here. The 5 points are chosen, so that a three-sip pop returns 15 and stays well below coffee. An eight-sip carton returns 40, but takes eight presses.

The recipe decides the amount and not the old product word, so a tray of sushi is a snack of 4 × 5 = 20 HP even where the old order code calls it a meal.

Totals for a whole serving are below. Where a shop counter sells a recipe with another portion count (`legacyUnit` in the food journal), the amount per portion stays and the total follows the count.

| Serving | Portions | Total |
| --- | ---: | ---: |
| Wrap, box, sandwich, burger, bowl or plate | 4 | 40 HP |
| Pizza slice | 3 | 30 HP |
| Tub | 6 | 30 HP |
| Sushi, salad, tin or produce | 4 | 20 HP |
| Cone | 3 | 15 HP |
| Cookie, chips or bar | 2 | 10 HP |

### Quality and freshness

`dose.quality` multiplies the HP of a portion, the stamina points returned and the seconds of burst. The factors are 0.8 for `rough`, 1 for `standard` and 1.25 for `fine`, the three grades the crafting system uses. An unknown word counts as 1. The factors are chosen. A fine meal gives 4 × 12.5 = 50 HP at the same rate. Quality never changes alcohol, cannabis or water. A `fading` serving has the full effect, as food-and-drink-items specifies. Spent and recalled food cannot be eaten.

### Healing over a few seconds

Each solid portion adds its HP to a **reserve**. The reserve pays out 2 HP every 500 ms, the rate of Slurp Juice, until it is empty or the player has 100 HP.

- The first payment happens in the same update as the commit, when no payment is already scheduled. A snack portion pays 2, 2 and 1 HP at 0, 0.5 and 1.0 s. A meal portion pays five times 2 HP, at 0, 0.5, 1.0, 1.5 and 2.0 s.
- A further portion adds to the reserve and leaves the payment schedule alone. Eating faster never heals faster. Four meal portions 2.0 s apart pay their 40 HP in 20 payments, from 0 to 9.5 s.
- The reserve is kept in thousandths of an HP. A payment takes the smaller of 2 HP and the whole HP available. A remainder below 1 HP waits for the next portion or for the expiry.
- The reserve holds at most 60 HP, chosen so that a standard meal and half of another fit. Anything above that is lost. A full reserve pays 60 HP in 30 payments, over 14.5 s.
- At 100 HP nothing is paid and the reserve waits. At 99 HP it pays 1 HP and keeps the rest. It expires 120 s after the last portion or the last payment, whichever is later. The 120 s are chosen as enough to walk from a counter to a fight.
- When the player loses health, the next payment is at least 1.0 s after that loss, chosen so that every hit can be seen on the meter.
- Reaching 0 HP empties the reserve. Food never wakes anyone, as damage-model states.
- The damage model's own slow recovery, 1 HP per 0.5 s up to 50 HP after 5.5 s without a hit, continues separately. Below 50 HP the fastest possible rate is therefore 4 + 2 = 6 HP per second, and above it 4.

### Caffeine

| Drink | Points returned per sip | Burst added per sip | Full serving | Dip after a full serving |
| --- | ---: | ---: | --- | ---: |
| Filter coffee, `coffee-1` | 20 | 20 s | 60 points, 60 s | 20 s |
| Latte, `coffee-2` | 15 | 15 s | 45 points, 45 s | 15 s |
| Energy drink, `short-3` | 30 | 30 s | 90 points, 90 s | 30 s |

The values are chosen. One sip of coffee is worth one Slap Berry (20 s). Another recipe with the `stamina` effect uses the filter coffee row. `dose.caffeineMg` is null for every recipe today. When a recipe supplies it, each sip gives `clamp(mg ÷ 5, 5, 30)` seconds and the same number of points, where `mg` is the caffeine in that sip.

- Points return at the commit.
- The burst ends at `max(now, end) + added`, and never later than 90 s from now.
- During the burst every stamina cost is multiplied by 0.5, and recovery by 2. Both are chosen.
- A third of the burst time really added is owed as a dip, with at most 30 s owed. The dip starts when the burst ends. If more caffeine is drunk during a dip, the rest of the dip is owed again, the burst starts, and the total owed stays at 30 s or less.
- During the dip, stamina recovery is multiplied by 0.75. Costs, the size of the meter and all movement speeds stay the same. The dip never takes stamina away.

**Until sprint-and-stamina exists**, the only stamina in the game is `Recovery.effort` in `src/recovery.ts`. It rises by 1 per second while the player's real speed is above 3 m/s, falls by 2 per second otherwise, gives a warning at 60 and starts the exhaustion episode at 90. It does not change at all during an eating or other `life.motion`, while seated, in the air, swimming, in a car, in custody, with the phone open or during another health episode. This item never writes it from outside. `Recovery` gets two small additions, specified under Interfaces, and applies the factors itself:

| State | Change while running | Change otherwise |
| --- | ---: | ---: |
| No effect | +1 per second | −2 per second |
| Burst | +0.5 per second | −4 per second |
| Dip | +1 per second | −1.5 per second |
| Hangover | +1 per second | −1.6 per second |

One point is 0.9 effort. A player with an effort of 60 can run for 30 s before exhaustion. After a whole filter coffee the effort is 60 − 60 × 0.9 = 6. The burst lets it rise to 6 + 60 × 0.5 = 36, and the remaining 54 take 54 s, because the dip leaves costs alone. That is 114 s instead of 30 s.

### Alcohol

The player's alcohol is a **stomach** amount and a **level**, both in drinks.

1. A sip adds `ml × abv ÷ 100 × 0.789 ÷ 13.45 ÷ portions` drinks to the stomach. `dose.ml` is the volume of the whole serving, so it is divided by the dose's denominator. 0.789 g/ml is the density of alcohol.
2. Strength comes from `dose.abv` in percent. While that is null, use the strengths of intoxication-states: 5.0% for `tall-1`, `tall-3` and `pint-2`, 5.5% for `tall-2` and `tall-4`, 4.0% for `pint-1`, 4.2% for `pint-3`, and 5.0% for any other drink.
3. The stomach passes 0.1 drinks per second into the level. The level falls by 1 drink per 90 s, which is 0.0111 per second, whenever it is above 0. While the stomach is filling the level, the net rise is 0.0889 per second.
4. Stomach and level together never exceed 6 drinks. Anything above that is lost.

The rates are chosen for short effects. A lager holds 473 × 0.05 × 0.789 ÷ 13.45 = 1.387 drinks, or 0.347 per sip, and an amber pint holds 1.666.

| State | Level in drinks |
| --- | --- |
| Sober | below 0.5 |
| Tipsy | 0.5 up to 2 |
| Drunk | 2 up to 4 |
| Very drunk | 4 up to 6 |

This is how the states follow when the whole amount is in the stomach at 0 s. Sipping spreads the start by a few seconds.

| Taken | Highest level | Tipsy from and to | Drunk from and to | Very drunk from and to | Sober at | Hangover |
| --- | ---: | --- | --- | --- | ---: | ---: |
| 1 lager, 1.387 | 1.233 | 5.6 to 79.9 s | never | never | 125 s | none |
| 2 lagers, 2.775 | 2.466 | 5.6 to 204.7 s | 22.5 to 69.7 s | never | 250 s | 74 s |
| 3 amber pints, 4.998 | 4.443 | 5.6 to 404.8 s | 22.5 to 269.8 s | 45.0 to 89.8 s | 450 s | 133 s |
| The limit, 6 | 5.333 | 5.6 to 495 s | 22.5 to 360 s | 45.0 to 180 s | 540 s | 160 s |

"Sober at" is the instant the level reaches 0. To prevent flicker, a state is left only when the level is 0.05 below its lower limit, so the display leaves each state 0.05 × 90 = 4.5 s after the time in the table. The thresholds are chosen so that one can is harmless, two are drunk, and three are very drunk only with strong drinks.

Alcohol never costs health or consciousness and gives no advantage. Age checks belong to alcohol-cannabis-and-age-rules.

### Hangover and water

A hangover starts when the level reaches 0 after a highest level of at least 2. It lasts `60 + 30 × (highest − 2)` seconds, which is 60 s at 2 and 160 s at the highest possible level of 5.333. These numbers are chosen. The highest level is then cleared.

During a hangover, stamina recovery is multiplied by 0.8 and the player's head hangs slightly when standing. Nothing else changes.

Each portion of water takes 20 s off the hangover, so a three-sip bottle takes off 60 s. Water drunk while the level or the stomach is above 0 is saved, up to 60 s, and is subtracted when the hangover starts. Water never makes the player sober sooner. Saved water is cleared when the hangover starts, or when the level reaches 0 without one. Water drunk at any other time has no effect and shows no row.

If the player drinks alcohol during a hangover, the hangover is hidden and its remaining time is kept. When the level is 0 again, the longer of the kept time and the new hangover starts, so beer never clears a hangover.

### Cannabis

No installed item supplies cannabis today. This item provides the intake, level and display. Liquor-beer-and-cannabis-stores and party items bring the product.

Cannabis has a level from 0 to 1 and a waiting amount. An intake names its kind and an amount between 0.05 and 1. One shared puff is 0.1, a strong session alone is 1.

- **Smoked** cannabis passes 0.05 per second into the level, starting at once.
- **Eaten** cannabis waits 45 s and then passes 0.02 per second into the level.
- The level falls by 1 per 240 s, which is 0.00417 per second.
- Level and waiting amounts together never exceed 1. Anything above that is lost.
- The player is **high** from 0.15 and **very high** from 0.6. A state is left 0.02 below its limit.

The rates are chosen. A smoked amount of 1 peaks at 0.917 after 20 s, is very high from 13.1 to 96 s and is gone after 240 s. An eaten amount of 1 starts after 45 s, peaks at 0.792 at 95 s, is very high from 82.9 to 141 s and is gone at 285 s.

Cannabis leaves no hangover, changes no health and no stamina, and is kept apart from alcohol.

### What shows on the strip

The rows use the `status` slot of `hud-core-readouts`, and the names and values are entries in localized-text-system. The strip shows at most two extension rows in that slot, from all features together, sorted by warning, owner and then local ID (`expand` in `strip.ts`). The local IDs below start with a number so that short notices come first, then healing. A row that does not fit is still in the Wallet's review and in `review()`.

| Row | Name, English and French | Value | Meter | Shown |
| --- | --- | --- | --- | --- |
| `3-meal` | Fed, Rassasié | "{n} health" , "{n} santé" | reserve ÷ 60 | while the reserve is at least 1 HP |
| `4-caffeine` | Caffeine, Caféine | "{n} s" in the burst, "Wearing off", "S'estompe" in the dip | time left ÷ 90 in the burst, none in the dip | during burst and dip |
| `1-alcohol` | Alcohol, Alcool | Tipsy, Éméché; Drunk, Ivre; Very drunk, Très ivre; Sober, Sobre | level ÷ 6 | for 3.2 s at each change of state |
| `2-cannabis` | Cannabis, Cannabis | High, Sous l'effet; Very high, Très sous l'effet; Worn off, Dissipé | level | for 3.2 s at each change of state |
| `5-hangover` | Hangover, Gueule de bois | "{n} s" | time left ÷ 160 | during the hangover |

The existing drunk icon is on from drunk upwards, and follows the strip's own 3.2 s rule. The HUD treats the first value of an icon as a baseline and shows nothing for it, so publish `false` at setup. After a reload while drunk the first value is `true`, and the icon stays quiet until the next change. A notice row published while the HUD is suppressed is dropped, not delayed. All rows have ordinary urgency. Seconds are rounded up. A counting row is published at most once per second and at each start, end and intake. The health meter shows itself whenever health changes. Minor drinks have no row, because their effect is instant.

### What shows on the body

The cues are small turns of the chest and head on the player's own body. They play only while the player stands: speed below 0.3 m/s, on the ground, not seated and not eating. Lasting cues fade in and out over 0.3 s. One-time cues use the times in the table. All angles are chosen, and the lengths follow the clips above.

| Cue | When | Movement |
| --- | --- | --- |
| Lift | the first sip of a burst | Chest back 5°, head up 4°, rising for 0.25 s, held for 0.35 s and returning over 0.4 s. In all 1.0 s, once. |
| Content | the last bite of a meal | Chest back 3° and down again over 1.2 s, once. |
| Sag | the start of the dip | Chest forward 5°, head down 6°, over 0.4 s, held for 0.4 s and back over 0.8 s. In all 1.6 s, once. |
| Sway, tipsy | while tipsy | Chest rolls ±1.5° with a period of 3.2 s. The head turns back by half as much. |
| Sway, drunk | while drunk | The same with ±3°. |
| Sway, very drunk | while very drunk | The same with ±5°. |
| Drift | while high | Head turns ±4° with a period of 8 s, and the chest leans 2° forward. When very high, ±6° and 3°. |
| Hang | during a hangover | Head down 6°, chest forward 3°, held. |

Only one cue plays at a time, in the order one-time cue, sway, drift, hang. A one-time cue that cannot start within 0.15 s of its event is dropped and is not made up later. The feet, the hips and the player's position never move, and the camera is not touched.

When impairment-effects exists it takes over sway and drift through `claimBody`. No new sound is needed.

### One timeline for a bite

Until eat-and-drink exists, the installed movement in `src/life.ts` is used. Times are from the press.

| Time | What happens | What this item does |
| --- | --- | --- |
| 0 s | The press of the use button starts the movement. Holding or releasing the button changes nothing. | nothing |
| 0.57 s | The food reaches the mouth and the sound plays. | nothing |
| up to 1.48 s | A hit knocks the food out of the hand, and that, a lost grip or a car door cancels the movement. | nothing, and no part of the effect is given |
| first update after 1.48 s | The food service commits the portion and publishes the dose. | takes the dose in the same call |
| the same update, or the next one | | pays the first 2 HP or returns the points, publishes the row and starts the cue |
| at most 0.15 s after the commit | | the row and the cue can be seen |
| later | A new press can start. | the reserve and the timers go on by themselves |

The existing code ignores a second press during the movement, and this item does not buffer it. After the commit nothing can take the effect back.

## States and edge cases

### States

| Effect | States and transitions |
| --- | --- |
| Reserve | empty, paying, waiting at full health, held for 1.0 s after a hit. Empty again when paid, expired or at 0 HP. |
| Caffeine | none, burst, dip, none. More caffeine in a dip returns to the burst. |
| Alcohol | sober, tipsy, drunk, very drunk, and down through the same states. |
| Hangover | none, running, hidden while alcohol is present, running, none. |
| Cannabis | none, waiting, high, very high, and down through the same states. |

### Two effects at once

All five can be active together. Recovery factors are never multiplied together. The burst uses 2 and ignores a hangover. Outside a burst the lowest active factor applies, so a dip during a hangover uses 0.75.

### Interruptions

- **Knocked out.** The reserve and any food cue end. Caffeine, alcohol and cannabis continue to run down.
- **Custody, a car, a seat, swimming, a ladder.** The timers and payments go on. The cues stop and the rows stay.
- **Paused game.** `update` does not run, so everything stops. A fixed time of day stops nothing.
- **Exhaustion episode today.** Points still lower the effort. The existing rule, not this item, ends the episode in the next `step` with an effort of 0 while not running.
- **Travel by bus, train or the fast-travel flight.** Played frames count as frames, and a clock skip counts through its receipt.
- **Weather, season and time of day** change nothing here.

### Time skips

Subscribe with `clock.subscribe('food-and-drink-effects', listener)`. A message without `kind` is a receipt. Ignore receipts whose `owner` is `clock`, which are ordinary ticks, and those with the reason `duty`, whose time was already played frame by frame. Every other receipt with `reached > old` advances all timers by `reached − old` in one step, so an interrupted skip counts only the time it reached. The result must equal that of small steps, within 0.000001. The rise and fall are straight lines between events, so the code solves the next event time and never loops over seconds. Skipping 8 hours ends every effect, because the longest is 540 s of alcohol and 160 s of hangover, together 700 s.

During a skip the reserve adds up every 2 HP payment that falls due by the target time, limited by the reserve and by 100 − HP, and gives the sum as one payment. The food total therefore matches small steps. The damage model's own recovery does not: it advances only by `advance(dt)`, never by a skip, so below 50 HP a skip gives less than playing the same time. A skip shows no cues, and publishes each row once per receipt in its final state. A preview sends no receipt, and an earlier time sends no positive one, so the counter never goes back.

### Saving

The state is saved through the feature's own record, with `version: 1`, `scope: 'world'` and an `accepts` function on the Thing: the effect time, the reserve, the next payment and expiry, the burst end, the owed dip, the dip end, the stomach, level, highest level, saved water, hangover remaining, the cannabis level, up to 16 waiting cannabis amounts, and the keys of the last 64 doses. Cannabis intakes beyond 16 join the last one of the same kind. A complete record must stay below 8 KB, a chosen limit. `ctx.checkpoint()` is called at each intake, each change of state and each payment, never for a counting second. It writes synchronously to local storage, and saves nothing until the host is ready.

A payment has a fixed order: lower the reserve, call `ctx.checkpoint()`, then call `nourish`. The damage model writes its own record inside `nourish`. Paying first would let a crash keep the health and restore the old reserve, which heals twice.

After a reload the effects continue from the saved counter. Closing the game does not pass time. The rows are published again and one-time cues are not repeated. When `accepts` refuses a record, for example for a value outside its limits, `src/things/save-state/store.ts` logs one warning, passes no saved state and protects the old bytes. The effects then start sober and empty and work for that session, but are not saved. `save()` must always return a state that `accepts` allows.

### Failures

- **The same dose twice.** A key among the last 64 is ignored. The food journal also refuses to eat a portion twice.
- **The damage model refuses a payment** because the body changed. Read the body again and try once more. If that also fails, put the amount back into the reserve, checkpoint and try at the next payment time. The model refuses every request while it is delivering events, so never call `nourish` from a damage listener. Pay in this feature's `update` or in the clock listener.
- **Crash between two saves.** The player may lose the effect of one portion or one payment of 2 HP. They can never receive it twice.
- **Setup or update throws.** A setup error in any feature stops every feature and the map, so setup must never throw for a bad value. An error in `update` releases this feature and everything that requires it, so `update` must catch errors in rows and cues.
- **A listener fails.** This service catches it, logs it with the owner's name and runs the others. The food service swallows errors without a message, so this item's dose listener must catch and log its own.
- **The HUD or the animation refuses.** The effect goes on without that display. Refused rows are tried again at the next publication.
- **A dose arrives after the feature has stopped.** The subscription is released at stop, so it is ignored, and a restart does not ask for it.
- **An unknown recipe or a broken dose**, such as a denominator of 0 or a negative volume, gives no effect and one warning per recipe.

### Residents and animals

The food service also publishes residents' doses. This item uses only doses whose `actor` is `player`. Alcohol and cannabis taken by residents belong to intoxication-states.

## Interfaces

### What this item provides

Put the module in `src/things/food-and-drink-effects/`: `rules.ts` for the pure state and arithmetic, `thing.ts` for wiring, `cues.ts` for the body, `messages.ts` for the texts and `qa.ts` for the controls. The service `food-and-drink-effects` has these functions.

- `read()` returns frozen `{reserve, healing, caffeine: {phase: 'none'|'burst'|'dip', remaining}, alcohol: {level, stage, strength}, cannabis: {level, stage}, hangover: {remaining}, stamina: {cost, recovery}}`. Times are milliseconds. `strength` is `clamp(level ÷ 5.333, 0, 1)`. It is 0.094, 0.375 and 0.75 when tipsy, drunk and very drunk start.
- `cannabis({key, kind: 'smoked'|'eaten', amount})` returns `{accepted, reason?}`. It refuses a repeated key and an amount outside 0.05 to 1.
- `subscribe(listener)` delivers `{kind, before, after, instant}` for `intake`, `stage`, `burst`, `dip`, `hangover` and `healed`, once each and in that order within one update.
- `claimBody(owner)` hands sway and drift to that owner and returns a release. A second claim throws an error that names both owners.
- `notes(from, target)` returns the information rows that wait-and-sleep-interface shows. Each effect active at `from` and ended by `target` has a row: "The coffee will have worn off.", "You will be sober.", "The hangover will be gone." and "The high will have worn off.", each with its French text.

### What the later items use

| Item | Hook |
| --- | --- |
| `eat-and-drink` | It commits portions through the food journal, which publishes the dose, and adds no effects of its own. |
| `impairment-effects` | `read().alcohol.strength`, `read().cannabis.level`, `subscribe` and `claimBody`. It owns walking sway, stumbles, the camera, slurring and impaired driving. |
| `sprint-and-stamina` | It offers the two functions below. |
| `cooking-in-kitchens` | It sets the serving's `quality` to `rough`, `standard` or `fine`. |
| `wait-and-sleep-interface` | `registerNotes('food-and-drink-effects', service.notes)`. Whichever of the two is built later registers it. |
| `liquor-beer-and-cannabis-stores` and party items | `cannabis(...)` at the end of each puff or bite. |

### What this item uses

| Dependency | Use |
| --- | --- |
| `food-and-drink-items` | `subscribe({}, listener)`, reading events with `event === 'portion'` and `dose.actor === 'player'`, and `definition(event.key)` for `effect` and `drink`. Keep the result per key, because each call sorts the catalogue. The journal is still busy while it publishes, so the listener must not call the food service's writing functions. |
| `game-clock` | `subscribe` only, as Time skips states. Wait-and-sleep-interface expects this item's own `participate`. It is not needed, because nothing here can refuse or shorten a skip. |
| `damage-model` | `readBody('player')`, `subscribe` for losses and for 0 HP, `bindOwner` and the new `nourish` |
| `hud-core-readouts` | `attach('food-and-drink-effects', id, 'status')` and `attach('food-and-drink-effects', 'drunk', 'drunk')`, with revisions that start at 0 and only rise |
| `character-animation` | `playLayer` and `stopLayer` from `layers.ts`, with kind `personal` and a mask of only `Chest` and `Head`. The clip returns final rotations, so it turns the body's current rotation by the cue's angle. `personal` has the lowest priority, so `playLayer` can return `accepted: false` while another layer holds either bone. `stopLayer` fades in 0.1 s and a looping clip restarts its age each cycle, so drive the 0.3 s fade and the sway phase from effect time inside `sample`. |
| `localized-text-system` | the texts, spread into its `messages.ts` beside `bodyMessages`, and passed to the HUD as `text.ref(id, params)` |
| `save-state` | the feature's own record |

List `food-and-drink-items`, `game-clock`, `damage-model`, `hud-core-readouts`, `localized-text-system` and `save-state` in `requires`. Import the animation functions directly, as door-handling does.

### Changes to existing code

**`src/things/damage-model/`.** Add `nourish(amount, receipt)` to the model. It takes a whole number from 1 to 60 and raises the player's HP by it, up to 100. It uses the normal request path with the new cause `food` and a field `amount`, producer `food-and-drink-effects`, so serial numbers and body revisions still protect it. It is refused at 0 HP and in the dead state. `treat()` falls back to 5 HP for a cause it does not know, so it needs its own `food` branch that uses `amount`, and `treatments` and `validOperation` must name `food`. `validOperation` accepts `amount` only for this cause. In `batch`, skip both the test and the addition of `completed` for `food`, because that list is saved forever and a meal would add 20 entries. The producer's serial number already rejects a repeat. `complete` and its fixed amounts stay for rest, care and isolated tests.

**`life.portionTaken`.** Delete the assignment at lines 118 to 121 of `src/things/damage-model/thing.ts` and the reset at line 80. This item assigns it instead and restores the previous value at stop. The rule that prevents double healing is the second argument. It is a string. When it is defined, the food journal owned the portion and its dose has already arrived, so the call is ignored. When `receipt` is undefined, the portion was an exchange meal at Renison, which has no journal entry, and the product word decides:

| Product word | Counts as |
| --- | --- |
| `meal`, `pizza`, `burger`, `bowl`, `rocks`, `sticks`, `half` | `meal`, 10 HP |
| `snack`, `cone` | `minor` solid, 5 HP |
| `coffee` | `coffee-1` |
| `drink`, `tea` | `minor` drink, 5 points |

**`src/recovery.ts`.** Add an optional reader `strain?: () => {cost: number, recovery: number}` and use it at line 124: `dt × (running ? cost : −2 × recovery)`, with 1 and 1 when it is missing. Add `ease(points)`, which lowers `effort` by `points × 0.9` and never below 0. The clamps at 0 and 90, the warning at 60, the exhaustion episode and `limit()` stay as they are.

**When sprint-and-stamina is built**, it offers `restore(owner, points)` and `scale(owner, {cost, recovery})`, which returns a release. This item then uses these instead of `strain` and `ease`, never both. The HUD's stamina meter stays reserved for that item.

### Callers and tests to keep working

- `src/life.ts` line 150 stays the only caller of `portionTaken`, after the journal has published the dose.
- `src/things/damage-model/model.test.mjs` lines 73, 80, 102 and 207 to 209 call `complete` directly and stay valid. The test from line 307 drives `Life` through the old adapter. Move that part to this item's tests and expect the reserve instead of the instant health.
- Acceptance check 2 of damage-model gives a snack at 24 s and expects 55 HP. Its payments of 2, 2 and 1 fall at 24.0, 24.5 and 25.0 s, so the total and the final result are unchanged.
- `tests/recovery.test.mjs` line 75 has no `strain` and keeps its numbers.
- `tests/hud-core-readouts.test.mjs` publishes `drunk` with this item's name as its test owner and stays valid.

### Test controls

None of these exists today. With `?qa` on a local page, `window.foodEffectsLab` offers these controls. Milestone 1 delivers all of them except the ones marked with a later milestone. It also registers a `food-and-drink-effects` fixture with the capture harness through `registerCapture`.

- `reset()` clears all effects. At 0 HP it first calls the damage model's `complete('professional', receipt)` and advances 1.1 s, because hits are ignored for 1.0 s after waking. It then calls `complete('rest', receipt, 20160)`, which restores 100 HP and heals every wound. Receipts are new each time. It deletes any episode in `city.state.data.health` and sets the effort and the animation phase to 0.
- `hit(dose)` calls `contact('player', 'food-effects-lab', 'explicit', {dose, zone: 'systemic'})`, which leaves no wound. A dose of 30 or more also puts the player down for 2.4 s. `health(hp)`, used straight after a reset, reaches a lower health with such hits of at most 29 each and then clears the 1.0 s hold. A hit knocks held food away, so set the health before taking food.
- `serve(product)` takes a real order into the empty hand: `city.state.purchase(product, false, true)`, or `city.state.refill(true)` for `water`. Milestone 5.
- `portion(recipe, n = 1, {quality, abv, caffeineMg} = {})` sends `n` portions through the same function the food subscription calls, with new keys, all at one instant and before the first payment. The portion that reaches the recipe's count is the last bite. `repeat()` sends the last one again.
- `legacy(product, receipt)` calls `life.portionTaken`.
- `advance(seconds)` calls `walk.update(1/60)` 60 times per second passed. 250 s is 15,000 whole game updates, whose duration is not measured. `skip(seconds)` calls the game clock's `skip({owner: 'food-effects-lab', id, reason: 'test', durationMs})` with a new `id`, and repeats it for the rest when the clock reports `interrupted`, at most 64 times, a chosen limit. After that it throws.
- `read()`, `trace()` and `hud()` return the state, the events with their instants and all published rows, including rows the strip has no room for. `restored()` returns the state accepted at setup.
- `effort(value)` sets the effort. `run(seconds, running)` advances effect time and the effort rule of `Recovery` together in steps of 1/60 s, without moving the player. Milestone 2.
- `service` is the service itself.
- `cannabis(kind, amount)` calls the service. Milestone 4.
- `pose()` returns the current cue, its angles in degrees and whether the layer was accepted. Milestone 2.
- `bench(n)` runs `n` updates with every effect built so far active, with `nourish` and `checkpoint` replaced by counters, and returns the total milliseconds. It also returns the median time of 20 real payments with their writes. Milestone 1.

## Coverage

The effect follows the player, so it works in every place without data of its own. Every serving comes from food-and-drink-items, which places all shops, homes and stalls. That catalogue has 25 forms with 4 recipes each, and all 100 have a kind in the table above. The shops' stock decides how often a player meets each.

The one source outside the journal is the exchange meal at Renison, which the product words cover. A later recipe needs no change here if its `effect` is a known kind. There is one instance of the state, for the player, and no variant by location.

## Art direction

This item adds no model, texture or material. It is visible only in the condition strip and the player's posture.

- **Strip.** Use the strip's existing type, colours and meter. Add no icon and no colour.
- **Posture.** From the normal camera at 4.5 m the lift, the sag and the drunk sway must be readable without the strip. The tipsy sway may be just noticeable. The chest is about 0.6 m below the crown, so a roll of 3° moves the head by 0.6 × sin 3° = 0.031 m to each side, and 5° by 0.052 m.
- **Reference.** Compare with the default student in the idle pose, from the same camera, with no effect active.

| Budget | Limit |
| --- | --- |
| Added triangles, draw calls and texture memory | 0, 0 and 0 MB, for one player |
| Added processor time per frame, without storage writes | 0.02 ms on average, chosen and not measured |
| Payments to the damage model | 2 per second, each with two synchronous record writes. The write time is not measured. Milestone 1 measures and reports it. |
| HUD publications | 5 rows × 1 per second, and 1 at each event |
| Animation layers | 1 |
| Saved record | 8 KB |

Nothing is drawn at a reduced detail.

## Milestones

```json
[
  {"title": "Food heals over a few seconds", "goal": "Every solid bite, from the food journal or from Renison, fills a reserve that pays 2 health every half second, waits at full health, pauses after a hit and shows on the strip, with no double healing."},
  {"title": "Coffee, the burst and the dip", "goal": "Coffee, latte, energy drinks and soft drinks return stamina, halve the cost of running and end in a dip that only slows recovery, with the row, the lift and the sag visible."},
  {"title": "Drunk, hungover and helped by water", "goal": "Alcoholic sips raise the player's level through tipsy, drunk and very drunk, wear off within minutes and leave a hangover that water shortens, shown by the icon, the rows and the standing sway."},
  {"title": "Cannabis, cooking quality and time skips", "goal": "The cannabis intake makes the player high, the quality grade changes food and coffee, and skips, notes and the handover to impairment-effects work."},
  {"title": "Every serving in both cities", "goal": "All 100 recipes and the exchange meals give their stated effect in real shops, the state survives reloads anywhere on the map, and the cost stays inside the budget."}
]
```

## Acceptance checks

None of these checks was run. They were only traced through the code.

**Common setup.** Unless a check says otherwise, use a fresh local page with `?qa`, 1,440 × 900 pixels, pixel ratio 1, a vertical field of view of 55°, and the capture harness case fields `when: "2026-10-06T13:00:00-04:00"`, `sky: "Clear"` and `seed: 713`. The harness replaces the page's date, random draws and timers and pins the game clock at 13:00, which does not stop effect time. The player is the default student with empty hands. Call `walk.go(45.899, 42.648, 5.342, 0.22)`, which is 45.899 m east and 42.648 m south on the dry paving of the Arts Quad, at an elevation of 5.52955 m, with a yaw of 5.342 and a pitch of 0.22 radians. Wait for host readiness, `body.ready`, a loading opacity of 0 and no pending terrain. Remove bystanders and traffic, call `walk.freeze()`, then `foodEffectsLab.reset()`.

- **Normal view:** the following camera at 4.5 m. Its eye is first at (42.07344, 7.96796, 45.43499), given as east, height and south.
- **Wide view:** a fixed recording camera at (45.899, 17.52955, 48.648), looking at (45.899, 5.52955, 42.648). It does not change the player's aim.

Time 0 is the first lab call after the reset. Time passes only through `advance`, `run` and `skip`, or `walk.step(1/60)` when keys are used. "At 2.0 s" means the first update at or after that time. Times have a tolerance of one update, 0.017 s, and levels one of 0.002. Every lab `portion` call is itself the commit. Read rows and the icon with `hud()`. The strip on screen follows `performance.now`, which `advance` does not move, so record pictures and videos of it with the harness's own `ticks`, which move both.

1. **Milestone 1, normal view, a snack and a meal.** Call `health(60)` and `portion('bakery-1')`. Expect 62 HP at 0 s, 64 at 0.5 s, 65 at 1.0 s and still 65 at 3.0 s. Reset, call `health(50)`, and send `portion('roll-1')` at 0, 2, 4 and 6 s. Expect 50 + 9 × 2 = 68 HP at 4.0 s, 76 at 6.0 s and 50 + 20 × 2 = 90 at 9.5 s, with no single step above 2 HP. The health meter and the "Fed" row are visible within 0.15 s of the first call, and the row is gone after the last payment.

2. **Milestone 1, wide view, nothing glows.** Hide the HUD. Use two fresh harness runs, so that wind, sky and idle movement are at the same time in both. In each call `health(60)` and capture the wide view 2.0 s later. In the second run also call `portion('tub-1', 5)` straight after `health(60)`. At 2.0 s the reserve still holds 25 − 5 × 2 = 15 HP. No colour channel of any pixel may differ by more than 2 of 255 between the two images.

3. **Milestone 1, edge case, eating before a fight.** At 100 HP call `portion('takeout-1', 4)`. Expect 100 HP and a row of "40 health". Advance 30 s and call `hit(20)`. Counted from the hit, expect 80 HP until 0.98 s, 82 at 1.0 s and 80 + 10 × 2 = 100 at 5.5 s, with 40 − 20 = 20 HP left in the reserve. The rest is still there at 125.4 s and gone at 5.5 + 120 = 125.5 s. Repeat without the hit. The reserve is 40 at 119.9 s and 0 at 120.0 s.

4. **Milestone 1, edge case, the limit and the knock-out.** At 100 HP call `portion('roll-1', 7)`. The reserve is 60, not 70. Call `hit(60)` for 40 HP. Expect payments from 1.0 to 1.0 + 29 × 0.5 = 15.5 s and 40 + 60 = 100 HP at the end. The body's own recovery adds nothing, because food has brought it to 60 HP at 5.5 s, above its ceiling of 50. Reset, call `portion('roll-1', 4)` and `hit(100)`. Expect a reserve of 0 in the same update and no `food` operation in `trace()` during the next 10 s.

5. **Milestone 1, edge case, one bite heals once.** Call `health(60)`, `portion('roll-1')`, `legacy('meal', 'x')` and `repeat()` at one instant. At 5 s expect 60 + 10 = 70 HP. Reset, call `health(60)` and `legacy('meal', undefined)`, and expect 70 at 5 s. Do the same with `cone` and expect 65. A source search finds exactly one feature that assigns `life.portionTaken`, and it is this item.

6. **Milestone 2, normal view, what a coffee is worth.** Call `effort(60)` and `run(30, true)`. The effort reaches 90 at 30 s. Reset, call `effort(60)` and `portion('coffee-1', 3)`. Expect an effort of 60 − 60 × 0.9 = 6 at once and "Caffeine" with "60 s". After `run(60, true)` expect 6 + 30 = 36 and "Wearing off". After `run(54, true)` more expect 90, at 60 + 54 = 114 s. The dip has ended by then, at 60 + 20 = 80 s.

7. **Milestone 2, normal view, lift and sag.** Standing still, call `portion('coffee-1')`. `pose()` names Lift within 0.15 s. At 0.4 s it reads chest back 5° and head up 4°, each within 0.5°, and at 1.1 s both are 0. The burst ends at 20 s. At 20.6 s `pose()` names Sag with chest forward 5° and head down 6°, and at 21.8 s both are 0. In a video of the normal view with the HUD hidden, both movements can be seen, and each foot moves less than 1 mm. While W is held no cue plays, and none is made up afterwards.

8. **Milestone 2, wide view, the dip never slows the player.** Reset, hold Shift and W for 2.0 s, press Space at 1.0 s for 0.05 s, and record the position at every update. Reset, call `portion('coffee-1', 3)`, advance 61 s so that the dip is running, call `effort(0)`, return to the starting pose and give the same input. Every position differs by at most 0.01 m from the first run. Record both runs in the wide view.

9. **Milestone 2, edge case, limits and soft drinks.** Reset before each of these trials.
   - `portion('short-3', 6)` gives a burst of 90 s, not 180, and an owed dip of 90 ÷ 3 = 30 s.
   - `portion('coffee-2', 3)` gives 45 s and 15 s.
   - `effort(60)` and `portion('bottle-1', 3)` give 60 − 15 × 0.9 = 46.5, with no row and no burst.
   - `portion('coffee-1', 3)`, advance 60 s, `effort(60)` and `run(35, false)` give 60 − 20 × 1.5 − 15 × 2 = 0. At 34 s of that rest the effort is 2.
   - `portion('coffee-1', 3)`, advance 70 s and `portion('coffee-1')` give a burst of 20 s and an owed dip of 10 + 20 ÷ 3 = 16.67 s.

10. **Milestone 3, normal view, two cans.** Call `portion('tall-1', 8)`, which is 8 × 0.3468 = 2.775 drinks. Expect Tipsy at 5.6 s, Drunk with the icon at 22.5 s and a highest level of 2.775 × 0.8889 = 2.466 at 27.75 s. Expect Tipsy again at 69.7 + 4.5 = 74.2 s, Sober at 204.7 + 4.5 = 209.2 s and a level of 0 at 2.775 × 90 = 249.7 s. At that instant "Hangover" shows "74 s", from 60 + 30 × 0.466 = 73.99. HP stays 100 throughout. With `portion('tall-1', 4)` the state never reaches Drunk and no hangover follows.

11. **Milestone 3, wide view, the sway.** Call `portion('pint-2', 12)` and advance 60 s. The level is 4.443 − 10.02 ÷ 90 = 4.33, very drunk. Record 3.2 s in the wide view and then 3.2 s in the normal view with the HUD hidden. The chest roll in `pose()` reaches 5° ± 0.5° to each side once per 3.2 s. The top of the head moves 0.052 m ± 0.015 m to each side, and each foot less than 1 mm. Both videos show the sway. Hold W for 1.0 s. The sway is gone 0.3 s after the speed passes 0.3 m/s.

12. **Milestone 3, edge case, water and another beer.** Reset before each trial, and begin each except the last with `portion('tall-1', 8)`.
    - `portion('bottle-2', 3)` at 10 s leaves the times of check 10 unchanged, and the hangover starts at 74 − 60 = 14 s.
    - One water portion 10 s into the hangover changes the time left from 64 to 44 s.
    - `portion('tall-1')` 10 s into the hangover hides the row. The level is 0 again after 0.3468 × 90 = 31.2 s, and the row returns with 64 s.
    - `effort(60)` and `run(10, false)` in the hangover give 60 − 10 × 1.6 = 44.
    - Water on a sober player with no hangover changes nothing in `read()` and shows no row.

13. **Milestone 4, normal view, cannabis.** Call `cannabis('smoked', 1)`. Expect High at 0.15 ÷ 0.04583 = 3.3 s, Very high at 13.1 s, a highest level of 0.917 at 20 s and a level of 0 at 240 s. While the player stands very high, the head turns 6° ± 0.5° to each side once per 8 s. After a reset, `cannabis('eaten', 1)` leaves the level at 0 until 45 s, reaches 0.792 at 95 s and returns to 0 at 285 s. Amounts of 0.04 and 1.01 and a repeated key are refused. HP and effort never change.

14. **Milestone 4, wide view, handing over the sway.** Call `portion('pint-2', 12)`, advance 60 s and call `service.claimBody('impairment-test')`. In the wide view the sway ends within 0.3 s, while the row's state, the icon's state and `read().alcohol.strength` go on. A second claim throws an error that names both owners. After the release the sway is back within 0.3 s.

15. **Milestone 4, normal view, cooking quality.** Call `health(50)` and `portion('roll-1', 4, {quality: 'fine'})`. Expect 50 + 50 = 100 HP after 25 payments, at 12.0 s. With `rough` expect 50 + 32 = 82 HP at 7.5 s. A `fine` sip of `coffee-1` gives 25 s of burst and 25 points. A `fine` can of `tall-1` gives the same level as a standard one.

16. **Milestone 4, edge case, skipping time.** Call `health(50)`, `portion('roll-1', 4)`, `portion('coffee-1', 3)`, `portion('tall-1', 8)` and `cannabis('eaten', 1)` at one instant. In three fresh runs pass 250 s as `advance(250)`, as `advance(100)` and `advance(150)`, and as `skip(250)`. All values of `read()` agree within 0.000001 and HP is 90 in each. In a fourth run, `skip(5)` straight after the bites gives 52 + 10 × 2 = 72 HP. In a fifth, make the same five calls and `advance(60)`. `service.notes` for a target 8 hours ahead returns the coffee, sober and high rows and changes nothing. Then `skip(28800)` ends every effect, plays no cue and publishes each row at most once per clock receipt. Before the skip `hud()` lists every current row, and the strip shows at most two.

17. **Milestone 5, normal view, real servings.** Go to Lazeez, building 39606058, at 266.887924 m east and −260.069490 m south, elevation 7.755 m, yaw −1.070796 and pitch 0.12, with 960 × 540 pixels and seed 421. Enter the room as `place` in `tools/world/findings/spec-food-and-drink-items/probe.mjs` does. Food-and-drink-items' own `foodLab.stage` only shows a model that cannot be eaten, so use `serve`. Call `health(60)`, then `serve('half')`, which gives a mixed box, `takeout-3`, with four portions. Click the primary button at 1 s and 3 s. HP is 60 until the first commit, which is after 1 + 1.48 = 2.48 s, and 60 + 20 = 80 by 8 s, with two portions left. On a fresh page repeat with one click at 1 s and `hit(1)` at 2.0 s. The box falls out of the hand with all four portions, no dose is published, and HP stays at 59. On another fresh page call `portion('tall-1', 8)` and `serve('water')`, which gives `bottle-2`, and click at 1, 3 and 5 s. The saved water is 60 s. Water comes only from refill points today.

18. **Milestone 5, wide view, every recipe.** In the common setup send one portion of each of the 100 recipes, with a reset, `health(60)` and `effort(60)` before each. Read the effort at once and the rest after 5 s. Expect 32 recipes at 70 HP, 36 at 65, 17 with an effort of 60 − 5 × 0.9 = 55.5, 3 with a burst, 7 with alcohol, 1 water and 4 with no effect, together 100. Send the nine solid and three liquid product words through `legacy` and expect the table under Interfaces. Repeat `health(50)` and `portion('roll-1', 4)` at T&T, building 225058918, at 285.383091 m east and 814.278959 m south, elevation −0.613 m, yaw 0.677 and pitch 0.18, and record it with the wide camera of pose D in that `probe.mjs`, which is room-local (−14.94, 3.43, −17.80) looking at (−18.388, 1.1, −22.536) with 73°. The result is the same 90 HP at 9.5 s.

19. **Milestone 5, edge case, reload and a broken record.** At 100 HP call `portion('roll-1', 4)`, `portion('coffee-1', 3)` and `portion('tall-1', 8)`, and advance 30 s. Keep `read()`, call `walk.things.flush()`, reload the page and compare it with `restored()`. All values are equal, `hud()` holds the "Fed" and "Caffeine" rows, the drunk icon is on without a new 3.2 s display, no cue plays, and the saved record is below 8,192 bytes. Repeat at the T&T position. In a unit test of the store and this feature, load a record with an alcohol level of 9. The state is empty and sober, there is one warning, and after an intake and a checkpoint the stored bytes are still the old ones.

20. **Milestone 5, cost.** On Ralph, run `bench(10000)` five times and take the median. It is at most 10,000 × 0.02 = 200 ms. Report the median time of a real payment beside it, without a limit. In the normal view with the HUD hidden, `walk.info()` directly after `walk.render()` gives the same number of draw calls and triangles with all effects active as with none. Over 60 s with all effects active, `trace()` holds at most 2 payments in any second and `hud()` at most one counting update per row and second.

## Out of scope

| Not included | Owner |
| --- | --- |
| Buttons and movements for eating and drinking, sharing and throwing away | eat-and-drink |
| Food models, stock, portions and freshness | food-and-drink-items |
| Staggering walk, camera, slurred speech and impaired driving | impairment-effects |
| The stamina meter, its size and its growth | sprint-and-stamina |
| Drunk or high residents | intoxication-states |
| Injuries, first aid, care and waking up | damage-model and healing-and-treatment |
| Cooking and how a quality grade is earned | cooking-in-kitchens |
| Selling alcohol and cannabis, and age rules | liquor-beer-and-cannabis-stores and alcohol-cannabis-and-age-rules |
| Warmth from hot drinks | body-temperature |
| The dial for waiting and sleeping | wait-and-sleep-interface |

No item owns hunger, thirst or tiredness needs.
