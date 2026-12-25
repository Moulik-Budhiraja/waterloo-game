# Lying down, sleeping and passing time

## Summary

The player can lie down on a bed, a couch, a beach towel, dry sand or a lawn, and can roll onto the back, either side or the stomach. From there the player can sleep, and the whole city moves forward to the hour they chose. Sleep gives back health at the damage model's existing rate for rest. In public, a passer-by may wake the player, staff or an officer may move them along, or a thief may take their pack or some cash, depending on the place, the hour and how they lie. The player's own bed carries none of those risks.

## References

Pages were consulted in December 2026. No footage was timed for this spec. Every timing below comes from a neighbouring spec or is marked "chosen".

- [Safehouses in GTA V](https://www.grandtheftwiki.com/Safehouses_in_GTA_V): sleeping in the character's own bed saves and passes 6, 8 or 12 hours.
- [RDR2 camping guide](https://howtovideogame.com/red-dead-redemption-2-set-up-camp-how/), updated 29 October 2026: sleep skips time, and strangers may disturb a camp, with a warning before any consequence.
- [RDR2 random encounters](https://reddead.fandom.com/wiki/Random_Encounters_in_Red_Dead_Redemption_2), page date not known: the disturbance is a person and not a message.
- [Skyrim sleeping](https://en.uesp.net/wiki/Skyrim:Sleeping): an owned bed ranks above any other place.
- [The Sims bed clip](https://media1.tenor.com/m/AQnrl_AMmAAAAAAC/the-sims-sleep.gif), 26 January 2018, 16⅔ frames per second, counted by [furniture-interactions](furniture-interactions.md): covers lift in 480 ms and the body settles in 660 ms.
- [City of Waterloo parks bylaw 2014-077](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/city-parks-bylaw/), amended 11 September 2023: parks are closed from 11 p.m. to 6 a.m., except the Laurel Trail in Waterloo Park.
- [Global News on Victoria Park, Kitchener](https://globalnews.ca/news/9725893/kitchener-warning-victoria-park-event-enforce-park-by-law/amp), page date not recorded: Kitchener enforces its bylaw past 11 p.m. Its hours of 23:00 to 06:00 are inferred.
- [Trespass to Property Act](https://en.wikipedia.org/wiki/Trespass_to_Property_Act_%28Ontario%29), search summary only: the offence is failing to leave when directed, so direction comes first.
- [Waterloo Public Library code of conduct](https://www.wpl.ca/policies/library-code-of-conduct/), reviewed July 2026: theft from an unattended bag is a real risk.
- [Laptop thefts at the University of Waterloo](https://www.ctvnews.ca/kitchener/article/thieves-steal-several-laptops-at-university-of-waterloo-wrps/): bags are what thieves want.
- [Exam library hours](https://uwaterloo.ca/lib//news/exam-extended-hours), search results only: inferred fallback hours for the two campus libraries.

I found no University of Waterloo rule about napping in its libraries.

## Player experience

On an October afternoon in Waterloo Park I hold E on the grass. My character sits, slips off the backpack and leans back to look at the sky. I tap D and roll onto my side, with an arm over the pack.

I press G, choose three o'clock and confirm. The view goes dark and the hours turn over. It is not yet three when the light returns and a woman is standing over me. "Sorry, are you all right?" I can answer her, roll over or go back to sleep.

At night the same lawn is a poor choice. An officer wakes me: "Park's closed. You can't sleep here." I walk off, and that is the end of it. On another night I wake to running feet and see someone eight metres away with my backpack. On a third nobody wakes me, and at six there is flattened grass where my pack was.

In my own bed I sleep until seven, and my pack is where I left it.

**A good version** keeps the body touching what it lies on, shows the pack at risk before sleep, and gives every theft or warning a real person.

**A bad version** prints "You were robbed" on a black screen, floats the body over a slope, traps the player in a long rise, or rolls new luck at each reload.

## Behaviour and numbers

### Where the player can lie

Every support allows the back, both sides and the stomach.

- Bed: the beds-and-bedroom-furniture lying point, through the furniture-interactions offer.
- Couch, including library couches: a sofa with nobody on it and at least 1.20 m clear between the arms, from a new sofa record in `Room.prop`.
- Lawn: 2.05 × 0.85 m times body scale, found by `lawnAt`, through `probe` once the rest service exists.
- Dry sand: the same footprint, all of it dry sand, found by the new test below.
- Beach towel: its own 1.80 × 0.90 m on lawn, sand or a room floor.

The lawn footprint, the limits of 0.10 rad from a plane, 0.26 rad of slope and 0.05 m of snow, and the refusals for water, roots, roads and cycle paths belong to [sitting-leaning-lying-poses](sitting-leaning-lying-poses.md). On a slope above 0.05 rad the head points uphill, and on flatter ground away from the camera.

**Sand.** `sandY(u, v)` in `src/park-lake-plan.ts` takes plaza coordinates, so convert with `plazaUV(x, z)` first. It also returns heights for the paved quay, ramps, stairs and lower stones. A point is therefore dry sand only when the result equals `beach` (−5.381 m) and `physics.wet` is false. Test 27 points, 9 along the length by 3 across, and require all of them. Register sand with the rest service through `describe`, because `probe` refuses anything that is not lawn.

**Towel.** On a towel, wet grass does not refuse the player (chosen). Snow deeper than 0.05 m, standing water and slopes above 0.26 rad still do.

**Couches.** The installed `sofa-*` model is 1.63 m wide with arms 0.177 m wide, which leaves 1.63 − 2 × 0.177 = 1.276 m between them. The cushion top is 0.504 m above the floor. Today `Room.prop` gives each sofa one centred player seat. If its fixed draw is below 0.33 it instead places one seated person 0.295 m off centre and no player seat. That person never leaves, so such a sofa cannot be used. An adult does not fit straight, so:

- On the back, the neck rests on one arm and the calves hang over the other. This is the pose spec's `couch-lie`.
- On a side, the hips and knees bend until the body is at most 1.24 m times body scale from head to heel. At a scale above 1.276 ÷ 1.24 = 1.029, bend further, until it fits 1.27 m.
- On the stomach, the head is turned on a folded forearm inside one arm, and the shins rest over the other.

The head goes at the end nearer the camera's left. If anyone is on the sofa it offers no place to lie. Armchairs, `seat-*` chairs 0.919 m wide and benches with middle arms offer only a seat.

### Controls

| Input | While standing | While lying | Touch |
| --- | --- | --- | --- |
| E tapped | Sits | Gets up at the natural pace | Tap the context button |
| E held for 400 ms | Lies down on lawn, sand, towel or couch | Nothing more | Hold the context button |
| E on a bed | Lies down | Gets up at the natural pace | Tap |
| A or D | Walks | Rolls a quarter turn to the body's left or right | Stick sideways |
| W, S or Space | Walks or jumps | Gets up quickly | Stick up or down, or Jump |
| G | Nothing from this item | Opens the sleep dial | Tap "Sleep" |

The 400 ms hold is chosen. The policy is `{duration: .4, on: 'crossing', tap: true}`, in seconds. Installed doors use the same form with 0.30. The offer reads "Sit", with the existing hold ring around the key.

A tap on such a support acts on release. The provider's `release` handler receives `tap = true` and must itself report the commit. Chairs with no room to lie keep acting on press. When the player is already seated on the lawn or a couch, holding E for 400 ms lies down from the sitting pose and a tap gets up. Today every sit and stand in `src/life.ts` is instant, so the sitting movement in the timeline below is new work.

G conflicts with the unbuilt dial, which offers "G Wait" whenever `life.seat` is set. While a form is set, this item owns G and the dial hides that offer by testing `read().form`.

A roll needs the sideways input above 0.22 and the forward input below 0.72 times it. `Life.shift` already uses these limits for changing seats. This item's rule decides A and D while the player lies on any support, including a bed. The furniture-interactions rule that "movement requests Get up" still decides W, S and jump.

While lying, left click does nothing with empty hands. A phone, book or drink in the hand can be used on the back or side when its own item allows it. On the stomach only a phone or book works. Attack, sprint, crouch and driving inputs have no effect.

### Lying down: one timeline

Times are in milliseconds after E is pressed. H = 400 is when the hold completes. A is when the approach ends and the body starts down: 400 on open ground, 400 + 300 = 700 on a couch from standing, and 300 on a bed, which needs no hold.

| Moment | Lawn, sand, towel | Couch or bed |
| --- | --- | --- |
| Seat touches | A + 1,300 | A + 250 |
| Seated | A + 1,900 | A + 450 |
| Pack set down | A + 1,900 to A + 2,500 | A + 450 to A + 1,050 |
| Back touches and the lie commits | A + 3,000, or A + 3,600 with a pack | A + 1,590, or A + 2,190 with a pack |
| Settled | A + 3,300, or A + 3,900 with a pack | At the commit |

- The sitting, reclining and bed times come from sitting-leaning-lying-poses and furniture-interactions.
- Setting down the pack takes 600 ms (chosen) and happens only if a pack is worn.
- From a ground sitting pose, H is the start of the recline. The back touches at H + 1,100 and settles at H + 1,400, plus 600 for a pack.
- The player always settles on the back first (chosen).

**Cancel.** Releasing E before 400 ms is a tap and sits. W, S, Space or E at any time from H until the commit cancels. Before the seat touches, the body reverses and is standing within 350 ms. After it, the body leaves with the quick exit below and the pack.

**Buffer.** One E or Space pressed during the last 200 ms before the commit is kept and gets the player up at the commit (chosen). Every other press during the movement is ignored.

**Miss.** If the support disappears, someone else takes it or the ground changes before the commit, no lie is recorded. The body leaves with the quick exit and the pack.

**Contact on both bodies.** The player is a capsule from head to ankles with a radius of 0.28 m, and walkers stop or go around it. Cushions sink as their own item says, and grass flattens. A vehicle, a thrown object or a blow acts through damage-model and physics-and-ragdoll and ends the lie.

### Rolling

The four forms are in a ring of quarter turns: back, left side, stomach, right side and back again. A turns the body toward its own left and D the other way.

- One quarter turn takes 900 ms (chosen). The pose spec gives 900 ms when a leg moves and 1,400 ms when the hips move, so register the roll there as its own change. A key held down continues with the next quarter turn after a pause of 150 ms (chosen, so each form can be read).
- The hips stay within 0.06 m of their starting point (chosen, less than the 0.85 − 0.56 = 0.29 m of spare footprint width). On a bed or couch the body never crosses the edge of the support.
- The change becomes final at 450 ms, the half turn. A cancel before this returns to the earlier form in the time already used, and after it the roll finishes first. The pose, the risk to the pack and the free hands all change at that moment.
- If another sleeper or a wall blocks the turn, the body moves 0.05 m and returns within 300 ms, with a rustle.

**The pack.** The player's pack is the inventory unit `itemId('city-property', 'pack')`. `bindPack` in `src/things/held-props-and-grips/pack.ts` draws it only on the player's back or at a place that has `xyz`. Milestone 1 must add drawing for a pack held to the chest, and milestone 5 for a pack on another person's back. Its place in each form:

- Back: on the ground beside the right shoulder, 0.45 m from the body line, or on the floor beside the head of a bed or couch. A thief can take the pack.
- Either side: held against the chest under the upper arm, or on a couch against the stomach. A thief can take nothing, but the tug wakes the player.
- Stomach: worn on the back. A thief can take cash from a pocket.
- Any form with no pack: a thief can take cash from a pocket.

These places are chosen. The pack moves within the 900 ms roll. If there is no free place 0.45 m to the right, use the left, then above the head, then keep it on the chest.

### Lying still and the camera

A breath takes 4.0 s awake and 5.0 s asleep and lifts the chest 12 mm (chosen). Awake, the eyes blink and the head turns up to 0.6 rad toward where the camera looks. Asleep, the eyes are shut and the head is still.

The camera focus falls to 0.35 m above the hips over the last 900 ms of lying down (chosen). The player's zoom of 2.7 to 7.2 m and yaw stay as they are, and walls still shorten the arm. `src/camera.ts` needs two changes. Indoors its `sit` value pulls the arm in to about 2.03 m and limits the pitch, so a lying body must pass `sit` as 0 and use its own focus. Outdoors, add a ground clearance of 0.25 m.

Sounds: cloth on each contact, the furniture's own compression, grass or sand under the back, and a pack thump, with the existing `fabric` and `bag` ranges in perception.

### Getting up

- Natural, with E: 1,140 + 350 = 1,490 ms from a bed or couch, and 1,400 + 2,000 = 3,400 ms from the ground.
- Quick, with W, S or Space, or after danger, theft or a blow: 700 + 350 = 1,050 ms from any support. This is the pose spec's danger exit, a roll to one knee and a rise.

A held W walks as soon as the body stands. The body turns toward the camera's direction during the rise.

The pack is taken up in the same movement, unless it lies more than 0.9 m away. The player stands on the side with the most free space, never inside furniture or another person. If no standing place is free, the player stays lying. Under a roof or bunk lower than 1.20 m the furniture's own exit applies.

### Starting to sleep

Lying down never moves time. G calls `open({mode: 'sleep', place, lease, onEnd})` of [wait-and-sleep-interface](wait-and-sleep-interface.md). That item owns the dial, its starting hour, the veil, the sweep of hours, every refusal about fights, custody and travelling, and the "Saved." notice. This item adds these refusals before calling it:

- While still moving down or rolling, G is ignored. The G button appears when the body has settled.
- After being asked to leave this place: "You've been asked to leave."
- When rain or snow above the surface-weather wet limit falls on the player, or water is within the footprint: "It's too wet to sleep here."

There is no tiredness check. The eyes close during the dial's 250 ms darkening, and the body is asleep while the clock skips.

### Rest and recovery

After every sleep, credit the minutes that really passed, once:

```
minutes = floor((reached − start) / 60,000)
model.complete('rest', receipt, minutes)
```

The damage model turns this into 10 health points per completed 10 minutes, up to 100, and one extra minute of healing for each open wound per minute slept.

From 60 health, 9 minutes add nothing, 10 give 70, and 40 or more give 100. A light wound of 360 minutes closes after 180 minutes of sleep, because time and rest each count. The rate is the same everywhere. Lying awake credits nothing.

Every receipt is `sleep:` followed by the sleep number. The model refuses a repeated receipt, so no reload can pay twice. It also refuses while it is delivering its own events, so retry on the next frame before clearing the pending row.

The phone's recovery page in `src/recovery.ts` already offers "Rest" for 10 or 30 minutes at the same rate, with receipts that start with `rest/`. Keep it. The two never share a receipt.

### Places and risks

Classify the place when sleep starts, and again at the start of each ten-minute slot. The first line that matches decides. The numbers are events per hour in the order woken, moved along, theft. All are chosen, because no source measures them.

- `own`, a bed or couch in the player's home or a bed the player owns: 0, 0, 0
- `guest`, a home where a resident has let the player stay: 0, 0, 0
- `locked`, a room with every door locked and no resident inside: 0, 0, 0
- `stranger`, any other home: 0, 1.00, 0
- `library`, any library floor while open: 0.10, 0.05, 0.06
- `lounge`, any other public room while open: 0.10, 0.02, 0.08
- `park-closed`, a park from 23:00 to 06:00: 0, 0.60, 0.15
- `lawn-night`, other outdoor ground from 23:00 to 06:00: 0, 0.30, 0.10
- `lawn-evening`, outdoors from 20:00 to 23:00: 0.10, 0, 0.10
- `lawn-day`, outdoors from 06:00 to 20:00: 0.10, 0, 0.05

The chance in one ten-minute slot is `p = 1 − exp(−rate / 6)`: 0.0083 at a rate of 0.05, 0.0952 at 0.60 and 0.154 at 1.00. The first ten minutes of any sleep are always quiet (chosen). The chance of no event is `exp(−total rate × (hours − 1/6))`: 88% for one hour on a lawn by day, 84% for one hour in a library and 0.6% for seven hours in a park from 23:00.

**Fixed draws.** Luck must not change when the player reloads. For each slot, place and kind:

```
slot = floor(epoch ms / 600,000)
key  = seed:floor(east / 4):floor(south / 4):level:slot:kind
u    = fmix32(fnv1a32(key)) / 2^32
```

`east` and `south` are the hips in metres, `level` is `ground` or the storey number, and `kind` is `woken`, `moved` or `theft`. FNV-1a starts at 0x811c9dc5 with the multiplier 0x01000193 over the UTF-8 bytes. `fmix32` is the MurmurHash3 finisher (shifts 16, 13 and 16, multipliers 0x85ebca6b and 0xc2b2ae35). The event happens if `u < p`. Its time is the slot start plus `ceil(u(key + ':at') × 600)` seconds. Ignore it if it is not later than start + 10 minutes. The seed is a 32-bit number drawn once per saved game.

**Certain events.** These need no draw:

- **Closing.** When a building closes while the player sleeps in it, staff move the player along at the closing minute. A place open 24 hours has none.
- **A resident comes home** to a `stranger` bed: at the end of that resident's `shift` in resident-model (chosen, since no saved arrival time exists). The 1.00 rate is used only when `shift` is null or they work at home.
- **Cold.** Outdoors, without a sleeping bag or tent, a feels-like temperature under 5 °C when the player has slept 60 minutes wakes them at that minute. They shiver for 3 s and lose no health. The 5 °C is chosen, and the 60 minutes and 3 s are those of [tents-and-camping-gear](tents-and-camping-gear.md), whose own limits decide inside a tent or bag.
- **Rain.** Where `environment-state.at(point)` says the exposure is `open` and there is no tent, the first minute of rain or wet snow wakes the player.

Future weather can be read. Take `weather.snapshotOverrides()` once, then use `effectiveAt(t, s)` and `effectiveTotals(from, through, s)`, which respect the player's own sky choice. Pass each hourly sample to `comfort.derive(sample)` and read `apparent`. This ignores local shelter, because `comfort.at` reads only the present.

If several events fall at one instant, the dial's order decides: law, person, alarm, call. The dial accepts only those four kinds and throws on any other. Cold and rain therefore go in as `alarm`, with IDs that start `lie:cold:` and `lie:rain:` and the texts "The cold woke you." and "Rain woke you."

**Walls, glass and doors.** Only a locked room lowers the rates. An event needs a person who can walk to the player. `navigation.plan` answers through a promise, while `next` must answer at once. So plan a path from the nearest street door or path to the sleeper before the skip, and store yes or no. With no path to within 1.6 m, drop every event that needs a person.

### Being woken by a passer-by

The player wakes at the event's instant, still lying in the same form with open eyes. A resident stands 1.4 m from the player's shoulder, on the side the player faces, and looks at them. Place them by setting `crowd.guidance` for a numeric city ID while the view is dark, and hold them there. When the veil has cleared, the resident speaks one line through voice-pipeline, which also gives the caption. Speech carries 12 m, and its words are understood within 6 m. Choose the line by the event's own draw from:

- "Sorry, are you all right?"
- "Hey. Just checking you're okay."
- "You've been out for a while. Everything good?"
- "I think you dozed off."

In a library or lounge, 30% of these are a tap on the couch arm and "You're taking up the whole couch" (chosen). The resident waits 8 s (chosen). Talking to them starts an ordinary conversation. That works today only for somebody in `crowd.selected` within 2.95 m, and `Life.candidates` offers no talk while `life.seat` is set, so let that offer through while a form is set. Without a reply the resident walks off on a planned route. Release guidance only once they are out of view, because release returns them to their own route in one step. Nothing is recorded against the player.

### Being moved along

The player wakes in the same way. The speaker stands 1.6 m away. No staff or patrol service exists today. Indoors the speaker is a `counter` patron of that building, or any adult if it has none. Outdoors it is an ordinary adult captioned "Officer". Never borrow `crowd.station.officer`, who belongs to the station case. Real time then runs:

- 0 s after the veil clears, the first line. Park: "Park's closed. You can't sleep here." Library: "We're closing up. Time to head out." or, while open, "You can't sleep across the couch, sorry." Home: "Who are you? Get out of my house!"
- 20 s, if the player is still lying: "I need you to get up and go."
- 60 s, if the player is still within 25 m and has not left the place: `refused` is published.

The player complies by getting 25 m away or leaving the building, park or home, whichever comes first. A player who is walking away at 60 s has another 60 s. These times and the distance are chosen.

Compliance brings no fine, wanted level or record. After `moved`, sleeping in the same place is refused until it next opens, or for 12 hours if it has no hours. Sitting and lying there are not refused.

`refused` goes to trespass-and-bans, which has no spec yet and will decide any penalty. Until it is installed, the speaker repeats the second line every 20 s, up to three times, and leaves, with no other consequence.

### Being robbed

One sleep can have at most one theft. The first theft draw that happens before the end counts, and later ones are dropped. A second draw, `u(key + ':loud')`, below 0.40 makes it loud and otherwise it is quiet (chosen).

**What is taken.** One thing only, given by the form, as under "Rolling":

- **Pack.** An inventory change of kind `take`, with a case, a location and the thief as actor, moves the pack unit and everything in it to the thief's back slot. The player still owns all of it.
- **Cash.** `min(20,000, floor(cash / 1,000) × 500)` cents. That is half the cash in steps of $5, up to $200. $9.99 gives $0, $130 gives $65 and $5,000 gives $200. If the result is 0, the theft does not happen and the sleep goes on.
- Cash is a number in the player's `purse` account, so a stolen pack never takes cash with it. Take cash with `ctx.city.state.money.post(reason, -cents, thief, event)`, where `event` is `sleep:` plus the sleep number. It is safe to repeat: check `charged(event)` first. A thief cannot be the actor of an economy transfer, because only an account's owner may debit it.
- Never the phone, the clothes the player is wearing, keys in a pocket, money in the bank or anything at home.

**Quiet theft.** The player is not woken. The transfer is made when the sleep ends, dated at the theft's instant. The pack is absent from its place and a flattened patch of 0.45 × 0.30 m stays on the grass for 60 s. For cash, the wallet on the screen shows the lower amount and a pocket lining hangs out until the player moves. No message is shown.

**Loud theft.** The player wakes at the instant. The thief is 8 m away and running from the player at 4.6 m/s, with the pack on one shoulder or a fist full of notes. Footsteps are audible at the run range of 12 m. The player's quick rise takes 1.05 s, so the gap becomes 8 + 4.6 × 1.05 = 12.8 m. At the player's 5.8 m/s it closes at 1.2 m/s, and a direct chase takes 10.7 s and 62 m. The 8 m and 4.6 m/s are chosen. After 60 s, or beyond 120 m, the thief drops back to a walk and keeps the goods. The crowd draws people only within 107 m on desktop and 78 m on mobile, so past that the thief is out of sight.

Running needs a change. `Guidance` has no running field, and navigation cancels a guided route when its person is in `crowd.flee`. Add an optional `running` to `Guidance`, let `Crowd.tick` read it, and plan the route with `profile.pace` 4.6.

**Pack held on the side.** The theft is always loud and nothing is taken. The player wakes with the pack pulled 0.10 m, and the would-be thief is already leaving at 4.6 m/s.

**Getting it back.** `encounters.drop` handles only residents' own satchels. So when `encounters.active` shows the thief with mode `down`, this item places the pack on the ground beside them with `xyz`, and the player takes it back with an inventory change of kind `recover` and the same case. For cash, the fallen thief gets one offer, "Take back your cash", which makes one positive `money.post` with its own event. Witnesses, police and resale belong to crime-street-robbery and pickpocket-and-snatch.

**Who the thief is.** A real resident, chosen by `u(key + ':who')` from adults with a numeric city ID who are outside their `shift` and whose `relationships.read` stage toward the player is not `friend`, `close friend` or `partner`. They keep the goods afterwards. If no one qualifies, the theft does not happen.

## States and edge cases

The states are `standing`, `lowering` (from H or a bed press), `lying` (from the commit), `rolling`, `choosing` (dial open), `asleep` (clock skipping) and `rising`. A cancel while lowering goes to `rising`. `rolling`, `choosing` and `asleep` always return to `lying`.

**Event order.** Each outcome publishes this exact sequence:

- Undisturbed: `lay`, `slept`, `woke` (cause `target`), `rested`. A quiet theft adds `robbed` at the end.
- Woken: `lay`, `slept`, `woke` (`person`), `rested`, `spoken`.
- Moved along: `lay`, `slept`, `woke` (`law`), `rested`, `asked`, then `complied` or `refused`.
- Loud theft: `lay`, `slept`, `woke` (`person`), `robbed`, `rested`.
- Lying down cancelled: nothing.

**Clock stopped or refused.** The clock may return `interrupted`, `stale`, `refused` or `failed`. In every case the player is awake and lying in the same form. The minutes credited are those that passed, which is 0 for the last three. Nothing is stolen after the time reached.

**Danger while lying awake.** A shot, explosion or blow in reach, fire within 5 m or a fight that targets the player does not move them by force. The dial closes through `disturb`, the G button hides, and any movement key gives the quick exit. A knockdown gives the body to physics-and-ragdoll and ends the lie.

**The support goes away.** If a bed or couch is destroyed or removed, the rest service releases with cause `support` and the player leaves with the quick exit. If the towel is taken while somebody lies on it, the offer to take it is refused.

**Someone sits on the couch.** The whole sofa is claimed from H until the player stands, so residents choose another seat.

**Reload.** Save the support, form, position, heading and pack place at the commit and after each roll. On loading, the player is settled and awake, with no movement. If the support is gone, they stand at the nearest free place. A reload while lowering or rising puts them standing at the approach point. A skip is one atomic change, so the game never loads asleep.

**Reload during settlement.** Before the skip, write a pending row with the sleep number, start, target, form, place and path answer. After it, apply rest, then the pack or cash, then clear the row. These are separate saved records, so a stop can fall between any two. The next start finds the row, takes `reached = min(clock.now().instant, target)` and applies each part again. The damage receipt, the inventory producer serial and the `money.post` event each refuse a repeat. If the clock has not moved past the start, only clear the row.

**Save refused.** If storage refuses the pending row, sleep still works and only the protection above is lost.

**Late results.** Each lie has a generation number, and a load or path that finishes for an earlier generation is discarded. If the waker's body is not ready 3 s after the veil clears, use any loaded adult model. If none is ready, the line plays from 1.6 m away and the resident appears when loaded.

**Feature stopped and restarted.** On stop, stand the player up at once, return the pack to their back, remove the offers and arrivals through the abort signal, and release the guidance of any waker or thief. Saved rows stay. On restart, read them as after a reload. One feature cannot be restarted alone. An error in `setup`, or a missing entry in `requires`, stops every feature and the map, so catch a failed towel or clip load inside this item and continue without it.

**Time, weather and season.** Snow above 0.05 m or wet ground refuses a bare lawn. When daylight saving time changes, slots continue in real elapsed time and the class uses the local hour. If a park closes during sleep, nobody is woken at 23:00 itself, and the closed rate begins with that slot.

**Friends and family.** A friend is never a thief or a waker. If a friend, or the player's own dog, is awake within 5 m when sleep starts, theft rates are 0 (chosen).

**Residents lying down.** The same poses, footprints and `isAsleep` work for residents, but this item gives no resident a new routine. homelessness-and-outreach owns how people without homes are shown and treated.

## Interfaces

### What this item provides

Put the code in `src/things/lie-down-and-sleep/`: `thing.ts` for wiring, `places.ts` for classes and rates, `draws.ts` for the pure events, `settle.ts` for rest and theft, and `index.ts` for state. The service is `lie-down-and-sleep`.

```ts
interface Sleep {
  lie(ask: {support: string, form?: Form, at?: 'start' | 'settled'}): {ok: boolean, reason?: string}
  roll(turn: -1 | 1): boolean
  rise(tempo: 'natural' | 'quick', cause: string): boolean
  read(): {state: State, form?: Form, support?: string, place?: Class, packAt?: string, generation: number}
  isAsleep(person: string): boolean
  wake(person: string, instant: number, cause: string): boolean
  registerPlaces(owner: string, classify: (spot: Spot, instant: number) => Class | null, signal: AbortSignal): () => void
  registerRisk(owner: string, change: (rates: Rates, spot: Spot, instant: number) => Rates, signal: AbortSignal): () => void
  registerSupport(owner: string, test: (point: Point, yaw: number) => Support | {refusal: string}, signal: AbortSignal): () => void
  subscribe(listener: (event: SleepEvent) => void): () => void
}
type Form = 'back' | 'left' | 'front' | 'right'
```

`SleepEvent` is one of the names under "Event order" with the sleep number, person, spot, instant and cause. `robbed` adds the unit or cents and the thief's ID. Publish events from a queue on the next `update`, never inside a skip or a commit, and catch each listener's error. Classifiers must be pure. When two owners answer, the class listed first above wins. An unknown class, form or support, or a second registration by one owner, throws an error that names the owner. Rates after `registerRisk` are limited to 0 to 6 per hour, so `p` is at most 1 − exp(−1) = 0.632.

None of these neighbours is installed. Only alarm-clocks, tents-and-camping-gear, save-and-load-menu and pickpocket-and-snatch have a spec. The rest are wishlist entries, so their hooks are proposals.

- player-home: `registerPlaces` returns `own` for each home that is paid for, until an eviction. It can also refuse sleep there.
- alarm-clocks: `isAsleep`, and `wake` with a cause that starts with `alarm:`. That item stops the skip through the clock and does not register the ring as an arrival. This item only gives the waking pose.
- tents-and-camping-gear: `registerSupport` for the bag, `registerRisk` to halve theft in a closed tent, and its own cold limits.
- trespass-and-bans, bylaw-enforcement: `asked`, `complied` and `refused`, with place and instant.
- municipal-bylaw-rulebooks: `registerPlaces` with each park's real hours, replacing those here.
- crime-street-robbery, pickpocket-and-snatch: `robbed`, with the victim, thief, unit and instant. They decide what the thief does after 60 s.
- knockout-and-wake-up: `lie` with `at: 'settled'`, never the rates here.
- save-and-load-menu: the dial's `ended` event. This item makes no automatic save.
- park-recreation-actions, student-life-centre, event-exam-season: the poses, `footprints` and `isAsleep` for residents.
- quest-missing-friend and other quests: `subscribe`.

### What it uses

Installed today, and the only items to list in `requires`:

- game-clock: `now`, `at`, `skip`, `subscribe`.
- damage-model: `complete('rest', receipt, minutes)`.
- inventory-and-ownership: `serial`, `preview` and `commit`, one `take` per theft.
- economy: `ctx.city.state.money.post`.
- perception: `emit` for `fabric` and `bag`, and `track` with `stance: 'prone'` and `sleep: true` for a sleeping resident. The player is never an observer, so nothing is tracked for the player.
- interaction-arbitration: offers with `policy`.
- player-activity-state: a new body name `lying`. `facts()` computes `body` from owners, so also add a lying fact, a rule in `can()` that allows what `seated` allows except `shiftSeat`, and the same branch in `route()`.
- navigation, relationships and resident-model: the path, who counts as a friend, age and shift.
- environment-state, weather-system and temperature-and-comfort: exposure and future weather.
- landmark-register: `status(id, service, t)` returns `nextChange`, the closing time. It has no record for Dana Porter, Davis Centre or SLC. Until building-access-hours exists, use an inferred table: Dana Porter 08:00 to 21:00, or from 11:00 at weekends, Davis Centre to 24:00, SLC never closed. A building with neither never closes.
- voice-pipeline and subtitles-and-captions: wake lines.

Not installed, with what this item does until then:

- sit-anywhere (no spec yet): this item supplies one offer for lawn and sand with the same tap and hold. A tap plays the sitting half of its own clip. Later sit-anywhere takes the offer over and calls `lie` on the hold.
- beds-and-bedroom-furniture (`read(id)`, `occupied`, `vacated`, lying points): no bed exists, so use the test bed below.
- furniture-interactions: this item makes the bed's Lie down and Get up offers with the same times.
- sitting-leaning-lying-poses (`probe`, `describe`, `choose`, `enter`, `change`, `leave`, `footprints`): this item plays its own clips through `playLayer`, places the root, supplies its own capsule and tests with `lawnAt` and the limits above.
- wait-and-sleep-interface (`open`, `registerArrivals`, `disturb`): see "Without the dial".

An item that arrives later lists this one and registers itself.

**Without the dial.** G darkens the view in 250 ms, skips the clock with the reason `sleep`, and clears in 400 ms. The target is the next 07:00 if that is 3 to 14 hours away and otherwise 2 hours ahead. It asks `next` for the first event and skips to that instant. Four rules apply:

- Call `skip` from the key handler or a timer, never inside a feature's `update`.
- A direct `skip` avoids the clock's own private refusals, so test custody, trains, driving, bus duty and scenarios here first.
- Use a new `id` each time, because the clock throws on a used one.
- Offscreen simulation can return `interrupted` for technical reasons. If no arrival is due, skip again to the same target, at most 20 times (chosen), and then wake the player at the time reached.

This path is removed when the dial is installed.

**Without a home item.** A bed is `own` if inventory records the player as its owner. A home is `guest` if its resident's relationship stage toward the player is at least `friend`. Every other home is `stranger`.

**Arrivals.** Register one arrivals owner. `next(after, through, read)` returns the earliest certain event, woken, moved or loud theft as `{id, instant, kind, text}`, and must not change anything. Moved along is `law`, woken and loud theft are `person`. A quiet theft is never returned. `accept` stores the accepted event, and settlement runs once in `onEnd`.

### Existing code

- `src/life.ts`: keep `seat`, `shift` and `stand`. Add an optional `rest` form. On a couch or bed `seat` stays set. On the ground there is no seat, so add the form to the test in `step` that stops walking for `tap`, `seat` and `anchored`. While a form is set, skip both `shift` and the line in `step` that stands a seated player for any movement, or a roll would stand the player up.
- `src/room.ts`: let `prop` record every sofa's ID, matrix, width and whether its draw placed a patron. The 0.33 chance and the seat points stay as they are.
- `src/camera.ts`: add the lower focus, the ground clearance and the indoor exception.
- `src/crowd.ts`: add `running` to `Guidance`, and make walkers avoid the lying capsule.
- `src/things/navigation/thing.ts`: `guide` starts moving at once, so a standing person is held by writing `crowd.guidance` directly, and `guide` is called when they leave.
- `src/things/held-props-and-grips/pack.ts`: add the chest and other-person places.
- `src/main.ts`: add the `sleepQA` getter beside `clockQA`.
- `tools/things/capture-harness/schema.mjs`: `KeyG` is refused today and the dial's spec adds it. Add it here if that item is not yet installed.
- `src/dog-walk.ts` hides dogs in Waterloo Park from 23:00 to 06:00, but nothing closes it to people. Keep it.
- Text goes in `src/things/localized-text-system/messages.ts` and its French pending list.

Nothing is deleted. Keep `game-clock`, `shops-seats`, `life-centre`, `household` and `city-life` in `tests/` passing, and add `tests/lie-down-and-sleep.test.mjs`. The saved row is new, version 1, and a missing row means standing, no pending sleep and a new seed.

### Test controls

None of this exists yet. `walk.sleepQA` will exist only on localhost with `?qa`. Milestone 1 delivers `stage`, `press`, `advanceTo`, `read`, `trace`, `camera`, `stats` and `dispose`. Milestone 2 adds `bed`, `towel` and `occupy`. Milestone 3 adds `sleep`, `health`, `own` and `stop`. Milestone 4 adds `seed`, `force` and `friend`. Milestone 5 adds `cash` and `pack`.

- `stage({at, yaw, when, sky, clear})` places the standing player and sets the clock with a skip by the owner `sleep-qa`. A skip only goes forward, so an earlier `when` needs a fresh page. It also holds live ticking with `clockQA.gate`, sets the weather, freezes traffic and hides residents within `clear` metres.
- `press(code, downMs, upMs)` and `advanceTo(ms)` run a stepped clock from the stage.
- `sleep(instant)` confirms sleep to that instant through the same function that the dial calls.
- `seed(n)` sets the saved seed. `force({cold, rain, path})` fixes the feels-like temperature, the first minute of rain or whether a path exists.
- `bed(...)` builds a plain 1.402 × 1.965 m bed with its lying point, and `own` makes the player its owner. It stands where the unbuilt Room F of beds-and-bedroom-furniture will be, which is open ground, floor −2.1355 m. For the class only, the fixture counts as a home.
- `occupy` places or removes the seated patron of one sofa. `stop(point)` reloads at a named point of settlement.
- `trace()` returns events with real and game times, and `stats()` returns draws, triangles, texture bytes and update times.
- `camera({at, look, fov})` moves an independent recording camera.

For recorded cases, call `registerCapture('lie-down-and-sleep', adapter)`. The adapter is a separate object with `prepare(params, seed)`, `ready(name)`, `target(name)`, `observe(tick)` and `dispose()`. The case's own `when`, with seconds 00, and `seed` set the clock and the draws. Replacing `Date.now` does not. The harness fixed camera is always 56°.

## Coverage

The rules apply to every bed, sofa, lawn and stretch of dry sand on the map.

- Lawns: `lawnAt`, over `ground.bin`, `cover.bin` and `campus.json`, gives 11,281 lawn points on a 20 m grid within 1,500 m of the origin, about 451 hectares.
- Waterloo Park: a north-south body fits at 1,641 of 5,224 points on a 10 m grid.
- Village Green: it fits at 4,506 of 4,790 points on a 2 m grid.
- Couches: `sofa-*` calls to `prop` and `bench` are in 27 source files, including both libraries, SLC and PAC.
- Dana Porter level 9: two `sofa-blue`, at (−35.299, 38.082) and (−34.180, 40.321), both free.
- Davis Centre level 1 atrium: three `sofa-red`, at (−26.168, −306.070), which has a patron, (−12.631, −313.073) and (−4.747, −307.723).
- SLC level 1: three `sofa-black`, at (−244.390, −170.961), (−243.852, −172.756) and (−243.314, −174.551). All have a patron, so none can be used in ordinary play.
- Silver Lake beach in Waterloo Park, `src/park-lake-plan.ts`: dry sand 3.96 to 7.26 m deep at the four points measured.
- Beds: none placed yet. Each works when it is placed.

These numbers were computed in Node from the map data. The Arts Quad gave 0 fits in 794 points, perhaps because that script did not load its surface. Milestone 6 must check it in the game.

**Parks and Kitchener.** A park is any area tagged as a park in the map data. Named today are Waterloo Park, Old Post Park, Memorial Park, Carnegie Green, Barrel Warehouse Park, Sunview Park, Ira G. Needles Park, Village Green and Veterans' Green. The map has no Kitchener park yet, and the same rules will cover one.

**Towels.** Six folded towels lie on PAC level 1, beside the lockers and not in the change rooms. `src/pac-rooms.ts` places twelve `seat-black` chairs there, at local x −31.186 + 5.543k. Use the empty ones at local z 18.747 with k 0, 1, 3 and 5, and at z −26.258 with k 0 and 3. A chair offers no seat until its towel is taken. The towels belong to the university, and taking one follows inventory's rights. Two are navy, two white and two grey. Save each towel's place in inventory, so spread towels survive a reload. A towel is carried in the hand or the pack, spread with left click in 900 ms and picked up with E in 700 ms, the pose spec's jacket times. At most 24 stay spread (chosen). Beyond that, the oldest one out of sight returns to its owner.

## Art direction

**Poses.** Author five new clips in Blender from `tools/things/lie-down-and-sleep/poses.py` for the existing rigs: couch side, couch stomach, bed side, bed stomach and the pack going down. Mirror them for the other side. `couch-lie` and the three `ground-lie` poses belong to sitting-leaning-lying-poses, which is not installed. If it is still missing at milestone 1, author those four and the ground sit here with its numbers, and hand them over later. A side sleeper has the lower arm bent under the head and the knees at 0.8 rad. A stomach sleeper has the head turned to one side and one knee drawn up 0.5 rad. Joints stay inside the pose spec's limits. The body sinks 0.02 m into grass and sand and as far as the furniture says into cushions. No part goes more than 0.03 m through a hard surface, and no supported part floats more than 0.02 m above one.

**Towel.** Woven cotton terry, 1.80 × 0.90 m (chosen) and 8 mm thick, from the material library's `fabric`. It has a flat woven band near each end, a hemmed edge, corners that curl up by 10 to 25 mm, pilling and slight fading, and no logo or text. It follows the ground on a 24 × 12 grid and creases under the hips and heels. Folded it is 0.45 × 0.30 × 0.07 m. When wet it is 25% darker.

Budgets:

- Spread towel: 24 × 12 × 2 triangles on each of 2 faces = 1,152. The limit of 24 towels in one instanced batch is 27,648 triangles and 1 draw.
- Beyond 40 m: every second point, 12 × 6 × 2 × 2 = 288 triangles, with the same outline, curl, normal map and colour, and at most 1 more draw.
- Folded towels: 6 × 600 = 3,600 triangles, 1 draw.
- Textures shared by every towel: colour, normal and roughness, 1024 × 512 each, KTX2 transcoded to BC7 or ASTC 4 × 4: 3 × 0.5 MB × 4/3 = 2.0 MB.
- Pose clips: 5 in 0.4 MB, or 10 in 0.8 MB without the pose spec (chosen).

Exports go to `public/assets/things/lie-down-and-sleep/`. Render the towel beside `public/assets/campus-bench.glb` for scale, colour and wear until art-reference-set names an approved reference.

**The waker.** Wakers, staff and officers are residents in their own clothes. Until uniforms exist, only the caption names the role ("Library staff", "Officer").

## Milestones

```json
[
  {"title":"Lie, roll and get up on the grass","goal":"Holding E on any lawn that fits lies the player down, A and D roll through all four forms with the pack, and both exits return control on time."},
  {"title":"Couches, beds, sand and towels","goal":"The same hold works on sofas, dry sand and a spread towel, and the test bed has its own offer, with claims, refusals and reload placement."},
  {"title":"Sleep, wake and recover","goal":"Sleep moves the one city clock through the dial or the fallback, wakes the player in the same place and form and credits rest exactly once, even after a reload."},
  {"title":"Woken and moved along","goal":"Place classes, fixed draws, closing times, cold and rain choose when a real resident wakes the player or an officer asks them to leave."},
  {"title":"Robbed while asleep","goal":"Quiet and loud thefts take the pack or some cash according to how the player lies, with a thief who can be chased."},
  {"title":"Every bed, couch, lawn and beach on the map","goal":"Audit all supports and classes across the map, place the towels, connect every installed neighbour and prove the budgets."}
]
```

## Acceptance checks

### Shared setup

These checks were worked out from code and map data, and none has been run. Run them in desktop Chrome on Ralph at 1280 × 800, pixel ratio 1, with `?qa`. Positions are metres east and south. Yaw 0 looks north, positive yaw turns west and positive pitch looks down. Unless a check says otherwise, use `when` 2026-10-06T13:00:00-04:00, sky Clear, `clear` 30, feels-like temperature 15 °C, health 60, cash $130.00 and the pack worn. Wait for the named event with a limit of 10 s, and fail on a page error. Never wait by frame count.

- **Lawn L** is (909, 470) in Waterloo Park, at a height of −5.66 m, level within 0.01, with no tree within 12 m. The player stands there with yaw 0 and pitch 0.30.
- **Camera LW** is wide: at (914, 475), 2.2 m above the ground, looking at (909, 470) at 0.3 m, with a 56° field.
- **Sofa P** is the `sofa-blue` at (−34.180, 40.321) on Dana Porter level 9, floor 26.127 m, yaw 2.0342. Its draw is 0.82, so nobody sits on it. The player stands 0.9 m in front of it at (−33.375, 39.919), facing it. Do not use the other sofa on this floor, which overlaps a study table by about 0.1 m.
- **Bed B** is the `bed` fixture under "Test controls". The player uses pose P1 (588.20, 171.60), yaw −0.820, pitch 0.50.

### Checks

1. **Milestone 1, player camera.** At L, press E at 0 and release at 600. Expect the hold to complete at 400, seat contact at 400 + 1,300 = 1,700, the pack leaving the back from 2,300 to 2,900, `lay` at 400 + 3,600 = 4,000 and settled at 4,300, each within 17 ms. The clock advances only by the stepped time. The pack is visible beside the right shoulder.
2. **Milestone 1, wide view.** Record check 1 from LW. At 4,300 no supported body part is more than 0.02 m above the ground, none is more than 0.03 m under it, and the pack touches the ground.
3. **Milestone 1, tap or hold.** At L, press E for 390 ms. Expect a sit and no `lay`. Reset and press for 410 ms. Expect `lay` and no separate sit event.
4. **Milestone 1, rolling.** From settled at time R, tap D four times, 1,100 ms apart. Expect right side, stomach, left side and back, each complete 900 ms after its tap. The hips stay within 0.06 m and the pack follows each form as under "Rolling". Then push D and W together equally: 1.0 is not below 0.72 × 1.0, so there is no roll and the player rises.
5. **Milestone 1, getting up.** From settled on the back, tap E. Expect control 3,400 ms later. Repeat with W held. Expect control after 1,050 ms, and walking without a new press. Repeat with Space. Expect 1,050 ms and no jump.
6. **Milestone 1, edge case.** At L, press W at 1,000 while lowering. Expect no `lay`, the player standing by 1,350 and the pack still worn. Then stage at (17.02, 67.64), beside the shared bench, and at any point of `src/coutts-steps.ts`. Expect no offer to lie on paving or steps.
7. **Milestone 2, player camera on a library couch.** At P, hold E for 600 ms. Expect `lay` 400 + 300 + 2,190 = 2,890 ms after the press. Roll through all four forms. No limb goes more than 0.03 m into an arm or the backrest, and on each side the body from head to heel is at most 1.27 m long.
8. **Milestone 2, wide view.** Put a fixed camera 3.0 m in front of sofa P, at (−31.497, 38.980) and 1.7 m above the floor, looking at the cushions with a 56° field. Capture the back, side and stomach forms. In all three the body rests on the cushion or arms, and the pack is where "Rolling" puts it.
9. **Milestone 2, edge case.** Use `occupy` to place a seated patron on P, as `prop` does for a low draw. Hold E. Expect no lie and no sit, because an occupied sofa has no player seat. Remove the patron and lie in the right-side form. Reload the page. Expect the player settled and awake in the same form, with no movement clip.
10. **Milestone 2, bed, sand and towel.** At B press E and expect `lay` at 300 + 2,190 = 2,490 ms. A and D roll without getting up. At (1069.54, 396.96), dry sand at −5.381 m with at least 3.6 m of sand on both sides, hold E and expect a lie. On the paved quay beside it, where `sandY` returns −4.821, expect none. Spread a towel at L with the ground set wet. Expect a lie on the towel and the refusal `wet-ground` 3 m beside it.
11. **Milestone 2, reduced towel.** Render a towel at L from 40 m, 1.6 m above the ground, in full and far versions from the same pose. No pixel differs by more than 4 of 255 in any channel, and the outline moves by less than 1 pixel.
12. **Milestone 3, sleep in the own bed.** Set bed B as `own`, time 23:00, health 60, and call `sleep` for 07:00 the next day. Expect `slept`, `woke` with cause `target` and `rested`. The minutes are 480 and health is min(100, 60 + 480) = 100. The time is exactly 07:00, the form and pack place are unchanged, and there is no arrival. Repeat with seeds 1 to 50. All 50 are undisturbed.
13. **Milestone 3, rest values.** At bed B set as `own`, start each case at 13:00 with health 60. Sleep 5, 10 and 30 minutes. Expect floor(5/10) × 10 = 0, 10 and 30 points, so 60, 70 and 90. Lie awake for 30 stepped minutes. Expect 60.
14. **Milestone 3, one consistent city.** From identical stages, sleep in the own bed once from 13:00 to 14:00, and in the other case twice, to 13:30 and to 14:00. The clock, weather reading, health and the scheduled activity of residents 1 to 100 are equal in both.
15. **Milestone 3, edge case.** Use `stop('after-skip')` to reload the page after the skip commits and before `rested`. Expect rest once, health the same as without the stop and no pending row. Load again. Health does not change. From a wide camera at W (590.8, 0.0645, 174.2), the player is lying in bed.
16. **Milestone 4, woken, player camera.** At L with seed 5, sleep from 13:00 to 21:00. The first event is `woken` at 14:48:14 (slot 14:40, u = 0.01237 < p = 0.01653). Expect to wake then, credited with 108 minutes, so health is min(100, 60 + 100) = 100. A resident with a numeric city ID stands 1.4 m away, is in `crowd.selected` and speaks one captioned line. The talk offer appears.
17. **Milestone 4, moved along, wide view.** At L with seed 2, sleep from 23:00 to 06:00. Expect `woke` with cause `law` at 01:23:10 (u = 0.04788 < 0.09516). From LW an officer stands 1.6 m from the player. Rise and walk 25 m within 60 s. Expect `complied`, no fine and no wanted level. Lie down again at L and press G. Expect "You've been asked to leave."
18. **Milestone 4, refusing.** Repeat check 17 and stay. Expect the second line at 20 s and `refused` at 60 s.
19. **Milestone 4, library.** At P, call `sleep` for 21:30 from 13:00. With seed 3 expect `woken` at 18:11:32 (u = 0.01461 < 0.01653). With seed 7 there is no drawn event before 21:00, so staff wake the player at closing, 21:00:00 by the fallback hours, or at building-access-hours' own minute once installed.
20. **Milestone 4, edge cases.** At L with seed 5, force 4.9 °C and sleep two hours from 13:00. Expect to wake at 14:00:00 with a 3 s shiver and no loss of health. At 5.0 °C expect to wake at 14:48:14 instead, by the passer-by of check 16. At 5.0 °C with `path` false, expect to sleep until 15:00. Load the page before each repeat: the result is identical every time.
21. **Milestone 5, loud theft of the pack, player camera.** At L with seed 1, on the back, sleep from 23:00 to 06:00. Expect to wake at 23:24:40 (u = 0.00706 < 0.02469, loud). The pack is on the thief, who is 8 m away and running at 4.6 m/s. The pack's owner is still the player and cash is still $130.00. Hold W and Shift toward the thief from the first moment of control. Expect to reach them about 1.05 + 10.7 = 11.7 s after the veil clears, within 2 s, on a clear straight line.
22. **Milestone 5, quiet theft, wide view.** At L with seed 4, on the back, sleep from 13:00 to 21:00. Expect no interruption, waking at 21:00 and one `robbed` dated 18:07:18 (u = 0.00205 < 0.00830, quiet). From LW the pack is gone and the flattened patch is visible. No message appears.
23. **Milestone 5, how the player lies.** Repeat check 21 in other forms. On the stomach, expect the pack kept and floor(13,000 / 1,000) × 500 = 6,500 cents taken, leaving $65.00. On the right side, expect to wake at 23:24:40 with nothing taken.
24. **Milestone 5, edge case.** Repeat on the stomach with $9.00. The theft takes $0, so it does not happen, and the next event is `moved` at 23:25:15 (u = 0.01423 < 0.09516). Then reload with `stop('after-skip')` in check 22, and again with `stop('after-take')`, which stops between the inventory commit and clearing the row. Each time expect one theft in inventory, one rest receipt and no economy entry. Repeat both on the stomach with $130.00 and expect one economy entry of 6,500 cents. The bank balance never changes.
25. **Milestone 6, map audit, wide view.** Run `node tools/things/lie-down-and-sleep/audit.mjs`, which this milestone delivers. It lists every sofa, bed, park, library and beach on the map with its class and the result of the fit test. Every sofa with 1.20 m or more between its arms has the four forms, or is reported with the object that blocks it. The nine named parks are `park-closed` at 23:30 and `lawn-day` at 13:00. The report states the Arts Quad result. Capture the Silver Lake beach from over the water at (1069.54, 420), height −2.38 m, looking at (1069.54, 396.96), with a person on a spread towel.
26. **Milestone 6, player camera and edge case.** At the SLC sofa (−244.390, −170.961) on level 1, first expect no offer, because a patron sits there. Remove the patron with `occupy`, set `path` to false so that nobody interrupts, lie down, sleep from 13:00 to 14:00 and get up. Expect to wake at 14:00. The class is `lounge` at 13:00 and at 03:00, and there is no closing event. In the PAC, six towels lie on the six chairs named under Coverage.
27. **Milestone 6, performance.** With 24 towels spread around L and the player lying, `stats()` reports at most 2 towel draws, 27,648 towel triangles and 2.0 MB of towel textures. Over 600 stepped frames this item's update averages at most 0.05 ms and never exceeds 0.5 ms. A 24-hour `next` has 144 slots with 3 kinds each and averages at most 5 ms over 100 runs, timed as one set. These three times are chosen and unmeasured. Before milestone 1, record the frame time at L without this item, and report the difference.

### Values to confirm from footage

A person who can play video must count one complete lie-down, wake and rise in RDR2 or GTA V ([candidate clip, not checked](https://www.youtube.com/watch?v=3KXN1Zl-FPQ)), record the timestamp and frame rate, and compare them with the chosen hold, pack, roll, quick rise and camera times and the thief's start and speed.

## Out of scope

- The dial and waiting on a seat, the automatic save, sitting anywhere else, and bed and sofa models.
- Everything the neighbours under Interfaces own, including rent, bans, arrests, pursuit and robbery while awake.
- Residents' own bedtimes, dreams, tiredness and any sleep meter.
