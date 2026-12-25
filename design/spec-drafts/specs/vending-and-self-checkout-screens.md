# Vending machines and self-checkouts

## Summary

Every snack and drink machine in the game becomes a working machine that takes coins or a card, turns a coil and drops a real item into its tray. Now and then the item sticks. The player can buy again, get a refund from a newer machine, ask staff, or put both hands on the machine and heave it back and forth until the item falls. A well-timed heave may drop two items, the noise brings staff, and a heave too many tips the machine over and knocks the player down. Self-checkouts scan and weigh each item, say in plain words when the weight is wrong, give the shopper time to fix it and then call an attendant who walks over and helps. All 195 machines on the map and every self-checkout placed by the checkout item use these rules.

## References

All pages were read on 23 December 2026. No footage was timed and the game was not run for this spec. Every feel timing is chosen, computed from a stated formula, or taken from a project spec. Compare the core action with footage in the running game before accepting milestone 3.

|Source|Date|What it shows and what to take|
|---|---|---|
|[UPI, "Doctor says soda pop vending machines can kill"](https://www.upi.com/Archives/1988/11/10/Doctor-says-soda-pop-vending-machines-can-kill/4696595141200/)|10 November 1988|A loaded drink machine weighs about 1,000 lb (454 kg), carries its cans high up, and tips with 180 lb of force (801 N). Take the mass and force.|
|[Cosio, "Soda pop vending machine injuries", JAMA 260(18)](https://pubmed.ncbi.nlm.nih.gov/3184337/)|11 November 1988|Read only as a search summary. Fifteen people were hurt, and three died, when machines they rocked fell on them. Take the cause.|
|[Death by vending machine, Wikipedia](https://en.wikipedia.org/wiki/Death_by_vending_machine)|Undated page|Take the warning label that makers added.|
|[SureVend delivery sensor](https://monumentalvending.com/surevend/)|Undated page|Light sensors see whether a product fell. The machine tries up to three times, then offers another selection or a refund. Take this for newer machines.|
|[AMS 39 snack machine](https://www.amequipmentsales.com/product/ams-39-snack-vending-machine/)|Undated page, search summary|A real snack machine weighs roughly 550 to 850 lb. Take 370 kg loaded, 816 lb.|
|[US patent 7,044,370](https://patents.google.com/patent/US7044370B2/en)|Filed 1 July 2002, published 16 May 2006|On a mismatch the shopper is asked to take the item out and scan it again. If that fails, an attendant is called, who can override. Take the order of events. It gives no tolerance in grams.|
|[University of Waterloo, vending machine story](https://uwaterloo.ca/news/meet-students-broke-vending-machine-story)|2024|Campus machines were removed after an error screen revealed a face-analysis program. No machine in the game has a camera.|
|[GTA V vending machine, Franklin](https://tenor.com/view/gta-v-franklin-clinton-vending-machine-cola-soda-gif-6158286616540456160) and [Trevor](https://tenor.com/view/grand-theft-auto-v-trevor-philips-vending-machine-soda-sprunk-gif-12917455244952397295)|Undated clips, known only by title|Count frames from press to hand contact, to can in hand, to movement returned.|

I found no published list of campus machines, so placement keeps the game's positions.

Project sources are [reach-and-press](reach-and-press.md), [checkout-counters-and-tills](checkout-counters-and-tills.md), [player-ragdoll-and-get-up](player-ragdoll-and-get-up.md), [economy](economy.md), [damage-model](damage-model.md) and the code named below.

## Player experience

**Buying.** Behind the lit glass are rows of packets on coils, each with a price and a two-digit code. I look at the one I want and press E. My hand pays and presses two keys, one coil turns, and the packet slides forward, tips and lands with a thud. My hand comes out of the tray holding it. That is one press, as in GTA V. If I would rather feed coins, I look at the slot and press E for each one.

**Stuck.** The coil stops and the packet hangs by one corner over the drop. A newer machine notices, turns twice more and gives the money back. An older one just says "THANK YOU". I can see the packet hanging, so I know what happened.

**Rocking.** I press E again. Both hands go to the front of the machine and I heave. The back lifts a little, the feet bang down and every packet trembles. The machine keeps rocking by itself. If I pull again just as it swings towards me, it lands harder. If I pull while it is falling away, my effort is wasted. The frame creaks near the point of no return. The hanging packet jerks loose. Sometimes the one behind it comes too.

**Going too far.** The machine leans towards me and does not go back. I can run out to the side. If I stay, it knocks me onto my back and comes down where I was standing.

**Staff.** The first bang makes a nearby employee look up. If I keep going they walk over, open the door with a key and hand me my packet. If two came down, they ask about the second one.

**Self-checkout.** I press E for each item. The scanner chirps, the item goes into the bag and its line appears on the screen. If I drop something straight into the bag, the machine says so. I take it out and everything carries on. If I ignore it, the light turns amber and the attendant comes, looks in the bag and touches the pad on the back.

**A good version and a bad version.** In a good version I can feel the timing, the packet falls because the machine landed hard, and the machine falls because I kept pulling. In a bad version a prompt says "Shake for free snack", a dice roll decides after a canned animation, or the self-checkout complains about a correct item and will not say what it wants.

## Behaviour and numbers

Money is in whole cents. One step is 1/120 s, the physics rate. Every value is chosen unless the text gives a source.

### The two machine kinds

|Value, in metres and kilograms|Snack|Drink|
|---|---|---|
|Body height H, depth D and width|1.923, 0.815, 1.110|1.831, 0.818, 1.106|
|Loaded mass m|370|454|
|Centre of mass height h|0.95|1.10|
|Centre of mass behind the front bottom edge, f|0.340|0.295|
|Centre of mass ahead of the rear bottom edge, b = D − f|0.475|0.523|
|Tipping angle, atan(f ÷ h)|19.69°|15.01°|
|Inertia about a bottom edge, I = m(H² + D²) ÷ 3|538.0 kg·m²|608.6 kg·m²|

The masses come from AMS and UPI. The sizes, h and f are chosen, with h higher for drinks because UPI says the cans sit high. The last three rows are computed.

Today size goes by place, not by kind. Both shared props in `src/furniture.ts` have the snack size above, and both Physics machines the drink size, with shelves from 0.633 to 1.609 m and a tray at 0.409 m. The new models use one size per kind and the Physics shelf and tray heights. The four machines in `src/coutts.ts` stand only 0.883 m apart, so they overlap by 0.227 m today. Build a variant 0.86 m wide for those four. Every other spacing I found is at least 1.115 m.

The drink values agree with UPI: 454 × 9.81 × 0.295 = 1,314 N·m, which 801 N reaches at a height of 1.64 m.

A snack code is a shelf digit, 1 to 5 from the top, and then a column digit, 0 to 6 from the left. Existing gaps in the prop stay as gaps and have no code. A drink machine has eight codes, 1-0 to 1-3 and 2-0 to 2-3.

Each snack coil holds 8 units and each drink column holds 20. A machine starts with 3 to 8 snacks, or 8 to 20 drinks, in each column, drawn evenly from the machine's seed. At 06:00 each day every column returns to full until job-vending-restocker takes this over. Use the game clock's `registerSchedule` at minute 360, and on load compare the saved last refill date with `now()`, so a missed refill still happens once. An empty column shows its bare coil and the display reads "SOLD OUT". No money moves.

### Paying

- A snack costs 300 cents and a drink costs 200 cents, tax included. These are the prices in `src/city-state.ts` today. At 13% they contain 35 and 23 cents of tax, which is round(price × 13 ÷ 113).
- The player's aim selects the unit. The ray through the crosshair picks the coil it meets behind the glass. If it meets none, the machine uses the default codes in reach-and-press, 2-1 for a snack and 1-0 for a drink, or if that is empty the lowest code with stock.
- **One press.** E on the front of the machine does the whole purchase. It uses the card if the player owns an accepted card with enough money and otherwise uses coins. Today the player has no card and the chequing account opens at 0 cents, so purchases use cash until banking-and-cards exists.
- **Coins by choice.** E on the coin slot inserts one coin, the largest that does not exceed what is still owed, from 200, 100, 25, 10 and 5 cents. A snack takes 200 + 100 and a drink takes one 200. Coins are 0.35 s apart.
- **Credit** is shown on the display and still belongs to the player. It is kept in an escrow account owned by `player`, one for each machine. E on the front with enough credit buys with it and returns change. Credit cannot exceed 1,000 cents, and a coin that would pass the limit drops into the return cup.
- **Coin return.** E on the lever gives back all credit in the fewest coins, 0.12 s apart, into the cup. A cup not emptied within 60 s leaves the coins in the world for loose-change-and-coin-flips.
- **Refusal.** With too little money the display blinks the price twice in 0.8 s, as coin-operated-amusements does, and two 80 ms tones at 400 Hz play. Nothing is charged. A slow card answer follows reach-and-press and counts as refused after 5 s.
- Keys are 0.28 s apart, with contact and return from reach-and-press. The sale becomes final at the contact of the last key.

### Dropping the item

The coil makes one turn in 1.2 s, starting 0.10 s after the sale is final. The unit is released at 1.05 s of that turn and falls freely to the tray in √(2 × drop ÷ 9.81): 1.20 m in 0.49 s from the top shelf and 0.224 m in 0.21 s from the bottom one. A drink rolls out 0.60 s after the sale and stops within 0.25 s.

If the player still stands within 0.90 m of the tray and has pressed no movement key, the hand reaches in as the item lands, using the existing 0.72 s collect motion. The item is in the hand at 0.36 s. Otherwise it stays in the tray, and E picks it up. A tray holds six items. With six inside, the machine refuses a sale and shows "EMPTY TRAY".

The game lets the player have one food or drink at a time, in the hand or the bag (`d.item` and `book.food`). A unit in the tray is therefore only a line in the machine's own save, with its code and owner, and becomes an inventory unit when the hand collects it. A second unit waits there until the first is eaten, given or put down. The paid unit is always collected first.

A bought snack or drink heals exactly as it does today. A collected snack is today's `bakery-1` record, a 150 g cookie in 2 portions, and a drink is `bottle-1`, in 3 portions. New packet designs change only the look until food-and-drink-items adds records.

### Jams

- On each player sale a snack jams with probability 0.06 and a drink with 0.02. That is one snack in about 17.
- 40% of machines, chosen by seed, are newer and have a drop sensor. They wait 0.8 s, then turn up to twice more. Each extra turn frees the item with probability 0.5, so 0.06 × 0.25 = 1.5% of their snack sales end stuck. They then refund the exact price to the source that paid and show "SORRY. MONEY RETURNED." The snack stays hanging and belongs to the operator.
- The other 60% are older. They show "THANK YOU" and keep the money. The machine records that the stuck unit belongs to the buyer.
- Buying the same code again always pushes the stuck unit out. The newly bought unit follows it unless it draws a jam of its own.
- A stuck snack hangs from the coil at 25° with its lower corner 0.04 m past the shelf lip. A stuck drink lies crossways in the slot with 0.05 m showing. Both can be seen from 2 m.

### Rocking

**Taking hold.** The offer appears only while a unit is stuck and reads "Hold the machine", which names the action and not an outcome. E moves the player to a point 0.60 m in front of the body, centred, and puts both palms flat on the front frame at 1.35 m, 0.30 m each side of the middle (chosen). Palms at the corners, 0.555 m out, would need longer arms than the 0.576 m from shoulder to wrist in reach-and-press. The body leans in from the hips until the palms touch. The reach takes at least 0.30 s, and the first heave starts at contact. E aimed at the keypad, slot or tray still does those things.

**Heaving.** Each further E is one heave, a pull of 1,350 N at 1.35 m for 24 steps (0.20 s). This is chosen, and stronger than a real person, so that two or three good heaves matter. A heave can start 42 steps (0.35 s) after the last one started. A press in steps 0 to 23 is ignored. One press in steps 24 to 41 is remembered and starts at step 42. Holding E does not repeat.

**The swing.** Lean θ is positive towards the player and is the only thing that moves, so neighbouring machines are never touched. Use this rule exactly, in radians, in each step:

```
T = 1350 × 1.35 if a heave is active, else 0
if θ > 0:       T −= m·g·√(f²+h²)·sin(atan(f/h) − θ)
else if θ < 0:  T += m·g·√(b²+h²)·sin(atan(b/h) + θ)
else if ω = 0:  T = max(0, T − m·g·f)
ω += T / I / 120;  next = θ + ω / 120
if next crosses or reaches 0 from either side:
    landing speed = |ω|;  ω ×= 0.85
    if |ω| < 0.05: ω = 0 and next = 0, else next is 1e−9 on the new side
if next < −atan(c / H):  next = −atan(c / H);  ω = 0.3 × |ω|
if c = 0 and next < 0: next = 0 and ω = 0
θ = next
```

Here g is 9.81 m/s² and c is the clear gap behind the machine in metres. Each placement stores c, up to 0.10 m. Measure it from the drawn wall, not with a sweep, because the brick behind the foyer machines is drawn with `m.box`, which adds no collision. The foyer value is 0.077 m, from the brick face at −40.4355 and the machine's back at −40.512. The factors 0.85 and 0.3 are chosen.

I ran this rule by itself in Node. The results are arithmetic, not a test of the game. The table lists only landings from a lean towards the player. A machine with a gap also lands from behind. With heaves at 0 and 84 and a gap of 0.05, every landing of at least 0.30 rad/s is 0.392 at step 58, 0.320 at 83, 0.769 at 216, 0.434 at 233 and 0.354 at 273. All of these count for noise and for freeing units.

|Machine, gap c|Heave starts (steps)|Peak lean|Main landing speeds (rad/s)|Result|
|---|---|---|---|---|
|Snack, 0.05|0|1.99°|0.392|Settles|
|Snack, 0.05|0, 84|10.05°|0.392, 0.769|Settles|
|Snack, 0.05|0, 84, 250|10.05°|0.392, 0.769, 0.634|A late third heave does less|
|Snack, 0.05|0, 84, 225|17.95°|0.392, 0.769, 0.894|A near miss|
|Snack, 0.077 (foyer)|0, 84, 225|16.54°|0.392, 0.769, 0.884|Settles|
|Snack, 0.10|0, 84, 250|past 19.69°|0.392, 0.769|Tips at step 319|
|Snack, 0|0, 59, 142, 238, 338|6.11°|0.392, 0.570, 0.647, 0.651, 0.586|Never tips|
|Drink, 0.05|0, 71|7.45°|0.326, 0.651|Settles|
|Drink, 0.05|0, 71, 210|past 15.01°|0.326, 0.651|Tips at step 274|

One heave never tips either machine. Pressing at the fastest rate mostly fights the swing, but can still tip a machine with a gap after several seconds.

**What the player sees and hears.** The back edge lifts by D × sin θ, which shows the lean. Hanging units swing with the machine. Each landing plays a sheet-metal bang whose level rises evenly from −18 dB at 0.10 rad/s to 0 dB at 0.90 rad/s. A frame creak starts at 60% of the tipping angle, 11.8° for snack and 9.0° for drink, and is full at 100%. The inside light flickers for 0.15 s after a landing above 0.60 rad/s.

**What falls.** When a unit jams it draws a hold value a, evenly from 0.30 to 0.85 rad/s for a snack and from 0.25 to 0.65 rad/s for a drink. The unit behind it gets a + d, with d drawn evenly from 0.05 to 0.45 rad/s. A landing at or above a value frees that unit, on that step. At most two units fall in one hold, and only from the stuck column. For landings of 0.392 and then 0.769 rad/s, a snack falls alone at the first in 16.3% of jams and at the second in 44.2%. Two fall at the first in 0.4% and at the second in 24.3%. In 14.8% it is still stuck. A snack machine flush to a wall reaches only 0.651 rad/s, so (0.85 − 0.651) ÷ 0.55 = 36% of its jams need staff or another purchase.

**Letting go.** Any movement key, Escape or a hit lets go. The hands leave in 0.12 s, an active heave ends at once and the machine swings on. The player also lets go after 3.0 s with no press, or when the item has fallen and the machine is at rest.

### Tipping over

1. At the tipping angle the heave ends and no more heaves are accepted. A loud creak plays. Movement starts on the step of the key press. At the running speed of 5.8 m/s, reached in 0.30 s, the player covers the 0.81 m to the side in about 0.29 s. Walking at 1.93 m/s is too slow. The fall zone is the machine's width plus 0.25 m each side and 1.923 m or 1.831 m forward.
2. If the player stays, they brace. Their centre is held at max(0.60, 1.35 × tan θ + 0.12) m from the body front, so the chest meets the face just as tipping begins (1.35 × tan 19.69° + 0.12 = 0.60).
3. At 35° anyone inside the fall zone whose body meets the face is knocked down. They get 240 N·s straight away from the machine, which is 240 ÷ 75 = 3.2 m/s, the existing knockdown limit for a 75 kg body. The machine loses the same impulse at 1.35 m, so ω falls by 240 × 1.35 ÷ I, 0.602 rad/s for snack and 0.532 for drink. The slowest fall has 0.695 and 1.002 rad/s at 35°, so 0.093 and 0.470 are left. If two people are hit, ω is never set below 0.05 rad/s.
4. Submit one damage-model impact with the machine's mass and the face speed at the chest, ω × 1.35 ÷ cos 35°. The slowest snack fall gives 1.15 m/s and floor(1.15 × √(370 ÷ 60)) = 2 points. The slowest drink fall gives 1.65 m/s and floor(1.65 × √(454 ÷ 60)) = 4 points. Later touches in the same fall do no more harm. Damage-model already bills every physics `impact` event between a moving body and a person, so the machine must never collide with people in the solver, or one fall is charged twice.
5. The machine continues to the floor. If its face meets a person lying down, it stops there, passes no load to them, and waits. It rests against any solid in the way. One of height s at distance p from the front edge stops it at 90° − atan(s ÷ p), provided √(s² + p²) is less than H. If the opposite wall is less than 1.10 m away the machine leans on it before 35° and nobody is knocked down.
6. A person still under the face when their fall settles is drawn away from the machine at 1.6 m/s until clear, or to the nearer side if the way back is blocked. The longest sideways move is 1.110 ÷ 2 + 0.25 = 0.81 m, or 0.50 s. No call draws a fallen body along today, so milestone 4 adds one to `src/things/physics-and-ragdoll/falls.ts`, and the rise waits for it. Today's rise is forced after 1.65 s of support and takes 0.95 + 0.55 s, so the person stands within 3.15 s if there is room, plus any drawing time after 1.65 s. Player-ragdoll-and-get-up will replace this with its own 3.00 s deadline. The machine then finishes its fall.
7. On the floor the machine makes a crash, the light flickers for 2.0 s and goes out, and the glass shows cracks. The stuck unit and the one behind it slide out beside the machine if they had not fallen. It drops nothing else.

The machine does not bounce or slide. Residents follow the same rules as the player. Animals inside the zone at 20° run clear, and one that cannot is pushed by physics to the nearer side.

### Noise and staff

Each landing at or above 0.30 rad/s emits a perception `impact` sound, 16 m. A machine reaching the floor emits `crash`, 64 m. Perception takes off 4 m for glass, 8 for a door, 16 for a wall and 24 for a floor, so an `impact` never passes a wall and staff must share the open space.

A staff member is an employee on duty in the same building who heard the sound and has a walking route of 60 m or less. The nearest one responds. Nobody like this exists today. A worker is a room patron whose action is `counter`, `staff` or `barista`, who stands still, exists only while in `crowd.selected`, and has no duty state. I found none for the Physics foyer. Milestone 5 builds the duty check, the reply to a sound through perception's `listen`, and the walk through navigation's `plan` and `guide`, which takes the numeric city ID. If no route is found, nobody comes.

- At the first landing heard they look towards the machine for 1.5 s.
- At the third landing heard within 10 s they walk over at 1.3 m/s.
- At a crash they run over at 2.5 m/s and ask whether anyone is hurt.
- If the player talks to them, from at most 2.95 m as for any talk, about a unit stuck within 20 m of them, they walk over at 1.3 m/s.

At the machine a staff member stops 0.9 m away, speaks one line, opens the door with a key in 1.5 s and hands over the unit in a further 2.5 s. They hand it over only if the machine recorded the player as the buyer. A refunded unit, or an unpaid second one still in the tray, goes back on its coil. If they saw the player collect the second one, they ask for it. The player can hand it back with E, pay its price, or walk away. Walking away emits one perception event with action `unpaid` and records the unit in inventory as taken, as a stolen snack is today. Gossip carries only the station story, so nobody spreads this. If nobody saw it, nothing happens. Seeing needs a clear line within 55° to the side and enough light at the tray, and some rooms give perception a light of 0. Milestone 5 therefore adds each lit machine to the lamps of the existing live scene, not a new scene, because perception uses only the newest one that answers.

With no staff on duty nobody comes. A resident within 6 m who heard it looks up and may say one of four short lines, at most once in 10 minutes.

**A fallen machine** stays on the floor as a solid obstacle until two people raise it in 6.0 s. The staff member calls a second person, who walks there, and raises it alone after 120 s if none is available. With no staff it is raised at 06:00. After raising it carries an "OUT OF ORDER" sheet and sells nothing until the next 06:00.

### Residents

Residents do not buy from machines today, so milestone 5 adds it. Their purchases jam at the same rates. A resident with a stuck unit heaves once with probability 0.5, then leaves. One heave cannot tip a machine. The unit stays hanging if it did not fall, and the player may find it.

### Self-checkout weighing

The checkout item owns the kiosk, payment and session. This item owns what the scale accepts, the words and the screen.

- Expected weight e is the unit's own mass: tare plus remaining net grams from food-and-drink-items, or the mass from its inventory record.
- The scale shows multiples of 5 g and is stable after 0.40 s without a change of 5 g or more.
- Allowed difference is t = min(50, max(5, round(0.05 × e))) grams. It is 5 g up to 100 g and 50 g from 1,000 g. The pad's limit is 10,000 g.
- An item is accepted when the change since the last accepted weight is within t. The scale then takes the new reading as its base, so small errors never add up.
- Units below 10 g expected are accepted without a weight, because 5 g would then be half the item.

|Situation|Detected when|Words on screen and spoken|
|---|---|---|
|Weight rises with no item waiting|Stable rise of 10 g or more|"Something is in the bag that I have not scanned. Please take it out."|
|Weight does not match|Stable, outside t|"That does not weigh what I expected. Please take it out and scan it again."|
|Item not bagged|10 s after the scan|"Please put the item in the bag."|
|Weight falls|Stable fall of 10 g or more before payment|"Something left the bag. Please put it back."|
|Scale is slow|2% of correct items|"One moment. Checking the weight." It clears by itself after 1.5 s and never calls anyone.|

**Order of help.** The shopper has 8 s to fix a problem, shown by a ring that empties on the screen. Fixing it clears the message within one stable reading. If the time runs out, or a third problem occurs in one session, the station enters the checkout spec's `assistance` state, its beacon turns amber (#db920f) and the attendant is called. Payment is refused while a problem is open. Items are never removed from the basket automatically. The checkout spec as written sends weight problems to `assistance` at once. It must ask `weigh` first, so that these 8 s come before the state. Its other causes, such as an unknown code, still go there at once.

**Scanning or not.** E on the scanner passes the next unit over it and into the bag in one press, as the checkout item defines. E on the bagging pad puts the next unit into the bag without scanning. No prompt mentions stealing. Entering loose produce as a cheaper kind passes the scale, but staff may notice it through perception.

**Weighed produce.** A unit sold by weight is placed on the scanner window. The screen shows four pictures at a time and E chooses the one aimed at. The line price is max(1, round(k × w ÷ 1,000)) cents for k cents per kilogram, supplied by the stock owner, and w grams. A reading below 5 g is refused. A product priced per unit keeps that price.

### The attendant

One attendant serves all self-checkouts in a store and takes calls in the order they came. Milestone 7 creates them. Lanes 2, 5 and 8 at T&T have a register but no cashier and no buying point today, because `checkout()` in `src/shops-market.ts` skips every third lane. The attendant walks at 1.3 m/s to the point behind the kiosk. The lanes are 3 × 2.181 = 6.54 m apart, or 5.0 s, and the longest walk is 13.09 m, or 10.1 s. They look at the bag for 1.5 s and press the rear pad in 0.5 s.

- An unscanned item in the bag is added to the list, or taken out if the player presses E on it first.
- A wrong weight is accepted if the unit scanned is the unit in the bag. Otherwise the line is corrected.
- After help the problem count returns to zero, the beacon returns to green and the session continues with the same basket.

If the attendant is busy the screen says "Someone is coming" and shows how many people are ahead. If nobody is on duty, or none arrives in 45 s, the screen offers "Leave the basket here", which returns the unpaid units to the store. An attendant never touches the player or blocks the way out.

## States and edge cases

**Machine states.**

- Ready goes to credit when a coin is accepted. Ready, credit or stuck goes to paying on a purchase, then to turning when the sale is final, or back if payment is refused.
- Turning goes to ready when the item lands, or to stuck on a jam.
- Stuck goes to held when hands touch. Held goes to swinging when they leave a moving machine. At rest, both go to stuck if the unit still hangs, and otherwise to ready.
- Held or swinging goes to tipping past the angle, then to propped while a person is under the face, then to down on the floor or a solid.
- Down goes to raising when staff lift it, then to out of order, then to ready at the next 06:00.
- No power is a flag beside any state.

**One timeline for a heave.** E goes down at step 0, and the machine is claimed on that step, so other users are refused. Hands touch after the reach, at least 36 steps later, and the first heave begins then. A release of E does nothing. A movement key before contact cancels with no sound and no claim left. After contact it lets go in 0.12 s. If the machine is no longer stuck when the hands arrive, they rest on it for 0.20 s and return, which is the miss. `grabbed` fires at contact, `dropped` at the freeing step and `down` at rest.

**The player leaves, enters a car, is arrested or is hit.** The player lets go and the machine finishes on its own. After a hit the hands leave on that step and the fall or stagger wins.

**Hands full.** Heaving needs both hands empty. An item that fits the bag the player carries is stowed first through held-props-and-grips. Otherwise the hold is not offered. Buying is unavailable while the player has any food or drink, in the hand or the bag, as today. Staff still help, and leave the unit in the tray.

**Two people.** One person holds a machine at a time. A second waits or uses the next machine.

**Someone standing in the fall zone.** Residents within 2.5 m who see a lean above 60% of the tipping angle step back to 2.5 m. One with no way out is knocked down like the player.

**Walls, glass, doors and floors.** Taking hold needs an unblocked line from chest to machine, with no more than 0.30 m of level difference. Closed glass blocks it. An open door in the fall zone swings away if it can, and otherwise stops the machine as a solid. The machine cannot fall through a floor or a window. Glass takes the impact as a solid of the machine's mass and its owner decides whether it breaks. A ceiling below √(H² + D²) = 2.09 m stops the lean at first touch. Check this before offering the hold, against collision and against a stored height for things that are only drawn. The Physics & Astronomy sign over the foyer machines is only drawn, and its lowest edge, 1.905 m above the floor, is in the way. Milestone 1 raises the sign, its blue face and its label by 0.25 m, which still fits below the 3.025 m top of the brick.

**Power cut.** The game has no building power state today. Milestone 2 supplies `setPower(id, on)`. Without power the light and display go out, coins and cards are refused, credit is kept, and a turn in progress stops until power returns. Rocking still works.

**Money fails part way.** Coins become credit only after the transfer succeeds. If the sale is refused after the card is read, nothing turns. Before settling, the machine saves its intent: producer, serial, code and buyer. On load it asks economy's `receipt(producer, serial)`. If the row is there and the unit was never delivered, the unit is placed in the tray. If the answer is `missing`, nothing was charged and the intent is deleted.

**Late results.** Every request carries the machine's generation number, raised at each state change. An answer with an older number is dropped, and money it moved is refunded.

**Save and reload.** Save only machines that differ from their seed: stock, credit, stuck column with its two hold values and its buyer, tray units, state and the time it ends. A swinging machine loads upright and at rest with its unit still stuck. A tipping or propped machine loads as down, and the player loads standing 0.60 m outside the fall zone.

**Leaving the area.** A machine that unloads while swinging settles upright. One that is tipping becomes down.

**Self-checkout interruptions.** Walking more than 2.0 m away pauses the session and keeps the basket for 60 s. Then the attendant clears it. Shop-purchase-interface reports walking out with unpaid units. On reload an open problem is measured again from the bag. If the store closes, an open session may finish and no new one starts.

**Weather and time.** All known machines are indoors, so weather changes nothing. Displays dim to 60% brightness between 23:00 and 06:00.

## Interfaces

### Provided

The feature is `src/things/vending-and-self-checkout-screens/`, a `Thing` whose `requires` holds only modules that exist today: economy, inventory-and-ownership, food-and-drink-items, held-props-and-grips, physics-and-ragdoll, player-controller, damage-model, perception, navigation, resident-model, character-animation, game-clock, interaction-arbitration, player-activity-state, audio-system, localized-text-system, ui-framework and save-state. An unknown name there stops the game from opening, and `ctx.get` throws for a name not in the list, so nothing can be optional. The change that builds reach-and-press or player-ragdoll-and-get-up adds its name to `requires` here and removes the fallback. Other later items list this feature in their own `requires`.

An error in `setup` stops every feature and the map. So setup never throws for one bad machine: it logs the ID and leaves a static prop that sells nothing.

- `machines()` and `machine(id)` give kind, place, pose, state, credit, stock, stuck unit and operator.
- `place({id, kind, room, pose, operator, sensor?})` adds a machine and returns `{ok, remove}`.
- `quote(id, code)` and `buy(actor, id, code, tender)` run a sale. `returnCoins(actor, id)` empties the credit.
- `hold(actor, id)`, `heave(actor, id)` and `letGo(actor, id)` are what the E press calls, so residents and tests use the same path.
- `restock(id, code, units)`, `openDoor(id, actor)` and `collectCash(id, actor)`.
- `on(kind, fn)` reports `paid`, `credit`, `returned`, `jammed`, `refunded`, `grabbed`, `landed`, `dropped`, `tipping`, `struck`, `down`, `raised`, `soldOut`. Each event has a machine, actor, step and serial. An unknown kind throws. Listeners run after the step, and one that throws is logged and skipped.
- `weigh(session, reading)` returns accepted or a named problem, and `onProblem(fn)` reports each problem, its fix, the call and the help given.

### Hooks for items that depend on this one

|Item|Hook|
|---|---|
|campus-vending-microwaves|`place` for its real spots, `machines()` for queues, and the `quote` price table by campus operator|
|job-vending-restocker|`restock`, `openDoor`, `collectCash`, `soldOut`, and a switch that ends the 06:00 refill for machines on its routes|
|loose-change-and-coin-flips|`returned` with the coins left in the cup and their owner|
|job-grocery-clerk|`onProblem`, and the attendant role, which the player may fill at the rear pad|

### Used

- **reach-and-press**, not built. Register keypad, reader, slot, lever and screen as its control kinds. Until it exists use the `pickup` activity and the current 0.72 s collect motion, with contact at 0.36 s, and play the heave's arm pose from this feature.
- **checkout-counters-and-tills**, not built. Use its service "Checkouts" for sessions, scanning, states and the rear pad. Its spec has no weighing call, so it must add one that asks `weigh` at each bag reading. Until it exists, milestone 6 stands a plain kiosk of its stated size, 1,200 × 1,550 × 750 mm, at T&T lane 5, and milestone 7 at lanes 2 and 8, with a small session that has the same states and takes no payment. The change that builds Checkouts deletes these.
- **shop-purchase-interface** has no spec yet. It must supply the basket as an ordered list of unit IDs and report leaving without paying. Until then milestone 6 adds an action point at the kiosk that gives the fixed basket of check 20.
- **supermarket-and-grocer-interiors** has no spec yet. It must supply kiosk places and an attendant post for each store. Until then only stores placed by the checkout item have them.
- **player-ragdoll-and-get-up**, not built. Send `requestFall` with the decision already down, the source machine and the 240 N·s impulse marked as not yet applied. Until it exists call `knockDown(rig, [x, 0, z], true)`, which applies the impulse itself. The first argument is the binding returned by `bindRig`, not an ID. The `true` forces the fall, because rounding can put 240 N·s just under the limit of 3.2 × mass. It still refuses a person who is seated, driving, in custody, swimming or already rising. The machine then stops on that person as in step 5 of the tipping rule.
- **physics-and-ragdoll.** The moving machine is one driven body registered with `registerBody` and moved with `drive`, always starting from its current pose. Give it `group: 'vending'` and `accepts: ['solid', 'thrown', 'car']`. The player's capsule accepts only `solid`, so it cannot stop the swing, and rigs are in group `actor`, so the solver never hits them. Find people with this feature's own `overlap` against the face. Once the machine is down and clear, register it again in group `solid`.
- **player-activity-state.** Register the activity `vending-hold`, with controlled movement until a key lets go. This feature keeps the player at the stated distance.
- **damage-model.** Call `bindOwner`, then one `applyBatch` contact with cause `impact`, the next serial, the player's current body revision, and mass, speed and `down: true`.
- **economy.** No vending account or price exists, so milestone 1 adds them. As actor `world`, open the operator's till and, at the first coin, the player's escrow for that machine. Add the prices with `registerPrices`, using `tax: 'included'`, `rate: 13` and an https source. Coins use `transfer` between the player's cash and that escrow, which is the player's because only an account's owner may move its money. Sales use `quote` and `settle` with the producer's next serial, method `cash` from the purse and `electronic` from escrow or a card. Refunds use `refund` with the operator as actor. If one is refused, the machine shows "SEE STAFF" and keeps the record.
- **food-and-drink-items.** `order` in `journal.ts` takes the money itself and refuses a price other than its own, except for a free refill. Milestone 1 adds a call there that issues an already paid unit straight to the player's hand and sets `book.food`.
- **business-hours-and-staffing and employers-and-workplaces**, not built, decide who is on duty. Until then milestone 5 counts any counter worker in the building as on duty while the building is open.
- **interaction-arbitration.** Register one adapter. Offers use slot `interact` at priority 150. It ranks a direct aim first, then priority, so the aimed control beats the machine front.
- **melee-punching** owns punches to the machine. A punch does not add to the swing.

**Which rule decides.** The swing rule alone decides lean, drops and tipping, physics where people land, damage-model health, and inventory who owns a unit. The checkout session decides whether payment may start, and the weighing rule may only pause it.

### Existing code

|Code|Change|
|---|---|
|`vendor()` in `src/furniture.ts`, the `vend` and `drinks` props|Keep the kinds and calls. Replace the mesh with this item's model and register each placement.|
|`vending()` and `lobby()` in `src/eng-physics-study.ts`|Replace the mesh. Keep the block, point and position. Delete the "Coca-Cola" label, run `npm run signs`, and raise the wall sign by 0.25 m.|
|`vend()` in `src/west-furnish.ts`, `bench()` in `src/room.ts`|Keep the collision blocks and register each machine, including those placed directly with `r.prop`.|
|`Life.charge` and `Connections.buy`|Only machine sales go to `buy` here. `src/repairs.ts` wraps `Life.charge`, so keep its signature.|
|`checkout()` in `src/shops-market.ts`|Milestone 6 replaces lane 5's register prop with the kiosk, and milestone 7 those at lanes 2 and 8.|
|`tests/eng-two.test.mjs`, `tests/health.test.mjs`, `tests/eng-physics.test.mjs`|They find the buying points by label and check they can be reached. Keep the labels and points.|
|Old saves|Every machine loads from its seed.|

Machines are baked into room meshes and into two collisions: the room barrier that stops walkers, and the static physics piece made from it. Build the meshes as their own batch, so that one machine can leave it. When a hold starts, mask the physics piece with `replaceWorld(id)`, then register the moving body, and keep the room barrier. When a machine is down, also set its barrier's `breached` flag, as damage-model does, and add a barrier for the fallen shape. Undo these when it stands again. If a step fails, undo the earlier ones and refuse the hold.

## Coverage

The count comes from the Node room build recorded in reach-and-press: 193 shared `vend` and `drinks` props and 2 Physics machines, 195 in all. Of the shared props, 45 have a buying point within 1.2 m and 148 do not, so 47 sell today. I could not repeat that count here. `node tools/things/vending-and-self-checkout-screens/audit.mjs`, built in milestone 8, prints it by building and kind, and its number wins.

All 195 machines sell when this item is finished. The 148 without a point get one 0.60 m in front of the body. The audit lists any with less free floor than that, and the builder moves it by at most 0.30 m.

They stand in the rooms built by these 33 files in `src/`: arts, campus, city-mkv-room, city-rev-dining, city-wmrc-hall, city-wmrc-upper, coutts, davis-atrium, davis-offices, eng-earth-gallery, eng-foyer, eng-physics-study, eng-study, eng-two, field-house, health-commons, health-foyer, icefield, math-community, pac-rooms, park-gym, porter, slc, student-rooms, venues, west-jerome-commons, west-jerome-letson, west-laundry, west-mudies, west-renison-academic, west-renison-luxton, west-v1-commons and west-watson.

Body colours are drawn by seed: 50% red, 30% dark teal and 20% charcoal. Neighbouring machines never share a selection layout.

Self-checkouts appear at every station the checkout item marks as self-service, in T&T lanes 2, 5 and 8, which that spec labels as inferred.

## Art direction

**Silhouette.** Snack machines have a tall window on the left two thirds and a control column on the right. Drink machines have a lit front panel and a row of buttons.

**Materials.** Use the material library's painted sheet metal, glass, black rubber and brushed steel. Add scuffs below 0.30 m, polished paint around the slot and tray, and light wear where hands hold the front frame. Fallen machines show cracked glass and a dented top front edge.

**Text and names.** Use invented names only, "Corner Fizz" for drinks and "Goldfinch Snacks" for food. Packets use the food item's own printed designs. Each machine has an original warning sign of a figure and a leaning box, 70 × 70 mm, at 1.50 m on the control column, with the words "Do not rock. It can fall."

**Displays.** The machine display is 134 × 118 mm, amber text on black, two lines of 12 characters. Letters are 12 mm high and readable at 2 m.

The self-checkout screen is 640 × 760 pixels on the 320 × 380 mm panel, 2 pixels per millimetre. From the top it has a 60 pixel heading, eight item lines of 44 (352), a 160 message band, a 100 total band and an 88 button row. The background is off-white #f4f1e8 with ink #23282b, green #308455, amber #db920f and red #ae392d. Each state also has words and a shape, not colour alone. French text uses the same bands in letters of at least 24 pixels.

**Sound.** The coil motor is a low 95 Hz hum with a tick for each eighth of a turn. All sounds are original recordings or synthesis.

**Detail and budgets.** Every limit here is chosen and none was measured. Milestone 8 first records frame time, draw calls and triangles for the old props and corrects these numbers if they do not fit.

A machine has 6,000 triangles nearer than 8 m or while moving, 1,500 from 8 to 25 m and 250 beyond, with the units behind the glass included. The worst view may hold 6 full, 12 middle and 24 far machines: 36,000 + 18,000 + 6,000 = 60,000 triangles. Two kinds at three levels with two materials take 12 draw calls. Two moving machines with their loose units add 6, for 18 in total.

One 1,024 × 1,024 atlas holds 16 cells of 256 × 256: 12 packet faces, the keypad, the header, the notices and one spare. A colour map and a normal and roughness map, both BC7 with mips, take 2 × 1.398 = 2.80 MB. At most three self-checkout screens are live, 640 × 760 × 4 × 3 = 5.84 MB uncompressed. The others show their last image at 320 × 380. Render the snack machine beside the art-reference-set `bench`, and report its approval as pending if it is.

## Milestones

```json
[
  {"title":"Machines sell with coins and cards","goal":"The two foyer machines use the new model, aimed codes, one-press purchase, coins, credit, falling items, stock and saved state. The economy accounts, the raised wall sign, machineQA and the check runner exist."},
  {"title":"Stuck items and refunds","goal":"Items can stick. Older machines keep the money, newer ones retry and refund, buying the same code again pushes the item out, and setPower works."},
  {"title":"Rocking and dropping one or two","goal":"The player holds a machine and heaves it by the stated swing rule, with visible lean, bangs and creaks, and hold values that free one or two items."},
  {"title":"Tipping over and the knockdown","goal":"A machine past its angle falls, can be escaped, knocks down whoever stays, rests on people and solids safely and stays on the floor across a reload."},
  {"title":"Staff and the aftermath","goal":"Staff have duty and walk. They hear noise, open the machine, hand over a paid item, ask about a second one, and raise a fallen machine. Residents buy, jam and heave once."},
  {"title":"Self-checkout screen and scale","goal":"The kiosk at T&T lane 5 weighs every item by the stated tolerance, shows and speaks each problem, gives time to fix it and prices weighed produce."},
  {"title":"Attendant help","goal":"Kiosks stand at lanes 2 and 8 too. An unfixed problem brings the attendant, who clears it at the rear pad, with a queue of calls and a way out when nobody is on duty."},
  {"title":"Every machine and self-checkout on the map","goal":"All 195 machines and every self-service station use these rules at all detail levels inside the budgets, and the coverage audit reports none missing."}
]
```

## Acceptance checks

None of these checks can run today, and none has been run. Milestone 1 supplies `node tools/things/vending-and-self-checkout-screens/check.mjs N DIR`, where N is the milestone and DIR is an empty output folder, and a local-only `walk.machineQA`. Its functions are `reset(seed)`, `stand(id)`, `room(kind, gap, depth?)`, `clock(steps)`, `draw(name, value)`, `heaves(steps)`, `solid(width, height, distance)`, `person(id, x, z)`, `staff(on, distance)`, `money(cash, card)`, `power(on)`, `camera(eye, target, field)`, `capture(name)`, `pair(name)`, `trace()` and `baseline(on)`. `solid` and `person` arrive in milestone 4, `staff` in 5, `pair` and `baseline` in 8, and the rest when first used. `draw` forces jam, sensor, hold, second hold, slow scale and variant. Any unknown name throws. `money` sets cash with economy's QA `adjust`, and its card is a test account that exists only under `?qa`. Rooms, solids and people vanish on reload, so a check that reloads makes them again before it restores the save.

**Common setup.** A capture-harness case with `when: "2026-10-06T13:00:00-04:00"` and `seed: 12345`. The harness needs the local offset, so a time ending in Z would fail. Weather Clear, view 960 × 540. The harness runs 60 ticks per second and physics 2 steps in each. Its own cameras are always 56°, so the other fields below use `machineQA.camera`. Cash is 4,500 cents. Waits are for the named events, never for a number of drawn frames.

**Foyer.** The place is the Physics foyer. The player starts at 31.72381 east, 3.435 up, −64.84703 south, heading −1.107774, facing the snack machine. The normal view is the chase camera 2.7 m behind at pitch 0.133. The wide camera is at (31.22599, 5.035, −62.59786), aimed at (32.47970, 4.435, −65.01203), 60° field. Reach-and-press worked these positions out from data and nobody has visited them, so first confirm that the machine is in view. The gap here is 0.077 m.

**Open room.** `room` builds an isolated level floor under neutral light, 12 m wide and 12 m deep unless a depth is given, with one machine, its bottom front edge centred at the origin and facing +Z, and a wall behind it at the given gap. The player stands at (0, 0, 0.60). The wide camera is at (4.2, 1.6, 1.6), aimed at (0, 1.0, 0.9), 60° field.

1. **Milestone 1, normal view.** In the foyer, money(4500, none), no jam. Aim at code 2-1 and press E once. The display shows the price, coil 2-1 turns once and the unit is in the hand. Cash is 4,200 and the receipt shows 35 cents of tax. There is one `paid` and one `dropped` event.
2. **Milestone 1, wide view.** Capture the foyer wide view before a sale and at `dropped`. Both machines stand in their old positions within 0.01 m. Exactly one unit is gone from column 2-1, and no real brand name can be read.
3. **Milestone 1, coins.** Aim at the slot and press E twice, 0.60 s apart. Credit reads 200, then 300. Press E on the lever. Two coins fall and cash is 4,500 again. Repeat with cash 100. One coin goes in, the next press blinks the price twice in 0.8 s, and credit stays 100.
4. **Milestone 1, edge case.** In the foyer, money(4500, none), buy with one press, save at the `paid` event and reload the page. The unit is in the tray, one sale is recorded and cash is still 4,200. Repeat with money(0, 1000), which uses the test card. The card balance is 700 after the sale and after the reload. With stock forced to 0, E shows "SOLD OUT" and no balance changes.
5. **Milestone 2, normal view.** Force jam, older machine. Buy 2-1. The unit hangs at 25° ± 2°, is visible in the chase view, and cash is 4,200. Buy 2-1 again with the jam draw off. Two units land and cash is 3,900. The hand takes one. The other stays in the tray and is offered only after the first is eaten.
6. **Milestone 2, wide view.** Force jam with a sensor and both retries failing. The coil turns 3 times in all, "SORRY. MONEY RETURNED." appears, cash is 4,500 and the unit still hangs in the wide view.
7. **Milestone 2, edge case.** Force a drink jam, put one 200 cent coin in and press E on the front. Call power(false) 0.20 s after `paid`. The mechanism stops, and finishes from the same angle ± 1° after power(true). The bottle lies crossways, credit is 0 and cash is 4,300.
8. **Milestone 3, the swing rule.** In room(snack, 0.05) run heaves [0], [0, 84], [0, 84, 225] and [0, 84, 250], and in room(drink, 0.05) heaves [0, 71]. Peak leans must be 1.99°, 10.05°, 17.95°, 10.05° and 7.45°, each ± 0.05°. With [0, 84] the first three snack landings are 0.392, 0.320 and 0.769 rad/s ± 0.002. None tips.
9. **Milestone 3, one falls, normal view.** In room(snack, 0.05) force the hold to 0.50 and the second hold to 0.90. Run heaves [0, 84]. The landing of 0.392 frees nothing and the landing of 0.769 frees one unit. The chase view shows both hands on the machine and the lean.
10. **Milestone 3, two fall, wide view.** Repeat with 0.50 and 0.70. Both units fall on the 0.769 landing, and two `dropped` events share that step. The wide view shows two units in the tray.
11. **Milestone 3, real keys.** In the foyer with a forced jam and the hold forced to 0.90, press E, then press E again 10 and 30 steps after the first heave starts. Only the second counts, and it starts a heave at step 42. Press E at step 130 for a third heave and S at step 140. The hands are off within 0.12 s and the machine settles.
12. **Milestone 3, edge case.** In room(snack, 0) with hold 0.80 run heaves [0, 59, 142, 238, 338]. The largest landing is 0.651, so nothing falls, and the peak lean is 6.11° ± 0.05°.
13. **Milestone 4, normal view.** In room(snack, 0.10) run heaves [0, 84, 250] with the player staying. `tipping` comes at step 319 ± 2 and `struck` at 371 ± 2. The player gets 240 N·s once and one health change, floor(0.862 × 1.35 ÷ cos 35° × √(370 ÷ 60)) = floor(3.53) = 3 points. The player stands within 3.15 s of first support, plus any drawing time after 1.65 s, with no body part inside the machine.
14. **Milestone 4, wide view of an escape.** Repeat and hold D with Shift from step 325, 6 steps after tipping and 46 before the machine reaches 35°. The player covers about 1.3 m sideways by then, with no `struck` event and no damage, and the machine reaches the floor at step 437 ± 3.
15. **Milestone 4, edge case.** Repeat the escape with solid(1.2, 0.80, 1.50). The machine rests at 90° − atan(0.80 ÷ 1.50) = 61.9° ± 1°. Then, without the solid, save at step 390, reload, make the room again and restore. The machine is down, the player stands clear, and only the stuck unit and the next one lie beside it.
16. **Milestone 4, a wall behind the player.** Put solid(4, 2.4, 1.70) behind the player in room(snack, 0.10) and stay. The machine rests on the wall at asin(1.70 ÷ 1.923) = 62.1° ± 1.5° or on the player first. The player leaves to one side and stands within the time in check 13.
17. **Milestone 5, normal view.** In room(snack, 0.05, 20) with staff(on, 13), which places a test worker with a numeric city ID 13 m from the machine, use an older machine, a jam and the hold forced to 0.90. Run heaves [0, 84]. The worker looks up at step 58 and sets off at the third landing, step 216. They cover 13 − 0.9 = 12.1 m at 1.3 m/s in 9.3 s ± 1 s, then hand over the unit 4.0 s later.
18. **Milestone 5, wide view.** In room(snack, 0.05) with staff(on, 3) facing the lit tray, let two units fall as in check 10. Collect and eat the paid one, then collect the other. The worker asks for it. Handing it back with E gives no `unpaid` event. In a second run, walking 5 m away gives one `unpaid` event and one unit recorded as taken, worth 300 cents. With no staff, nobody comes.
19. **Milestone 5, edge case.** Tip the machine with no staff on duty, then restart the case with the same save at `when` 05:59 and 06:01 the next day, and 06:01 the day after. It is down, then standing with its sheet, then selling. Force a resident to jam. They heave at most once and the machine does not tip.
20. **Milestone 6, normal view.** At T&T lane 5, with this item's own kiosk if Checkouts is not built, use pose T from checkout-counters-and-tills: 301.675710 east, −0.613 up, 841.060302 south, yaw −0.893796, pitch 0.26. The basket holds a 48 g bar, a 302 g apple, a 443 g tin and a 1,040 g carton. Press E on the scanner four times, 1.5 s apart. All pass with tolerances of 5, 15, 22 and 50 g. The scale totals 1,833 g and shows 1,835.
21. **Milestone 6, wide view.** Use that spec's wide camera, from room (−21.5, 3.24, 15) towards (−21.486, 1.12, 9.54), 72° field. Press E on the bagging pad with the tin. The unscanned message shows and is spoken after 0.40 s of stable weight, and the ring starts to empty. Take the tin out after 3 s. The message clears and the beacon stays green.
22. **Milestone 6, edge case.** Feed `weigh` directly. For 443 g, readings of 421 and 465 pass and 420 and 466 fail. For 100 g, 95 and 105 pass and 94 and 106 fail. For 10,000 g, 9,950 passes and 9,949 fails. Produce at 176 cents per kilogram gives 1, 113 and 1,760 cents for 5, 640 and 10,000 g. Payment is refused while a problem is open.
23. **Milestone 7, normal and wide views.** From both cameras, repeat check 21 but leave the tin in the bag. At 8.0 s the beacon turns amber. With the attendant at lane 2 they walk 6.54 m in 5.0 s ± 0.7 s, look for 1.5 s and press the pad in 0.5 s. The tin is added to the list and the beacon turns green.
24. **Milestone 7, edge case.** Open problems at lanes 5 and 8, one second apart. The attendant goes to 5 first, and lane 8 shows one person ahead. Then, with nobody on duty, wait 45 s. The screen offers to leave the basket. Accepting returns every unpaid unit and changes no money.
25. **Milestone 8, coverage and wide view.** Run audit.mjs. It prints 195 machines, or the current count with every difference named, and lists none that cannot sell. Buy once from every machine through `buy`. The foyer and lane 5 wide views show no gap, overlap or floating machine.
26. **Milestone 8, detail levels.** In the foyer chase view, and in room(snack, 0.05, 30) with the camera 7.9, 8.1, 24.9 and 25.1 m from the machine, use `pair` to capture the same pose with automatic and with full detail. No pixel may differ by more than 6 of 255 in any colour channel.
27. **Milestone 8, performance.** At the foyer wide view, record 600 frames with `baseline(true)`, which draws the old props, and 600 with the new machines while one swings. Read `walk.info` directly after each render. The 95th percentile frame time rises by at most 1.0 ms, machine draw calls are at most 18 and machine triangles at most 60,000.
28. **Milestone 8, edge case.** Load an old save with no machine data. It opens, all machines are ready with seeded stock, and cash is unchanged. Save with one stuck, one down and one with 200 cents of credit, reload, and find all three as they were, with the same hold values.

## Out of scope

- campus-vending-microwaves: real campus spots, lunch queues and microwaves.
- job-vending-restocker: restocking and cash routes. loose-change-and-coin-flips: picking up lost coins.
- checkout-counters-and-tills: the kiosk body, scanner motion, tills, payment, receipts and age checks.
- shop-purchase-interface: choosing goods and walking out without paying. job-grocery-clerk: playing the clerk.
- banking-and-cards: card limits and PINs. The watcard item: WatCard money.
- melee-punching: punching a machine. damage-model: health. player-ragdoll-and-get-up: the motion of falling and rising.
- Breaking the machine glass to loot it is not possible.
