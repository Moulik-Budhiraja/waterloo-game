# Eating and drinking

## Summary

The player and residents eat and drink real servings one portion at a time. A coffee is three sips, a burrito, a shawarma wrap and a can of beer are four portions each, and a slice of pizza and a can of pop are three each. The rim, straw, fork or bitten edge meets the mouth, the serving gets visibly smaller, and the actor chews or swallows while walking, standing or sitting. Every finished portion hands exactly one dose to the item that owns effects. Half-eaten food keeps its bites when it is set down, picked up, given away or thrown away. Residents can be handed any real serving by a party, bar, festival or sports item and will finish it at a believable pace.

## References

No game was run and no video was played while writing this spec. Frame counts below were made by the author of [held-item-use](held-item-use.md) on 19 December 2026 and are quoted from that spec. Web sources marked "search summary" were read only as search results on 24 December 2026.

**Counted footage, from held-item-use**

- [Red Dead Redemption 2 coffee clip](https://tenor.com/view/arthur-morgan-arthur-morgan-coffee-red-dead-redemption-2-gif-17671410240397805630), posted 27 April 2025, 34 frames at 10 fps. The base is high at frame 10, the cup is upright at the lips at frame 16 and the rim is below the chin at frame 22, so each step takes 600 ms. Take the order: the wrist rolls back first and the elbow drops second.
- [Animal Crossing sandwich clip](https://tenor.com/view/tabby-animal-crossing-new-horizons-acnh-sandwich-gif-20806013), posted 19 March 2021, 74 frames at 20 fps. The sandwich is at the side at frame 16, at the mouth at frame 20 and clear at frame 28: 200 ms in and 400 ms out. Take a quick arrival and a slower return.

**How the reference games use food**

- [GTA Online snacks](https://gamerant.com/gta-online-how-eat-snacks/) and [a player discussion of the animation](https://gamefaqs.gamespot.com/boards/733723-grand-theft-auto-online/67900928), search summaries. A snack is used directly, plays an animation and restores health. Take one press for one use, with no menu.
- [Red Dead Redemption 2 drinks discussion](https://gamefaqs.gamespot.com/boards/200179-red-dead-redemption-2/77436821) and [a coffee mod page](https://www.nexusmods.com/reddeadredemption2/mods/6289), search summaries. Drinks taken at camp or in a saloon stay in the hand and are sipped. Take the held serving that lasts several presses.

**Real people**

- [Sip volume from a cup](https://pubmed.ncbi.nlm.nih.gov/14506985/), indexed 2003, search summary: about 25 ml for men and 20 ml for women. [Natural drinking](https://pubmed.ncbi.nlm.nih.gov/18841414/), indexed 2008, search summary: a mean of 16 ml. A game portion of coffee is 330 / 3 = 110 ml, or several real sips. The player keeps that, to avoid 15 presses per cup. Residents show the small sips.
- [Chewing and food size](https://link.springer.com/article/10.1007/s12576-015-0411-6), 2015, search summary: one mouthful takes about 25 s in the laboratory. That is too long here, so the chew is shorter and marked chosen.

**This repository**, read on 24 December 2026: `src/life.ts`, `main.ts`, `connections.ts`, `city-state.ts`, `crowd.ts`, `gestures.ts` and `lazeez-food.ts`, and in `src/things/` the folders `food-and-drink-items`, `held-props-and-grips`, `interaction-arbitration`, `player-activity-state`, `feature-modules`, `damage-model`, `physics-and-ragdoll` and `capture-harness`. [food-and-drink-items](food-and-drink-items.md) is built. These specs are not: [held-item-use](held-item-use.md), [place-and-drop](place-and-drop.md), [sitting-leaning-lying-poses](sitting-leaning-lying-poses.md), [food-and-drink-effects](food-and-drink-effects.md) and [intoxication-states](intoxication-states.md). `sit-anywhere` has no spec, so its [wishlist entry](../wishlist/player-mechanics.json) is used.

## Player experience

I buy a shawarma and click. My hand comes up, my head dips to meet the end of the wrap, and when my hand comes down there is a bite gone. I chew while I keep walking. After four bites only a folded wrapper is left.

A coffee tips a little more each time as the cup empties. A can cracks and hisses on the first sip only. A pint shows its level falling. A bubble tea hardly tips, because it has a straw. A rice bowl stays at my chest while my other hand brings the fork up.

If I sit at a café table with my wrap and look at the place setting, E offers "Set down Shawarma" and puts it there with its bites showing. I can leave it and come back. Looking anywhere else, E still offers the bite. A left click always eats.

A friend usually takes my half-eaten slice and eats the rest. A stranger usually holds up a hand and says no thanks. If I look at a bin, E throws the food away.

At a party people hold cans at waist height and take small sips, and a can empties over about ten minutes.

| A good version | A bad version |
|---|---|
| The rim or cut touches the lips | The cup stops at the chin or enters the nose |
| The new bite appears hidden behind the hand and mouth | A piece pops off at the waist |
| A nearly empty cup tips more than a full one | Every drink tips by the same angle |
| Walking and looking carry on during a bite | The player stops, or the camera moves by itself |
| One press gives one bite | Holding eats everything, or two quick clicks eat twice |
| Party guests sip at different moments | Everybody lifts their cans together |

## Behaviour and numbers

### One press, one portion

This timeline belongs to [held-item-use](held-item-use.md) and is not changed here. Times are simulation seconds from the accepted press.

| Time | What happens |
|---|---|
| 0 | The press is accepted. One Activity token begins with intent `use` and subtype `eat`. The 262 Hz drink tone or 112 Hz food tone plays once |
| 0.08 | The hand starts to lift |
| 0.30 | On the first portion of a sealed serving, the opening sound plays (chosen, because the hand is then clearly rising and the mouth is not yet hiding the lid) |
| 0.57 | The serving reaches the mouth. The path is checked and `contact` is reported. This is provisional |
| 0.62 | The sip, bite or crunch sound plays (chosen, 50 ms after contact so that the sound never leads the picture) |
| 0.782 | The picture of the serving changes to the next cut or level, while the mouth covers it. This is (0.57 + 0.994) / 2 and is provisional |
| 0.994 | The serving leaves the mouth |
| 1.462 | The hand is back at its carry pose |
| 1.48 | Nothing is spent at exactly this time |
| First `Life.step` that starts later than 1.48 | The portion is committed: count, mass, cut and one dose of 1/N are published together, then the action finishes |

- **Press.** Left click on the equipped serving, or E when the consume offer is the winner, starts it. Both use the same path in `use()` in `src/main.ts`.
- **Hold and release.** Neither changes anything. A new portion needs a release and a new press.
- **Buffer.** A press during a portion is refused and is not remembered.
- **Cancel.** The hand returns over 0.10 s (new and chosen, because today `Life.step` clears the motion at once), the picture goes back to the last committed cut, and there is no dose.
- **Commit.** Only the commit changes saved state. Other items may observe `begin`, `contact`, `commit` or `miss`, and `finish`, in that order. The present resolver has two endings without a portion. When validity fails, it reports `miss` and then `finish`. When another owner ends the Activity token, as the map and standing up do, it reports `cancel` alone. Keep both.
- **Fastest rate.** With 60 updates per second the commit falls on update 90 after the press, because Life runs two half steps per update and the first late step starts at 178 / 120 = 1.483 s. The next press can be accepted on the update after a commit, so four portions commit at updates 90, 181, 272 and 363. That is 3 × 91 + 90 = 363 updates, or 6.05 s, for a four-portion wrap.

The player keeps full control of walking, running, turning and the camera. The gesture is an upper-body layer. Falling, swimming, mantling, driving, a change of room, a hit that takes over the body and custody fail `FoodItems.gesture().valid`. Opening the map cancels the token. **Space does nothing during a portion.** `can('jump')` in `player-activity-state` refuses a jump while the `eat` action runs, and `src/input.ts` drops the key, so the portion carries on. Keep that.

The game does not update while the map is open. The token ends at once, but `life.motion` and the hand stay as they were until the map closes. The next Life step then ends the portion with nothing spent, and the 0.10 s return plays from there.

### Meeting the mouth

The mouth is the `mouth` socket of the character rig, which is on `Head` at (0, 0.04, −0.105) m. Each serving already exports the socket that must meet it: `lip` on drinks, and `bite` on food, which `assembly()` moves to the top centre of the next cut. Today only the products `drink`, `coffee` and `tea` are fitted, by the `cups` map in `held-props-and-grips/orders.ts`. Every drink recipe that is not a coffee or tea is the product `drink`, so cans, pints and cartons share one lip point that is not theirs. Replace that with one family for each kind of serving, chosen from `recipe(key).form` and never from the product word. `held()` in `orders.ts` also adopts only units whose definition has `use:'life'`. Units issued through a FoodItems provider, including every lab unit, have `use:'food'` and get no fitted grip today, so accept both.

A `bite` socket moves whenever the cut changes and does not exist at 0 left. Capture the socket at the press and use it until the hand is down. Compute a full pose and pass it as `pose` to `Grips.targets`, blended with the existing lift `smooth(.08,.57,t) × smooth(1.462,.994,t)`.

In this table u is the share already consumed before this portion, (N − left) / N, from 0 to (N − 1) / N. All tilts are toward the face, in radians, and are chosen. The base values bracket the present single values of 0.776 for cups, 0.502 for food and 0.414 for cones.

| Family | Forms | Item tilt | First and last portion |
|---|---|---|---|
| Rim | coffee, pint | 0.50 + 0.40u | coffee 0.50 and 0.767, pint 0.50 and 0.80 |
| Can | short, tall | 0.45 + 0.55u | short 0.45 and 0.817, tall 0.45 and 0.863 |
| Bottle | bottle, carton | 0.40 + 0.60u | bottle 0.40 and 0.80, carton 0.40 and 0.925 |
| Straw | straw | 0.10 | 0.10 and 0.10 |
| Hand food | roll, wedge, pressed, burger, bakery, foil, bar, produce | 0.50 | 0.50 and 0.50 |
| Slice | slice | 0.30, pointed end first | 0.30 and 0.30 |
| Cone | cone | 0.414 | 0.414 and 0.414 |
| Fork | takeout, bowl, hinge, dome, tub, tin, plate | vessel stays level | 0 and 0 |

The largest result is 0.925 rad, or 53°, so no vessel is ever turned over. `frozen` recipes are raw and never reach this code.

- **Head.** The head tips back 0.171 rad for the rim, can and bottle families, forward 0.159 rad for the hand food, slice, cone and fork families, and stays level for the straw. The two sizes come from `Gestures.pose`. That branch does not run for a cup that Grips has adopted, so adopted cups have no head tip today and this item adds it.
- **Accuracy.** From 0.57 through 0.994 s, except for takeout boxes, the serving's socket is within 8 mm of the mouth socket (chosen, about the thickness of a lip). If the arm cannot reach, tip the head by up to 0.25 rad more. If the gap is still above 8 mm, log the form and gap and finish the portion normally, because fit is a picture and the path check decides the outcome.
- **Penetration.** Drink rims may enter the face by at most 3 mm and food by at most 12 mm (chosen, so that food goes between the lips but never out of the cheek).
- **Seated.** Use the same poses with the seated mouth. The path check already uses 1.04 m seated and 1.43 m standing above the player's origin.

**Fork family.** Takeout boxes keep `TakeoutBox.animate`: the left hand holds the box, and the lump of food on the fork is visible strictly between 0.118 and 0.834 s. The fork is fully raised only from 0.607 to 0.906 s, and it aims at (0, 0.079, −0.119) m on `Head`, which is 41 mm from the `mouth` socket. `tests/lazeez.test.mjs` checks that point, so takeout is measured against it and only inside that shorter time. For the other vessels the right hand keeps its Inventory grip and holds the vessel 0.30 m below the mouth and 0.24 m in front of it (chosen, so that it clears the chin and stays in the camera view). The left hand carries the fork from the vessel at 0.163 s to the mouth at 0.57 s and back by 1.376 s. The fork stands in the vessel between bites once the serving is open. If Grips says that the left hand is reserved, raise the vessel to the mouth and tip it 0.35 rad instead. The timing, portion and dose stay the same. The plate already uses two hands, one under it and one for the fork.

### What changes on the serving

- **Cut.** At 0.782 s call `model.pose(next, true, fading)` on the visible model only, where `next` is `ceil(r.count × (left − 1) / u.count)`, the conversion that `draw.ts` uses. The recipe's count and the unit's count can differ: a unit sold as the product `snack` has 2 portions, while the recipes `hinge-3`, `wedge-1`, `takeout-4` and `foil-4` have 4 cuts. `draw.ts` poses the model on each frame, so the hidden cut must be applied there and not beside it. Inventory, `life.portions` and inspection still say `left` until the commit. This hides the change behind the hand and mouth, while the food spec's rule that all public facts change together at the commit still holds.
- **Level.** In the pint, bottle and straw cup, whose contents show, the surface falls evenly from the old level to the new one between 0.57 and 0.994 s. Add `level(from,to,k)` with k from 0 to 1 to the object returned by `serving()` in `food-and-drink-items/model.ts`. It moves only the vertices of the `liquid` part. At k = 0 and k = 1 it must equal the two existing poses exactly.
- **Opening.** The first portion opens the tab, cap, lid or wrap during the lift, as FoodItems does now. A cancelled first portion closes it again, and the next attempt plays the opening sound again.
- **Crumbs.** A bite of bakery, bar, produce, burger, pressed or wedge releases 6 crumbs of 2 to 4 mm at 0.782 s. They fall under 9.81 m/s² and disappear on the ground or after 0.8 s (chosen). Drinks and fork food release none.

Masses come from `portion(net, count, left, tare)`, which rounds the remaining net down. These are printed from the current catalogue.

| Serving | Recipe | Gross grams from full to empty |
|---|---|---|
| Filter coffee | `coffee-1` | 350, 240, 130, 20 |
| Burrito | `roll-2` | 356, 271, 186, 101, 16 |
| Shawarma | `roll-1` | 356, 271, 186, 101, 16 |
| Cheese slice | `slice-1` | 150, 103, 56, 10 |
| Canned pop | `short-2` | 370, 251, 133, 15 |
| Lager, tall can | `tall-1` | 490, 371, 253, 135, 17 |
| Light lager, pint | `pint-1` | 888, 746, 604, 462, 320 |

### Chewing and swallowing

At the commit of a food portion the actor chews for 2.4 s in four cycles of 0.60 s (chosen), at strengths of 1, 0.8, 0.6 and 0.4. When [facial-expression-and-speech](facial-expression-and-speech.md) is bound, request jaw 0.35 × strength at the middle of each cycle. Until then nod the head by 0.020 × strength rad. After a drink the head lowers by 0.030 rad and returns over 0.35 s, once.

Chewing never delays a click. A new portion stops it at 0.30 s into the lift. Speech, a hit, a sprint or a phone call stops it at once. It has no effect on the dose.

### Sounds

Keep the 262 Hz and 112 Hz tones. Add recorded sounds through [sound-asset-pipeline](sound-asset-pipeline.md) and play them with the audio service's `register(owner, key, source)`, which are both built. No eating clip exists yet. Record three variants each, never the same variant twice in a row: `sip-hot`, `sip-cold`, `sip-straw`, `bite-soft`, `bite-crisp`, `fork`, `open-can`, `open-cap` and `unwrap`. That is 9 × 3 = 27 clips, each at most 0.6 s. Play them at the mouth, with a full level inside 1 m and silence beyond 8 m (chosen, because eating is a quiet sound). Crisp is for bar, foil and produce, and soft is for the rest. If a clip is missing, the tone alone plays and nothing else changes.

### The dose

Each commit by the player goes through `Journal.bite`, and each commit by a resident through the journal's `portion` operation. Both publish one `portion` notice with a dose of 1/N. The `ml` in a dose is the volume of the whole serving, so multiply it by the fraction. This item never applies health, stamina, drunkenness or a hangover. [food-and-drink-effects](food-and-drink-effects.md) owns what the player gets and [intoxication-states](intoxication-states.md) owns what a resident gets. The profile decides the kind:

| Serving | Profile | What the owner does with it |
|---|---|---|
| Burrito, shawarma, pizza | `meal` | Health |
| Pop, tea, bubble tea | `minor` | A little stamina and no health |
| Filter coffee, latte, energy drink | `stamina` | A burst of stamina and then a small dip |
| Lager, cider, ale and three of the four pints | `alcohol` | Drunk |
| Water | `water` | Clears a hangover sooner |

Four portions of 1/4 add up to exactly 1, and half of a wrap gives 1/2.

**Food already heals today.** After each portion the player commits, `Life.step` calls `life.portionTaken`, which `src/things/damage-model/thing.ts` sets. Each portion of ordinary food gives 10 HP at once, `snack` and `cone` give 5 and drinks give 0, up to the maximum. A four-portion wrap therefore gives 40 HP. Keep this call and its order, after the journal's notice, until food-and-drink-effects replaces it. Stamina, drunkenness and hangovers have no owner yet, so those doses have no visible effect. Do not add a substitute.

### After the last portion

- A plate or a pint keeps its ID and becomes `dirty`. Any other serving becomes one empty shell.
- When there is room, both go into the pack and the hand is cleared, as `Journal.finish` does now. The hand plays a 0.35 s tuck to the hip (chosen). Nothing takes a dirty vessel back yet: `tables.ts` refuses a unit with no portions left, `bins.ts` refuses plates and pints, and no dish return exists. An item that builds one takes the vessel from the pack.
- If there is no room, `finish` leaves the empty item in the hand today. Change this for the player: lay it at the feet on the nearest clear floor within 0.40 m, with the `['waste', id]` anchor that `draw.ts` already draws. `finish` is private and has a `landing` argument, but `Journal.bite` does not pass one, so add an optional `landing` to `bite`. If no floor is clear, the item stays in the hand, and a bin (for a shell) or a throw can remove it.

### Putting it down

- **Standing.** `tables.ts` stays as it is: E at a recorded place setting, within 1.2 m of the shoulder, at priority 145, keeps the item's ID, portions, sauce lines and age.
- **Seated.** Three things prevent this today, and all must change. First, remove `life.seat` from `busy()` in `tables.ts`. Second, `player-activity-state` allows a seated body `use` but not `interact` or `pickup`, so the seated offer must ask with `intent:'use'` and `context:{owner:'life'}`. Third, change its rank, as described below. When seated, measure from 0.985 m above the origin, which is the standing shoulder of 1.374 m less the seated drop of 0.389 m, and allow 0.80 m (chosen, an arm's length with a slight lean). When `rest` from the seating item is available, replace 0.389 with `hips − 0.948` as that spec says. The resolver's `project` also sweeps to the target from 1.374 m above the feet, even for a seated player, so both paths must be clear.
- **Which wins, standing.** The resolver compares rank before priority. An offer under the crosshair has rank 2, an offer near it has rank 1 and an offer with no place, such as eating, has rank 0. E therefore sets food down when the setting is anywhere within the resolver's assist area. This stays as it is.
- **Which wins, seated.** Eating and standing are continuations: rank 3, priority 240. A setting at 145 can never beat them. Give the seated setting offer `directOnly:true`, `continuation:true` and priority 245 (chosen). It then wins only while the crosshair is on the setting, and E eats everywhere else.
- Left click always eats. The movement keys and Space still stand the player up. With food in hand E never offers to stand.
- **Motion.** The transfer is immediate on the press, as it is now. The arm then follows through for 0.34 s, like the existing hand-over.
- **Anywhere else.** [place-and-drop](place-and-drop.md) owns every other surface. Until it is built, food can be put down only at place settings.
- **Coming back.** Food that was put down keeps ageing, and eating continues from the same cut. Staff will clear it after 20 minutes once place-and-drop is built.

### Sharing

**Starting the conversation.** `Life.collect` hides the keyboard offer to talk while the player holds food that can be eaten, except for the steward and a delivery customer. Today an ordinary resident can be offered food only from the pack, or by touch. Milestone 4 changes that filter so that E talks to a resident under the crosshair, within the present 3 m, while food is in the hand. Left click still eats, and so does E when nobody is under the crosshair. Only a person in `crowd.selected`, who has a numeric city ID, is not seated and is not in an encounter, can be talked to.

Sharing uses the existing "offer" choice in a conversation and gives the whole remainder. Splitting a serving in two belongs to a kitchen. Keep the existing contact: the hands meet at the first sample at or after 1.55 s, with a wrist gap below 0.055 m, a starting range of 1.12 m, a continuing range of 1.13 m, a height gap of at most 0.25 m and the 0.65 s receiving pose.

Add willingness, because at present `canShare` lets any resident with trust of zero or more accept a half-eaten sandwich. It already refuses someone who has received lunch, is the current customer or is still eating, and `food.offer` refuses stolen food and refills. Keep those rules. Ask `willing` when the choice is pressed and before `Connections` sets `exchange`, because setting it already shows "For me? I'd love that". An unopened serving is accepted as now. For an opened one, the chance depends on `trust`:

| Trust | Chance of accepting an opened serving (chosen) | Reason |
|---|---|---|
| Below 0 | 0 | The present rule already refuses |
| 0 | 0.15 | Strangers rarely eat a stranger's leftovers |
| 1 | 0.55 | An acquaintance may |
| 2 or more | 0.90 | A friend nearly always does |

Use one draw per pair of resident and unit, `hash(resident, unit) / 2^32` with `hash` from `src/things/material-library/catalog.ts`, so asking again gives the same answer. The resident accepts when the draw is below the chance. A refusal lasts 0.9 s: a raised palm and a line meaning "No thanks". The player keeps the food, trust does not change and the conversation stays open.

An opened gift does not add trust, does not mark lunch as received and does not finish a delivery, exactly as `CityState.share` does now. The notice shown afterwards says that lunch is sorted even for an opened gift. Give an opened gift its own line. No resident elsewhere hears about a gift: gossip carries only the station shove story, and this item adds nothing to it. Sharing is refused while the player is seated, because `Connections.speaking()` requires a standing player.

### Throwing it away

`bins.ts` stays the rule for indoor bins: E, 1.2 m of reach, priority 135, 12 items, no plates or pints. Today it works only inside a room, on the room's `bin` mesh, only for a standing player, and a full bin does nothing without a message. Generalise its source of openings so that any owner can add one, and drop the room condition for added openings. The [waste-bins](../wishlist/street-furniture.json) item adds every outdoor bin through `addOpening`. Until then only the bins in rooms work. A full bin refuses with "This bin is full" and the food stays in hand. Discarding is instant on the press and the arm follows through for 0.34 s. It delivers no dose.

T still throws food through `src/things/physics-and-ragdoll/throws.ts`, until throw-objects takes over. `launch()` gives 9 m/s forward for the products `coffee`, `tea`, `drink`, `snack` and `cone` and 5 m/s for the rest, plus a rise of 3 m/s less 3 × pitch. `Connections.throwItem()` is only the fallback. A thrown serving is spent when it lands and leaves its shell. Throwing is refused while seated or during a portion.

### Residents

A resident eats only a real unit that they own and that is in their hand. `diners.start(actor, unit, {pace})` begins. Each committed portion uses the operation `portion` that `consumer('eat-and-drink', provider)` already offers. It accepts any actor who holds and owns the unit, and needs more than 1.48 s of gesture, a clear path, and the current serial and revision. Its notice carries the dose, which intoxication-states can read once it is built.

Two existing limits matter. First, `Journal.timers` belong only to units with a numeric `recipient`, which the hand-over sets, and they start by themselves at 3 to 6.75 s. The journal rejects longer times, so every other pace keeps its own timer here and its units must have no `recipient`. Second, `draw.ts` draws a resident's serving only for a `recipient` with an entry in `city.meals`. Extend it to read `diners`, or a guest's can is invisible.

Between committed portions the resident makes small sips or bites that show the same gesture and do not change the serving. The number of gestures in one portion is `clamp(round(size / unit), 1, 8)`, where the unit is 22 ml for drinks (between the 25 and 20 ml in the sip study) and 15 g for food (chosen). The last gesture of the group commits.

| Serving | One portion | Gestures per portion | Gestures in all |
|---|---|---|---|
| Coffee | 110 ml | 110 / 22 = 5 | 15 |
| Pop can | 118.3 ml | 5.4, so 5 | 15 |
| Tall can | 118.25 ml | 5.4, so 5 | 20 |
| Pint | 142 ml | 6.45, so 6 | 24 |
| Bottle | 166.7 ml | 7.6, so 8 | 24 |
| Wrap | 85 g | 5.7, so 6 | 24 |
| Slice | 46.7 g | 3.1, so 3 | 9 |

Round halves up.

| Pace | Seconds between drinking gestures | Seconds between eating gestures | Example |
|---|---|---|---|
| `calm` | 60 | 12 | Coffee in 15 × 60 = 900 s, wrap in 24 × 12 = 288 s |
| `party` | 35 | 12 | Tall can in 20 × 35 = 700 s, or 11.7 minutes |
| `hungry` | 20 | 6 | Slice in 9 × 6 = 54 s |
| `drain` | 1.6, and every gesture commits | 1.6, and every gesture commits | Tall can in 4 × 1.6 = 6.4 s, for losing a party game |
| `gift` | the existing `interval(n)`, 3 to 6.75 s, and every gesture commits | the same | Keeps today's behaviour after a gift |

All paces are chosen, except `gift`, which exists already. Multiply each gap, except in `drain` and `gift`, by 0.75 + 0.5 × draw, where the draw is seeded by actor, unit and gesture number and lies from 0 up to 1. The gap therefore ranges from 45 s to 75 s at `calm`. The 1.6 s of `drain` is longer than the 1.483 s gesture, so gestures never overlap.

Residents use the same families, poses and sounds. They hold a drink at 0.95 m above the floor and food at 1.05 m between gestures (chosen, waist and lower chest). They do not start a gesture while speaking, fleeing, fighting, running or being hit. The timer waits and the gesture starts when they are free. When a serving ends, `diners` reports `done` with the shell's ID. If the caller gives no destination, the resident keeps the shell in their belongings.

## States and edge cases

**Serving states.** Sealed, open with N to 1 portions left, empty shell or dirty vessel, and discarded. These and the freshness flags belong to FoodItems. This item adds only the action state: idle, lifting, at the mouth, lowering and chewing.

| Situation | Result |
|---|---|
| Hit before the commit | The portion is cancelled, then the grip owner decides whether the food drops. It drops with all its portions |
| Hit in the same update as the commit | The hit comes first, as held-item-use says, so there is no portion |
| Hit after the commit | The portion and its dose stay |
| Player sits down or stands up during a portion | Cancelled, because the seat was captured at the press |
| Wall or closed glass between hand and mouth | The press is refused, or the portion misses at contact or at the finish |
| Door closing beside the player | Only the path to the mouth matters |
| Food turns spent while being lifted | Miss, no dose. The next press shows "It has gone off" |
| Spent, recalled or raw food | No consume offer. It can still be put down or thrown away |
| Food moved to the pack during a portion | Miss, then finish |
| Map opened during a portion | Cancelled at once with nothing spent. The hand stays frozen with the rest of the game until the map closes, then returns |
| Space pressed during a portion | Ignored, and the portion carries on |
| Inventory refuses the commit | Miss. The old cut returns and the next press tries again |
| Recipient walks away, is attacked or changes floor during a hand-over | The hand-over closes and the player keeps the food |
| Resident unloads while eating | Today a gift's timer stops when the resident is not in `crowd.selected`, and `gift` keeps that. For the other paces the timer keeps running in simulation time. On return at most one portion commits per update, in order, until it has caught up |
| Resident dies, is arrested or falls unconscious | `diners.stop`. The grip owner drops the unit |
| Reduced motion setting | Head tips and nods are halved. Hands and timing do not change |

**Asset loading.** If a model or fork is still loading, the old Life mesh and pose are used, as `draw.ts` does now. A model that arrives during a portion appears at the next idle moment. Catch every loading error for a fork or a clip inside this feature and carry on without it. `setup` must not throw or wait for them, because an error in one feature's `setup` stops every feature and the map does not start.

**Stopping.** Features cannot be restarted one at a time: `walk.things.stop` and `restart` act on all of them. An exception in this feature's `update` stops this feature and those that require it, and the rest continue. In both cases cancel every open portion, restore the visible cut, remove the forks, crumbs and offers, and release the resident handles. A result from an earlier start is ignored by comparing the generation number. If only this feature stopped, eating falls back to `Life.execute` and `Gestures.pose`, which stay in place.

**Saving.** Portions, doses, shells and bin contents are already saved by FoodItems. This item saves, for each resident who is eating, the actor, unit, pace, gesture number and seconds to the next gesture. A portion in progress is never saved, so a reload during a sip gives back the full portion. Ignore a saved row whose unit is missing or is not in that actor's hand. A resident's `gift` timer stays in `Journal.timers`.

**Weather, time and season.** None of them changes the gesture. Temperature changes only freshness, which FoodItems owns. Gloves do not stop eating.

**Both bodies.** Nobody is pushed by eating or by a hand-over. A crumb collides only with the ground height. Food on a table does not move the table.

**Alcohol and age.** This item does not check age. The seller, the host or [alcohol-cannabis-and-age-rules](../wishlist/city-systems.json) can veto through `allow`.

## Interfaces

Code goes in `src/things/eat-and-drink/` (`thing.ts`, `families.ts`, `gesture.ts`, `diners.ts`, `lab.ts`, `index.ts`), Blender sources and checks in `tools/things/eat-and-drink/` and assets in `public/assets/things/eat-and-drink/`. Require `food-and-drink-items`, `inventory-and-ownership`, `held-props-and-grips`, `interaction-arbitration`, `player-activity-state`, `character-animation`, `audio-system` and `save-state`.

### Provides

```ts
type Pace='calm'|'party'|'hungry'|'drain'|'gift'
type EatDrink={
 family(form:string):Family                       // the table above
 pose(body,unit,left,t):{pose,head,gap}|undefined // for any rigged adult
 allow(owner:string,test:(actor,unit)=>true|string):()=>void
 addOpening(owner:string,opening:{id,position,radius,lip,capacity,where,accepts?}):()=>void
 willing(resident:number,unit:string):boolean
 diners:{
  start(actor:string,unit:string,opts:{pace:Pace,done?:(shell?:string)=>void}):Handle|{refused:string}
  read(actor):{unit,left,gesture,next}|undefined
  stop(actor):void
 }
 subscribe(fn:(e:{type:'begin'|'contact'|'commit'|'miss'|'cancel'|'finish'|'refused'|'shared'|'declined'|'done',
  actor,unit,left,dose?})=>void):()=>void
}
```

`start` refuses with `not-held`, `not-edible`, `busy` or the text from `allow`. One actor has at most one meal. Removal functions may be called twice safely. An exception in one listener does not stop the others. Listeners run inside the commit, so they must only queue slow work.

### Uses

- **held-item-use:** register the food family with `HeldUse.register` and its callbacks `prepare`, `sample`, `contact`, `effect`, `cancel` and `finish`. Until that spec is built, keep `use()` in `src/main.ts`, `Life.execute` and `Life.step` as the clock and only replace the pose through `hands.prepareGrip`. Afterwards HeldUse decides when a portion begins and ends.
- **food-and-drink-items:** use `gesture()` for the player, the existing `portion` operation of `consumer('eat-and-drink', provider)` for residents, `sockets`, `parts`, `view`, `dose` and `subscribe`. The name `eat-and-drink` is already in `consumers` in `coverage.ts`. The adapter must refuse the actor `player`, whose portions come only from the gesture.
- **sit-anywhere:** needs the current seat, free hands and the hip height. Until it exists, use `life.seat` and the 0.389 m drop.
- **held-props-and-grips:** `targets`, `confirm` and the left-hand reservation. In `orders.ts`, replace the `cups` map, the condition that only `cups` keep their grip during `eat`, and the `use:'life'` test in `held()`. All other branches stay. In `families.ts`, `usePose` uses `mouth` only in mode `cup`, so extend it or pass a full `pose`. `prepareGrip` and `projectGrip` serve only the player's `life.hands`. Residents have a plain `Gestures` object, so milestone 5 must give each resident who is eating the same pose code.

### Items that depend on this one

The current wishlist lists twelve.

| Item | Hook |
|---|---|
| food-and-drink-effects | FoodItems `portion` notices where `dose.actor` is `player`. `commit` marks the instant for body and HUD feedback |
| impairment-effects | The same doses through food-and-drink-effects. This item applies no sway |
| social-house-party, social-bar-night | `diners.start` with `party`, `allow` for ID checks, `done` for empties |
| event-christkindl-market, event-oktoberfest-festhallen, event-kitchener-blues-festival, event-kitchener-ribfest | `diners.start` with units issued by their stalls |
| sport-watch-kitchener-rangers, sport-watch-kitchener-panthers, sport-watch-kw-titans | `diners.start` for seated spectators, `calm` |
| game-beer-pong | `drain` for residents. The player drinks with ordinary clicks and the game counts `commit` events |

[bar-counters-and-taps](bar-counters-and-taps.md) hands over a full pint as one FoodItems unit. [container-contents](container-contents.md) must adopt a unit into FoodItems before it can be eaten.

### Existing code

- **Keep:** `Life.execute`, `Life.step`, `finishPortion`, `checkPortion`, `portionReceipt`, `use()`, the equipment offer `eat`, `TakeoutBox.animate`, sauce seasoning, `Connections.exchange`, `CityState.share` and `handoff`, `unopenedOrder`, `foodLab` and its tests.
- **Replace:** the pose for the player in `prepareGrip` and `projectGrip`, the shared lip targets in `draw.ts`, the `life.seat` guard and seated offer in `tables.ts`, the talk filter in `Life.collect`, the bin source in `bins.ts`, and the loop over `city.meals` in `Connections.tick`, which should read `diners` for its time and count. Keep `city.meals` as the record of who holds which mesh, because `draw.ts` reads it.
- **Delete:** nothing. The legacy poses are the fallback.
- **Tests that touch this path:** `src/things/food-and-drink-items/food.test.mjs`, `journal.test.mjs`, `tools/things/food-and-drink-items/game.mjs` and `survey.mjs`, `tools/things/interaction-arbitration/check.mjs`, `tools/things/inventory-and-ownership/property.mjs`, `tools/things/damage-model/check.mjs`, `tools/things/physics-and-ragdoll/throws.mjs`, `src/things/held-props-and-grips/qa-loads.ts`, `tests/activities.test.mjs`, `tests/lazeez.test.mjs`, `tests/fleet-play.mjs`, `tests/household-play.mjs`, `src/things/damage-model/model.test.mjs`, `tools/things/damage-model/probe.mjs`, `tests/park-inn.test.mjs`, `tests/shops.test.mjs` and `tests/play.mjs`. They must pass without a change to their timing or counts, with one planned exception. Case 5 of `game.mjs` gives a half-eaten box to resident 7, whose trust is not raised, so milestone 4 must make that case set trust 2 and force the draw to 0.

## Coverage

- **Recipes.** All 25 forms have a family, a fitted pose and a sound. The catalogue has 100 recipes. The four `frozen` ones are raw and refused, which leaves 96 edible. A count of the present data gives 12 recipes with 2 portions, 24 with 3, 56 with 4, 4 with 6 and 4 with 8.
- **Where food is sold.** A count of `directory.ts` on 24 December 2026 returned 346 points in 138 places: 84 snack, 67 drink, 59 bowl, 58 meal, 30 coffee, 20 tea, 15 burger, 9 pizza and 1 each of cone, sticks, rocks and half.
- **The wanted examples.** Coffee is `coffee-1` at the 30 coffee points. The burrito is `roll-2`, sold at points in buildings 39606036 and 43250627. Pizza is sold at the 9 pizza points, of which 8 sell `slice-1`. Shawarma is `roll-1`, sold at 51 points, for example at Lazeez, 39606058. Canned drinks are the `short` forms. No present point sells `short-2`, `tall-1` or `pint-1`, so the checks issue them through the lab. Beer is `tall` and `pint`, which come from bars, stores and hosts when those items are built.
- **Place settings.** Every empty seat built by `dining()` in `src/foodrow.ts` has one setting of 0.26 × 0.316 m. The coverage tool opens each room and prints the count.
- **Residents.** Venue, party and routine items decide who eats and when. At present a resident starts eating only after a gift or a lunch delivery (`handoff`).

`node tools/things/eat-and-drink/coverage.mjs` prints each form with its family, largest mouth gap, sound and refusals, each of the 346 points with the recipe it sells, all settings by room, all bin openings by owner, and the items that have not registered yet. It must list every point as `ready` or give a named reason.

## Art direction

Servings, wrappers and vessels are the existing FoodItems models. Their materials, print, wear and levels stay as that spec defines.

**The fork** is the only new model. It is compostable, 165 mm long, 26 mm wide at the head and 2.0 mm thick (chosen), with four tines, a shallow bowl, rounded edges and a ribbed handle. Colour #E9E2D0, roughness 0.62, from the material library's plastics, with no text. For the plate, use the same shape in the library's stainless steel at 190 mm. A small lump of the current food, taken from the colour of the next cut, sits on the tines from 0.163 to 0.782 s. Origin at the centre of the grip, long axis along Z, with sockets `grip` and `tip`.

| Part | Near | Beyond 6 m | Worst case visible |
|---|---|---|---|
| Fork and lump | 220 triangles | 60 triangles | 40 × 220 = 8,800 triangles |
| Crumbs | 6 × 2 triangles | none beyond 6 m, where a 4 mm crumb is under half a pixel | 40 × 12 = 480 triangles |

Forks draw in one instanced call and crumbs in another, so the item adds at most 2 colour calls and 1 shadow call. The total is 8,800 + 480 = 9,280 triangles, and at most 18,080 with the fork shadows. It uses library materials and no texture of its own, so it adds 0 MB of texture memory. The sounds are 27 clips × 0.6 s in mono at 64 kbit/s, at most 27 × 4.8 kB = 130 kB.

At 540 pixels high and 55°, one pixel covers 2 × 6 × tan(27.5°) / 540 = 11.6 mm at 6 m, so a 4 mm crumb covers 0.35 of a pixel. The switch between the two forks must pass check 17.

These limits are chosen. Nothing in this section has been timed, and the builder must first measure the same scene with the residents holding nothing.

**Many people eating.** `Crowd` gives full bodies to at most 43 residents on a desktop and 26 on a phone, less any it has reserved. At most 40 residents within 25 m (26 on a phone) animate with fitted poses. Residents farther away use the crowd's own pose for a held item, with the arm lift sampled at 10 Hz. At 25 m one pixel covers 48 mm, so the 8 mm fit cannot be seen. Never remove a serving to save time.

Render the fork and a held wrap beside the approved `campus-bench` reference.

## Milestones

```json
[
 {"title":"Every serving meets the mouth","goal":"Give all 25 forms a gesture family so that the lip, straw, fork or bitten edge touches the mouth while standing, walking or running, with the existing timing, single commit and dose unchanged, and deliver the eatLab test controls and check tool."},
 {"title":"Bites, levels, sounds and leftovers","goal":"Hide each new cut behind the mouth, lower visible liquid smoothly, add opening, sip, bite and fork sounds, chewing and crumbs, and deal with the empty shell or dirty vessel after the last portion."},
 {"title":"Eat seated and put food down","goal":"Eat and drink on any seat with fitted poses, and set half-eaten food down at a place setting and pick it up again while seated or standing without losing its bites."},
 {"title":"Share it or throw it away","goal":"Let residents accept or decline an opened serving by trust, hand over the remainder, and open the bin rule to any registered opening with a clear refusal when it is full."},
 {"title":"Residents eat and drink","goal":"Provide the diners service so that a party, bar, festival or game can hand a resident a real serving that they finish at a believable pace, with one dose per portion and correct recovery after interruption, unloading and reload."},
 {"title":"Whole map and budgets","goal":"Verify every recipe and all 346 food points, every place setting and bin opening in both cities, and meet the frame, triangle and reduced-detail limits with 40 people eating."}
]
```

## Acceptance checks

### Shared setup

None of these checks can run today. Milestone 1 delivers `walk.eatLab`, available only on localhost with `?qa`, and `node tools/things/eat-and-drink/check.mjs --case N --out DIR`. Later milestones add the controls that their checks need. Run on Ralph with headless Chrome Metal, 960 × 540, device scale 1, empty storage and the capture harness case fields `seed: 421`, `when: '2026-10-06T12:00:00-04:00'` and `sky` Clear unless a check says otherwise. The harness reads the minute, 720, from the text of `when`, so a UTC form such as `16:00:00Z` fails with "Wrong conditions". Replacing `Date.now` alone does not set the game's date.

`eatLab` has these controls:

- `reset()` clears hands, meals and the lab's list of doses, and freezes unrelated people, traffic and weather.
- `hold(recipe,left)` empties the hand, issues one full unit through the existing `food-lab` provider, spends portions down to `left` and then clears the lab's list of doses.
- `resident(id,east,height,south,yaw,trust)` pins one adult, as `resident()` in `tools/things/food-and-drink-items/game.mjs` does: it borrows a loaded body, replaces `crowd.tick`, and supplies `crowd.selected` with a numeric ID. It fails if the point is blocked. `serve(id,recipe,left)` puts a unit in their hand through a new `eat-lab` provider, because `food-lab` allows only the player.
- `flee(id,seconds)` and `unload(id,seconds)` set those states, and `solid(box)` adds a removable collider.
- `draw(value)` forces every random draw of this item. `step(updates)` runs 1/60 s updates without drawing and `press(name)` sends a real press, released three updates later.
- `sample()` returns time, phase, family, tilt, mouth gap in mm, visible cut, committed count, grams, doses and offers.
- `capture(view)` saves a frame from the following camera or from an independent fixed camera and restores the game camera without changing the aim. Harness cameras always use 56°, so the angles below need this control.

Wait for `walk.things.ready`, `avatar.body`, zero loading opacity, the room and the named serving before the first press. Update numbers count from the update that accepts the press.

These poses were verified in the running game by the authors of held-item-use and food-and-drink-items, not by this spec. They are metres east, height and south, then yaw and pitch in radians.

- **A**, Tatham bench: (37.20973231, 5.59382279, 42.02292283), 0.8849697571, 0.78, camera distance 4.85 m. Wide from (39, 11, 46) to (36.57, 6, 40.78), 55°.
- **U**, the same feet turned south: yaw π, pitch 0.18. Wide from (33.8, 7.7, 44.4) to (37.21, 6.85, 42.42), 55°.
- **B**, Lazeez 39606058 level 1: (266.887924, 7.755, −260.069490), −1.07079633, 0.12, camera distance 4.5 m. Wide in room coordinates from (2.64, 2.32, 9.2) to (5.398, 1.1, 7.148), 64°. `when` is `2026-10-06T13:00:00-04:00`, minute 780.
- **Q**, Arts Quad: (57.8, 5.207, 58.1), 1.438, 0.084, camera distance 4.85 m. Wide from (61, 10, 61) to (57.8, 6.4, 58.1), 55°.

For a close view at any pose, place a second camera 0.9 m to the player's right and 0.5 m in front, at mouth height, aimed at the mouth socket, 40°.

### Checks

1. Milestone 1, all forms, at U. For each of the 96 edible recipes run `hold` with every count from N to 1, press primary and step to updates 35, 47 and 59, which are 0.583, 0.783 and 0.983 s and all lie between 0.57 and 0.994 s. Require a mouth gap of at most 8 mm at each, the tilt from the family table within 0.01 rad, drink penetration of at most 3 mm and food penetration of at most 12 mm. For the four takeout recipes measure only update 47, against the point that `TakeoutBox.animate` aims at, because its fork is not fully raised at 35 or 59. Save close and wide frames of `coffee-1`, `roll-2`, `slice-1`, `roll-1`, `short-2`, `tall-1`, `straw-1` and `bowl-2`. Repeat `frozen-1` and require no offer.

2. Milestone 1, normal view and timing, at B. Hold `roll-1` with 4 left. Press primary at update 0 and again at update 40, then hold the button down from a third press at update 91 through update 260. Require 4 left and 356 g at update 89, 3 left and 271 g at update 90, one dose of 1/4 with profile `meal`, and nothing from the second press. The held press gives exactly one more portion at update 91 + 90 = 181, leaving 2 and 186 g. Capture the following view at updates 0, 47 and 90.

3. Milestone 1, walking, at Q. Hold `coffee-1`. Hold W from update 0, press primary at update 30 and hold Shift from update 60 to update 150. Run the same input without the press. Require the two paths to agree within 1 mm at every update, the camera yaw and pitch to be equal, and one portion of 330 / 3 = 110 g committed at update 120. Require a mouth gap of at most 8 mm at update 77. Capture the following and wide views at update 77.

4. Milestone 1, interruption, at U with `tall-1`. In separate runs: (a) open the map with M at update 60 and require `cancel` at once, no `finish`, and an unchanged hand until M closes the map. (b) Apply the existing body-control hit at update 89 and require `miss` then `finish`. Both leave 4 portions, 490 g and zero doses, and the hand is back 0.10 s, or 6 updates, after the game resumes or the hit. (c) Press Space at update 60 and require no jump and an ordinary commit at update 90. Then apply the hit at update 91 and require 3 left, 371 g and one dose. After runs (a) and (b) press again and require one ordinary commit.

5. Milestone 2, hidden change, at U with `roll-2` and `pint-1`. Record the visible cut and the committed count at updates 46, 47, 89 and 90. The boundary is 0.782 × 60 = 46.9 updates, so the wrap must show cut 0 at 46 and cut 1 at 47, while the count stays 4 until update 90. For the pint the visible level must fall at every update from 35 to 59 and must equal the existing three-portion pose within 0.1 mm at update 60. Cancel a second run at update 60 and require cut 0 again, with `left` still 4. In the close view compare updates 46 and 47 and require that the removed cut is covered by the head or hand in at least 90% of its pixels.

6. Milestone 2, opening and sound, at B with `short-2`. Drink all three portions, pressing at updates 0, 120 and 240. Require one `open-can` event at update 18, because 0.30 × 60 = 18, and none in the later portions. Require one 262 Hz tone per press, a `sip-cold` event at update 38 after each press, because 0.62 × 60 = 37.2 and the next update is 38, and masses of 370, 251, 133 and 15 g. The doses are three of 1/3 with profile `minor`, and they total 1. Remove the clips and repeat. Only the tones may change.

7. Milestone 2, last portion, at U. Finish `slice-1` from 1 left with an ordinary pack. Require 10 g, one shell of form `empty-slice` in the pack, an empty hand and fists available on the next click. Repeat with no free storage and require the same single shell on the ground within 0.40 m of the feet. Finish `pint-1` from 1 left in the same two ways and require the same ID, 320 g and `dirty`, first in the pack and then on the ground. Wide view after each.

8. Milestone 2, chewing, at U with `roll-1`. After the commit at update 90, require four nods in 2.4 × 60 = 144 updates, with peaks of 0.020, 0.016, 0.012 and 0.008 rad, or the matching jaw values if the facial item is bound. Press again at update 100 and require the new portion to start on that update, and the chew to end by update 118, because 0.30 × 60 = 18.

9. Milestone 3, seated on a bench, at A. Hold `tall-1` with 4 left, look at the bench until its sit prompt shows, press E and require the player to sit with the same can and no portion spent, because an offer that is aimed at ranks above eating. Wait for the seat. Press primary and require a mouth gap of at most 8 mm at updates 35, 47 and 59, and one commit at update 90. Then press W and require the player to stand with the can still in hand and 3 left. Capture the following and wide views at update 47.

10. Milestone 3, seated put-down, at B. `foodLab.tables()` returns only the centres of the settings, so this milestone adds each setting's anchor, yaw and size to it. Take the first one that has a free seat whose seated shoulder is within 0.80 m of its centre. Print the entry and seat, and use the same one in all runs. Sit, hold `roll-1` with 3 left and aim the camera at the centre of the setting. Require E to offer "Set down Shawarma" at priority 245, rank 3. Press E and require an empty hand and the same ID on the table with 3 left and 271 g. Aim 1 rad away, reload the page, return, sit and press E at the setting. Require the same ID in hand, 3 left, and then one bite to 2 and 186 g. Move the setting's centre to 0.79 and 0.81 m from the seated shoulder in a test copy and require an offer only at 0.79. If no setting at B qualifies, the tool must fail and print each distance. Capture the following view and B's wide view.

11. Milestone 3, which input wins, at the seat of check 10 with `coffee-1`. Aim at the setting and click. Require a sip and no put-down. Aim 1 rad away and press E. Require a sip. Aim at the setting and press E. Require a put-down and no sip. The total is two portions, which leaves 1 and 130 g.

12. Milestone 4, sharing, at Q. Place resident 7 one metre directly ahead, facing the player, at trust 2. Hold `slice-1` with 2 left and force the draw to 0.89. Aim at the resident, press E, require the conversation to open with the slice still in the hand, and choose the offer. Because 0.89 is below 0.90, require one transfer at the first sample at or after 1.55 s, with 2 left, 103 g, no sale, no trust change and no lunch recorded. Repeat with draws and trust of 0.90 and 2, 0.54 and 1, 0.55 and 1, 0.14 and 0, and 0.15 and 0. Require decline, accept, decline, accept and decline. Reset the resident before each. Each decline lasts 54 updates, never shows "For me? I'd love that" and leaves the slice in the player's hand. Aim 1 rad away, press E and require a bite. Sit the player on the bench at A with the resident one metre away and require no talk offer. Capture the following and wide views at contact and during a decline.

13. Milestone 4, throwing away, at U. Add a test opening with `addOpening` 0.70 m ahead at height 0.803 m, with a radius of 0.201 m and a capacity of 1. U is outdoors, so this also proves that the room condition is gone. Aim at the opening for every press. Hold `roll-2` with 2 left and press E. Require an empty hand on that update, one discarded unit, zero doses and an arm follow-through of 0.34 s. Hold another and press E. Require "This bin is full" and the wrap still in hand with 2 left. Hold `pint-1` and require no bin offer. With an empty bin and a wrap in hand, put a `solid` wall between player and opening and require no bin offer. Remove the opening and require no remaining target. Capture the following and wide views.

14. Milestone 5, one resident drinking, at Q. Place resident 7 two metres ahead and serve `tall-1` with 4 left at pace `calm`, with the draw forced to 0.5, so each gap is 60 × (0.75 + 0.25) = 60 s. Require gestures to start at 60, 120, 180 and 240 s with no change to the count, and the first commit in the gesture that starts at 300 s, by 301.5 s. Require 3, 2, 1 and 0 left after the gestures at 300, 600, 900 and 1,200 s, four doses of 1/4 with resident 7's actor key, and one `done` with one shell. The run is 1,200 × 60 = 72,000 updates, stepped without drawing and not timed. Once intoxication-states is built, also require 473 × 0.05 × 0.789 / 4 = 4.67 g of alcohol per dose. Capture the following and wide views at 60.8 s.

15. Milestone 5, interruption and reload, as check 14. Use `flee` at 290 s for 30 s. Require no gesture until 320 s and the commit after it. Reload at 450 s, place resident 7 again, because pinned residents do not survive a reload, and require the saved unit, gesture number and remaining time within 1/60 s. Use `unload` at 500 s for 700 s and require the missed portions to commit one per update, in order, with no repeated dose key. Serve `tall-1` at pace `drain` and require four commits with starts 1.6 s apart. Call `start` for an empty hand and require `not-held`.

16. Milestone 5, a party, at Q. Place 40 residents with IDs 1 to 40 on a 1.5 m grid of 8 columns and 5 rows, centred 6 m ahead, each at the ground height. If a grid point is blocked, the tool fails and prints it. Serve them `tall-1`, `short-2`, `slice-1` and `roll-1` in turn at pace `party`, with the ordinary seeded draws. Run 120 s. Require 40 real units, no more than 8 drinking gestures starting in any one second, a mouth gap of at most 8 mm for every resident within 6 m, and no serving that intersects another person's hand. Save the following view and Q's wide view at 0, 40, 80 and 120 s.

17. Milestone 6, reduced detail, with the scene of check 16 frozen at 40 s. Render the following view, the wide view and an overhead view from 96 m above Q, first with every fork, crumb, pose and serving at full detail and then with automatic detail. Require no channel to differ by more than 8 of 255 in more than 0.1% of the pixels, and no pixel to differ by more than 24.

18. Milestone 6, performance, with the scene of check 16. Measure `walk.render()` 300 times in the following view with the 40 residents holding nothing, then with them eating, on the same frozen positions. Read calls and triangles from the renderer's counters directly after the render. Require this item to add at most 3 calls and 18,080 triangles beyond the FoodItems models, and at most 1.0 ms to the median of the update and render times (chosen, 6% of a 16.7 ms frame). Report the FoodItems share separately. At B, compare with the calls and triangles that the food spec recorded, 798 and 3,400,328 in the following view, and explain any other difference.

19. Milestone 6, whole map. Run `coverage.mjs`. Require 25 forms with a family, 96 edible recipes, 4 refused, and 346 points in 138 places in these numbers: 84, 67, 59, 58, 30, 20, 15, 9, 1, 1, 1 and 1. If the food data has changed, compare with a new count of `directory.ts`. Buy and finish one serving at one point of each of the 12 product codes, choosing the first point of each code in the directory's order, and save a following view and a wide view of each. Run the existing tests named under Interfaces and require them all to pass. As the edge case, call `walk.things.stop()` and `restart()`, which restart all features, during a sip at B and require full portions, no leftover fork and one ordinary commit afterwards.

## Out of scope

- How much health, stamina, drunkenness or hangover relief a dose gives, and how it shows: food-and-drink-effects for the player, intoxication-states for residents, and impairment-effects for the player's drunk movement and camera.
- Press handling and item cycling: held-item-use and held-item-wheel.
- Recipes, prices, freshness and models: food-and-drink-items. Ordering: food-service-orders. Cooking and splitting a dish: cooking-in-kitchens.
- Seats and seated poses: sit-anywhere and sitting-leaning-lying-poses.
- Putting things on other surfaces, dropping and stashing: place-and-drop. Aimed throws, spills in flight and throwing into a bin: throw-objects. Bottle flips: trick-throws.
- Outdoor bins: waste-bins. Rubbish on the street: street-litter.
- Smoking and vaping. A cannabis edible's effect belongs to food-and-drink-effects.
- Hunger, thirst and sleep for the player, which the game does not have.
- Who hosts, serves, pours or sells at parties, bars, festivals and games: the twelve dependent items.
