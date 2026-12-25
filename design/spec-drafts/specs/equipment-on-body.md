# Pockets, backpack and what is visibly carried

## Summary

Everything the player carries sits at a real place on their body. The phone and wallet are in pockets, the laptop and books are in a backpack that fills out as it is loaded, a tote hangs from one shoulder, and keys hang on a lanyard. Clothes and bags supply all the capacity. Taking something out moves a hand to that place, and a backpack takes longer than a pocket because it has to swing round and open. When a bag is dropped or stolen, everything inside goes with it in the same instant. The same rules apply to every resident who carries a real bag, across Waterloo and Kitchener.

## References

I did not play or time any video for this spec. Frame counts below come from the linked specs. Every reach time that this spec adds is chosen and must be compared with footage by someone who can play it.

* [GamingBolt on Red Dead Redemption 2](https://gamingbolt.com/red-dead-redemption-2-receives-tons-of-new-details-on-weapons-horses-visual-details-and-more), 20 September 2018, reports that carried weapons show on Arthur and the rest stay on his horse. Take the rule that a carried object has one visible place and that anything left behind is really left behind.
* [Turtle Beach on the Diamond Casino Heist](https://www.turtlebeach.com/blog/gta-online-diamond-casino-heist-payout), undated, checked 24 December 2026, says a hit in GTA Online costs 0.12% to 0.26% of the cash carried. Take the idea that a carried bag is at risk, but not the percentage.
* [Naughty Dog's interface designer on The Last of Us](https://kotaku.com/how-we-made-the-last-of-uss-interface-work-so-well-1571841317), undated in the copy read, checked 24 December 2026, says menu swaps felt clunky in fights. Take short draws with no menu.
* [TechRadar on Death Stranding cargo](https://www.techradar.com/how-to/death-stranding-cargo-management-how-to-efficiently-spread-your-cargo-weight), undated, checked 24 December 2026, describes a load that makes the character lean. Take the visible load. Reject the lean, because [direction.md](../direction.md) says the player never loses movement they did not choose.
* [Phone in hand](phone-in-hand.md) records its author's count of a real pocket reach: hand beside the hip at 0.60 s, fingers at the opening at 0.87 s, phone hidden at 1.13 s and hand clear at 1.50 s. It also records a 0.30 s phone rise in GTA V. The game's 0.54 s pocket draw is therefore faster than life.
* The [W Store Herschel Kaine backpack](https://wstore.uwaterloo.ca/products/04818-herschel-kaine-backpack-28l), undated, checked 24 December 2026, is 455 × 300 × 175 mm and 28 L, with a laptop sleeve and two mesh bottle pockets. Take the two side bottle pockets.
* The [W Store canvas tote](https://wstore.uwaterloo.ca/products/02812-cognitive-surplus-canvas-tote-bag), undated, checked 24 December 2026, is 14.5 inches high, 18 inches wide and 5 inches deep, with 12 inch shoulder straps. Take the 12 inch strap, which is 0.305 m.
* The [W Store Warriors lanyard](https://wstore.uwaterloo.ca/products/02894-warriors-lanyard), undated, checked 24 December 2026, is polyester with a metal swivel hook and is sold for keys and ID cards. A [lanyard size guide](https://printvow.com/lanyard-size-guide/), 18 November 2026, gives 36 inches as the standard length, hanging at mid-chest, with 3/4 inch (20 mm) as a common width. A supplier search result, not opened, gave 4 to 10 lb (17.8 to 44.5 N) to open a breakaway clasp.
* [Campus Guides' list for first-year Waterloo students](https://campusguides.ca/2022/03/17/essential-items-for-university-of-waterloo-first-year-students/), 17 March 2022, names a WatCard on a lanyard, a laptop, notebooks and a backpack. Take that set.
* [Apple's MacBook Air page](https://www.apple.com/ca/macbook-air/specs/), checked 24 December 2026, gives 304.1 × 215 × 11.3 mm and 1.23 kg. Keep the game's laptop, 320 × 220 × 24 mm and 1,000 g.

## Player experience

I walk along the Tatham path with the camera behind me. My backpack is slim in the morning. I put my laptop and books in it and the back of the pack fills out. The blue strap round my neck swings as I start to run, and the keys on it click.

I tap Q to get my laptop. The pack slides off one shoulder and round to my hip, a zip opens, my hands go in, and the laptop comes out in them. I am still walking the whole time. When I tap Q for my phone the hand only drops to my trouser pocket and is back in less than half the time.
I hang a tote on my free shoulder and see my food lying inside. My books are too big for my coat pockets, and the game says so, so I put them in the tote.

Someone knocks me down and my backpack comes off. The laptop is gone from my list at once, because it is in the bag on the pavement. My phone, wallet and keys are still on me. I run back, press E, and the pack goes on with the laptop inside.

In the bad version the laptop appears in my hand from nowhere, a full pack looks the same as an empty one, a dropped bag leaves its contents usable from across the street, and opening a bag stops me in the road.

## Behaviour and numbers

Lengths on the body are metres. Inventory sizes are integer millimetres and masses are integer grams, as in [inventory-and-ownership](inventory-and-ownership.md). Times are active simulation seconds. Offsets on the body use the frame of the Chest bone at rest, with x to the actor's right, y up and z to the back. The letter s is +1 on the right side and −1 on the left. "Smooth" means the existing `smoothWeight`, whose value is 0 at the start, 0.5 halfway and 1 at the end. A value marked "chosen" has no measured source.

### Where things can be

The player has these places. Inventory already enforces one unit for each socket and no change is needed for the neck, because its graph accepts any slot name that equals the unit's own `socket`. The player has a phone and a pack in Inventory today but no wallet unit, because `walletOwners()` lists residents only. wallet-and-id-cards must issue one. Until it does, checks use a fixture wallet made from `profiles.wallet`.

|Place|Inventory slot|What it takes|Limit|
|---|---|---|---|
|Two hands|`right`, `left`|One load|5,000 g and 600 mm in one hand, 20,000 g and 1,200 mm in two|
|Trouser pockets|`pocket1` left, `pocket2` right|Small articles|Each 170 × 100 × 35 mm, 595,000 mm³, 500 g, 2 units|
|Back|`back`|One backpack, in two-strap or one-strap mode|The bag's own bins|
|Shoulder|`shoulder`|One tote, satchel or crossbody|The bag's own bins|
|Neck|`neck`|One lanyard|The lanyard's `ring` bin|
|Garment pockets|A bin on a worn garment|Small articles|The garment table below|

A backpack and one shoulder bag can be worn together. Two shoulder bags cannot, and neither can two backpacks. With no pack held, `providers.ts` puts a borrowed Renison dish in the `shoulder` slot, so a dish and a shoulder bag also exclude each other. The borrower is told "Free your shoulder first". The total on the body, including the bags and everything in the hands, stays at Inventory's 20,000 g. Weight never changes walking, running, jumping, turning or stamina.

The rows this item defines or uses are:

|Unit|Outside, mm|Empty mass|Bin|Inside, mm|Volume, mm³|Limit|Units|
|---|---|---|---|---|---|---|---|
|`pack`, existing|450 × 300 × 180|600 g|`main`|400 × 260 × 150|15,600,000|10,000 g|12|
|`pack`, added|the same unit| |`sideL`, `sideR`|90 × 90 × 140 each|1,134,000|600 g each|1 each|
|`tote-bag`, from sewing|380 × 350 × 110|134 g|`main`|360 × 330 × 100|11,880,000|6,000 g|10|
|`satchel`, existing|340 × 260 × 120|400 g|`main`|300 × 220 × 100|6,600,000|5,000 g|8|
|`lanyard`, new|120 × 60 × 25|25 g|`ring`|90 × 60 × 30|162,000|150 g|6|

The side pockets are sized so that the game's 90 × 90 × 140 mm, 350 g drink fits exactly. Their 600 g limit is chosen to take a full 500 ml bottle. The lanyard's outside size is its coiled size. Its mass, ring size and limits are chosen to hold a few keys and cards. The game's key is 60 × 25 × 5 mm and 20 g, and its card is 86 × 54 × 1 mm and 5 g. Six keys use 45,000 mm³ and 120 g, so the count limit is reached first.

Use whatever definition [bags-and-carried-belongings](../wishlist/people-animals.json) later registers. That item owns the bag catalogue and models. This item owns where a bag sits, how it is reached, how full it looks, and which store receives an article.

### Capacity from clothes

`pocket1` and `pocket2` are the pockets of the trousers everyone wears by default. When a worn garment lists either name in a new `replaces` field, that default pocket stops existing for that actor and the garment's own bins take its place. A garment that lists both and has no bins has no pockets. A garment with no `replaces` field adds its bins to what is there.

|Garment type|Replaces|Bins, inside mm, grams, units|
|---|---|---|
|Jeans or trousers|both|`left`, `right`: 170 × 100 × 35, 500 g, 2 each|
|Athletic shorts|both|`zip`: 160 × 100 × 20, 200 g, 1|
|Dress or skirt without pockets|both|none|
|Hoodie|neither|`pouch`: 280 × 160 × 40, 400 g, 3|
|Coat or parka|neither|`left`, `right`: 180 × 150 × 40, 500 g, 2 each, and `inner`: 170 × 120 × 20, 300 g, 1|
|Shirt, sweater, vest|neither|none|

These sizes are chosen so that a phone fits every pocket in the table and a book fits none. A phone is 150 × 75 × 10 mm and a wallet 110 × 85 × 20 mm. Either fits the shorts, but not both. The books are 250 × 190 × 70 mm, and no pocket here is deeper than 40 mm.

The garment definitions belong to [clothing-layer-system](clothing-layer-system.md) and wardrobe-generator. This item supplies the table as defaults for a garment that has no pocket data. No garment is an Inventory unit today, so every player keeps the two default pockets until clothes arrive.

Changing a garment must move everything in its pockets in the same operation. For each displaced unit, in unit ID order, first try the new garment's pocket on the same side. Otherwise use the first destination that fits from the list in "Which store receives an article". If any one has nowhere to go, refuse the whole change and show "Empty your pockets first". Never drop a pocketed article to make a change succeed.

### Which store receives an article

Three routes in `src/things/inventory-and-ownership/city.ts` always send goods to `pack/main`: stowed food and orders not collected by hand, a bought laptop, and the car-share card. A counter purchase the player collects goes to the right hand and reaches a bag only when it is stowed. Replace the fixed destination with `destination(actor, def, exclude)`. It previews each candidate through Inventory and returns the first that fits.

`providers.ts` places the player's other keys and cards itself. Its `carry` puts fleet keys, the motorcycle key, the cab key and the Renison token in `pack/main` while the player holds the pack, and in a named pocket otherwise. The ION pass always goes to `pocket2`. Its `project` runs again on later city changes and moves a unit back whenever its place differs, so a key put on the lanyard would jump back to the pack. Change both: a new key or card uses `destination`, and `project` keeps the present place of a `key` or `card` that the requested actor already holds. Leads, dishes, bags and books keep their present rule.

1. For a card or key: `neck/ring`, `pocket2`, `pocket1`, garment pockets, shoulder bag, backpack `main`.
2. For a phone or wallet: `pocket2`, `pocket1`, garment pockets, shoulder bag, backpack `main`.
3. For a drink: backpack `sideR`, `sideL`, backpack `main`, shoulder bag.
4. For anything else: backpack `main`, shoulder bag, garment pockets, `pocket2`, `pocket1`.

Garment pockets are tried in garment unit ID order and then bin name order. A sealed, locked or removed store is skipped. A bag that is not on this actor's body is never a candidate. The order is chosen so that small things land where a person keeps them.

This order applies when an article arrives with no earlier place. When the player puts away something they were holding, [held-item-use](held-item-use.md) decides, and its order is the article's last store, then `pocket1`, `pocket2`, then worn stores.

If nothing fits, refuse before any money, title or object moves. Choose the reason from all candidate stores in this order. If no store passes the size test, say "Too big for what you are carrying" when at least one bag is worn, or "Too big for your pockets" when none is. If at least one passes size but none has the volume or unit count, say "No room left". If one has room but not the weight, say "Too heavy for your bag". If only the 20,000 g total fails, say "You cannot carry any more". The city provider's `order`, `equip`, `device` and `drive` return only true or false today, and their callers show general notices such as the $12 car-share one. Add `refusal()` to that binding. It returns the last reason, is cleared at the start of each call, and is shown by the callers in place of the general notice.

Two worked cases show the boundaries. With the starting pack empty, a laptop uses 320 × 220 × 24 = 1,689,600 mm³ and the books use 250 × 190 × 70 = 3,325,000 mm³. Together they use 5,014,600 mm³ and 2,500 g. With no bag, the laptop is refused because its 320 mm side exceeds every pocket. The card of a rented car still goes to the lanyard.

### Taking something out takes a moment

HeldUse, the service that held-item-use specifies and nobody has built, lets a store supply its own timing, called a marked route. A store without one uses 0.24 s to contact and 0.54 s to finish. This item supplies a marked route for bags and keeps those times for pockets and the lanyard. Time zero is the moment the selector confirms the choice.

|Store|Hands|Contact|Finish|
|---|---|---|---|
|Trouser pocket, coat hand pocket, hoodie pouch, lanyard ring|1|0.24 s|0.54 s|
|Coat `inner` pocket|1|0.32 s|0.64 s|
|Shoulder bag|1|0.36 s|0.70 s|
|Backpack side pocket|1|0.36 s|0.70 s|
|Backpack `main`, small article|1|0.60 s|1.10 s|
|Backpack `main`, large article|2|0.80 s|1.40 s|
|Take a worn bag off into the hand, or put a held bag on|1 or 2|0.50 s|0.90 s|

An article is large when its longest side is over 230 mm or its definition needs two hands. At exactly 230 mm it is small. The limit is chosen because a paperback fits through a half-open zip and a laptop does not. The bag times are chosen. The small draw finishes just under the 1.12 s that lifting a loose phone or order from the ground takes in `loose.ts`. The large draw is 1.40 ÷ 0.54 = 2.6 times the pocket draw, so the difference is plain to see.

Walking, sprinting, camera and look stay available during every route. Open the route as a `free` action in Player Activity. That service refuses a jump while a `free` action is open, so a jump press during a route does nothing. Every press refused during a route is dropped and never stored.

A draw from a backpack's `main` runs as follows. The drawing hand is the right, or the left if the right is reserved.

1. From 0 to 0.30 s the strap on the drawing side slips off and the pack slides round to the other hip on its remaining strap, on the smooth curve. Its centre goes from (0, −0.04, 0.215) to (−0.30s, −0.20, −0.05) and it turns 90° so its top edge faces the drawing hand. Its nearest and farthest faces are then 0.30 − 0.13 = 0.17 m and 0.30 + 0.13 = 0.43 m from the middle of the body.
2. For a small article the zip opens 0.18 m from 0.30 to 0.45 s, and the hand goes in from 0.45 s and touches the article at 0.60 s. It withdraws until 0.80 s. The pack returns to the back and the article reaches its normal carry pose from 0.80 to 1.10 s.
3. For a large article the zip opens 0.30 m from 0.30 to 0.50 s, and both hands go in and touch it at 0.80 s. They withdraw until 1.05 s. The pack returns from 1.05 to 1.40 s.

A draw from a shoulder bag keeps the bag where it is. The forearm on that side opens the mouth from 0 to 0.20 s and the other hand enters, touches at 0.36 s and rises until 0.70 s. A side pocket is reached by the hand on the same side behind the hip, with the pack still on both straps. A pocket and its phone follow [phone-in-hand](phone-in-hand.md) without change.

Putting away runs the same route with the article in the hand on the way in. It enters the store at the contact mark and the hand returns empty by the finish.

Possession changes once, at contact. Before contact the article is in the store and after contact it is in the hand. Commit the whole exchange in one Inventory request. If putting one thing away and taking another both use the same store, both happen at one contact. If they use different stores, start the second route's clock at the first route's contact, hold the outgoing article in its opening, and commit both at the second contact. Finish when both hands and the pack are back.

|Exchange|Commit|Finish|
|---|---|---|
|Pocket to other pocket|0.24 + 0.24 = 0.48 s|0.24 + 0.54 = 0.78 s|
|Phone to pocket, sandwich from pack|0.24 + 0.60 = 0.84 s|0.24 + 1.10 = 1.34 s|
|Sandwich to pack, phone from pocket|0.60 + 0.24 = 0.84 s|later of 1.10 and 0.60 + 0.54 = 1.14 s|
|Phone to pocket, laptop from pack|0.24 + 0.80 = 1.04 s|0.24 + 1.40 = 1.64 s|

A cancel before commit reverses the hand, the zip and the pack over 0.10 s, which is Grips' release time, and changes nothing. After commit a cancel only shortens the return. A hit, a grab, a fall, arrest or a forced swim cancels the same way. If the hit itself knocks the pack off, Grips releases the pack from its current pose, with the article still inside before contact and in the hand after it.

### Choosing and removing a bag

Add each worn bag to HeldUse's list as one entry, in its last group. Choosing it takes the bag off into the hand with its contents, using the 0.50 s contact and 0.90 s finish. With the bag in the hand, T drops it and left click puts it back on its socket with the same times. Neither works today: T in `connections.ts` drops only a resident's satchel or a held order, `bindPack` draws a detached pack only on the ground, and Inventory's `dispatch` runs only a definition's own `use`. Milestone 1 therefore draws the held bag, adds a T branch ahead of `throwItem()` that commits the pack to the ground with the anchor `JSON.stringify(['loose', id])` that `loose.ts` requires, and offers left click as this item's own primary offer through interaction arbitration. A bag of at most 5,000 g with no side over 600 mm needs one hand. A heavier bag needs both, so it is refused with "Free your hands first" while the other hand is reserved. The lanyard is also an entry. Taking it off brings its keys.

This replaces the two E offers "Put in bag" and "Take off bag" that [sewing-and-textiles](sewing-and-textiles.md) specifies as a stopgap. Sewing is not built, so it must leave both out if this service exists first. Its left click to wear a held bag is this same action. E continues to pick up a dropped pack as built in `loose.ts`: within 0.94 m, with the feet planted, it goes straight to `back` and the action ends at 0.58 s, and moving cancels it. `loose.ts` draws and offers only the player's phone, pack and orders, so extend its list with the tote in milestone 2 and the lanyard in milestone 3. Each goes to its own socket at 0.58 s.

Until HeldUse registers, this item listens for one Q tap. On release within 0.20 s, with no browser modifier and no open panel, it moves to the next entry in HeldUse's order, wrapping at the end. A longer press does nothing. Touch shows one context button, "Next item". Remove both the moment HeldUse registers, so that one press can never act twice.

### What shows on the body

**The backpack.** Its thickness shows how full it is. Let f be the greater of used volume ÷ 15,600,000 and contents mass ÷ 10,000 in `main`. Scale only the depth of the shell, measured from the face that touches the back, by 0.72 + 0.28f. The factor 0.72 is chosen so that an empty pack is 0.26 × 0.72 = 0.187 m deep, close to Inventory's 180 mm. With the laptop and books f = 5,014,600 ÷ 15,600,000 = 0.321, the factor is 0.810 and the depth is 0.211 m. At f = 1 the shell keeps its present 0.260 m. Change depth on the smooth curve over 0.20 s from the contact, chosen so the change is seen but does not lag the hand. A drink in a side pocket is the real drink model, standing upright with its top 0.05 m above the mesh.

**The tote.** The strap crosses the shoulder crest that Grips defines, and the mouth hangs 0.305 m below the crest. The bag's middle is 0.305 + 0.350 ÷ 2 = 0.480 m below the crest, 0.10 m outward and 0.06 m behind it. With a backpack also worn, move the bag 0.11 m forward, so its middle is 0.05 m in front of the crest and clear of the pack. The outward and forward offsets are chosen for arm clearance. The mouth is open 0.06 m and shows the three largest articles inside as their real models, with the longest side upright. Nothing shows through the cloth.

**The lanyard.** A 0.020 m strap lies round the neck and down the chest to a metal hook 0.40 m below the base of the neck. A 36 inch loop is 0.914 m, half of that is 0.457 m, and 0.057 m is taken off for the neck, which is chosen. Below the hook hang up to four keys and one card as real shapes. More articles are carried but not drawn. The card faces away from the chest and shows no readable name to other people, because wallet-and-id-cards owns that text.

**Pockets.** A phone or wallet in a pocket raises the cloth over it. Draw a rounded patch 5 mm larger than the article on each side, standing out by 0.6 of the article's thickness with the thickness capped at 12 mm. A wallet raises it 0.6 × 12 = 7.2 mm and a phone 0.6 × 10 = 6.0 mm. `camera.ts` uses a 55° vertical lens at 4.85 m outdoors, widening to 59.55° at 2.70 m. At 960 × 540, one metre at one metre away covers 540 ÷ (2 × tan 27.5°) = 518.7 pixels at 55° and 471.9 at 59.55°. The wallet's relief is then 1.26 pixels at 2.70 m and 0.77 pixels at 4.85 m. Stop drawing it when it falls below 0.5 pixels at the actual lens, which is 7.47 m at 55°. Keys, cards and coins raise nothing.

**Coats.** A pack and a shoulder strap sit over the coat. A lanyard sits over a shirt, sweater or hoodie and under a closed coat, so a closed coat hides everything below the collar. Being hidden does not make it unreachable.

### How things move

The tote and the lanyard swing from their upper points as damped pendulums driven by the acceleration of those points. The tote has a length of 0.48 m and a natural period of 2π√(0.48 ÷ 9.81) = 1.39 s. The lanyard has a length of 0.40 m and a period of 1.27 s. Use chosen damping ratios of 0.25 and 0.30, so both settle within about two swings. Limit the tote to 0.21 rad and the lanyard to 0.35 rad from hanging straight, which is chosen to keep them off the face and arms. Stop each at the surface of the body, so the lanyard can swing forward and sideways but not into the chest. Step both at a fixed 1/120 s, carrying the remainder, so that frame rate does not change the result. After a teleport, a scene change or a gap over 0.10 s, reset both to rest. The backpack does not swing.

Two or more metal keys on the ring click when the swing passes 1.0 rad/s, with at least 0.25 s between clicks and a level of −30 dBFS at the player. That needs a swing of about 1.0 × 1.27 ÷ 2π = 0.20 rad. These values are chosen so that keys are heard on a run and not on a walk. The zip sounds at the start of its movement. Send both through the [audio system](audio-system.md), with three recorded variants of each and none repeated twice in a row.

### Losing a bag

A bag and everything in it are one Inventory subtree with one root, so there is no list of contents to move. When the root leaves the body, on that same simulation step:

* its entry and every entry inside it leave the player's selection list,
* `destination` stops offering it,
* `route` refuses anything inside it with "missing",
* an app or key that needs an article inside it is told through Inventory's change event,
* and the body stops drawing it as the world object begins to draw.

The pockets, the neck and the other bag are untouched. A phone in a stolen pack is stolen with it. The [phone shell](phone-shell.md), not built yet, decides what the P key does then, and must not find a phone in a bag out of reach. A returned bag still has its contents in their slots, unless someone moved them.

Theft uses Inventory's `take` on the bag, which marks each item inside that the thief does not own as stolen, whoever its owner is. This item never decides that a theft succeeded. It gives the thief's owner two facts for each store: whether its opening is `closed`, `open` or `covered`, and whether it is in the wearer's view. A backpack is closed and out of view on the back, and open and in view at the hip. A tote and a trouser pocket are open. A pocket or lanyard beneath a closed coat is covered.

A lanyard pulled with 31 N or more opens at the back of the neck and comes away with its keys. That is the middle of the published 17.8 to 44.5 N range. A pull of 30.9 N does nothing. Nothing in the game reports such a pull yet, so expose `breakaway(actor, newtons)` for the future snatch item.

## States and edge cases

* **No free hand.** Draws follow HeldUse. If the only hand left holds an umbrella or a lead, a pocket and a shoulder bag still work with that one hand reserved, and a large article is refused with "Free your hands first".
* **Close to a wall.** The pack needs 0.43 m from the middle of the body plus a 0.02 m gap, so 0.45 m on the swing side. If the first side is blocked by a wall, glass, a closed door or a person, try the other side and mirror the route. If both are blocked refuse with "No room to open your pack" and leave everything where it was. Floors and ceilings do not matter, because the pack never rises above the shoulder. Do not use Grips' load sweep for this: its enclosing sphere has a radius of 0.223 m and would ask for 0.523 m. Instead call `physics.blocked(x, y, z, r, h)` along the arc for three upright cylinders of radius 0.13 + 0.02 = 0.15 m, spaced −0.05, 0 and +0.05 m along the pack's width. It covers walls, doors, furniture and vehicles but not people, so also test each body in `crowd.selected` as a 0.29 m circle. Test the sweep again at each phase start. If a door closes on the swing halfway, cancel.
* **People.** A swinging pack never pushes, hurts or stops another person. It passes no force to either body. If a person walks into the swept space, cancel the swing as for a wall.
* **One strap.** If the pack is already on one strap, the swing starts from there, uses the hip on that side and draws with the other hand. The times do not change. It returns to one strap.
* **Two bags.** With a tote on the side the pack would swing to, use the other side. Grips tests the tote as part of the body.
* **Sitting on a chair or bench.** A pack 0.19 to 0.26 m deep would pass through the seat back. While seated, draw it upright on the floor beside the left foot, or the right foot if the left is blocked, touching the shoe. Inventory still says `back`. It moves over the sit and stand animations and draws from it reach down to it with the same times. A tote stands on the other side. If neither side is clear, show it on the lap.
* **Driving or riding.** As a driver, draw the pack on the front passenger seat, or in the passenger's footwell if that seat is taken. As a passenger, draw it on the lap. On a bicycle it stays on the back. Being pulled out of a car puts it on the back at the first standing frame. Drawing from a bag while driving is refused, and a pocket follows HeldUse. commuter-and-passenger-poses may later supply better places.
* **Swimming and climbing.** Worn bags stay on. No draws from any bag. Pockets and lanyard follow HeldUse.
* **Lying, thrown or unconscious.** Bags follow the body through [physics-and-ragdoll](physics-and-ragdoll.md). A bag is released only when Grips' hit rule releases it.
* **Custody.** Inventory's `seize` moves units and this item redraws. Never restore anything by itself.
* **First-person or camera inside the body.** Hide the lanyard, tote and pack with the avatar. Reaches still run.
* **Two requests at once.** Loss and hits are handled first, then an accepted contact, then new requests. If a thief takes the pack on the same step as the player's contact, the thief's commit wins only if it was accepted first. The loser sees a stale revision and nothing is duplicated.
* **Inventory refuses at contact.** Reverse the route over 0.10 s, show the reason, and leave the article in its first place.
* **A model has not loaded.** Setup must not throw for it, because `feature-modules/index.ts` stops every feature when one setup fails. The article still works. Show the bag's plain box with its registered colour only if the model fails after pick-up-and-hold's 18 s limit. Until then keep the baked pack visible, and never show both.
* **Overfull after a change.** If a bag's definition changes and its contents no longer fit, Inventory refuses the change. Contents are never deleted or dropped to make room.
* **Pause, travel, save and stop.** Pause freezes a route and the swings. Travel, saving or disposal cancels an uncommitted route first. After a reload everything is at its stored place, at rest, with no route running. A late model or a late commit result from before the reload is ignored by comparing the service generation.
* **An old save.** It has no lanyard and no side pockets. On the first load, issue the lanyard once and update the pack definition once. Issue only when `get(id)` is absent and `history(id)` is empty. A lanyard that was lost, sold or thrown away fails that test, so it is not issued again. Find its place first, and refresh the view directly afterwards, because `register` sends no change event. If the neck is already used, leave the new lanyard in `destination`'s first fitting store.
* **A child or a small or large body.** Fit from the body's own Chest, crest and hip positions. Scale the lanyard's drop by body height ÷ 1.75 m, within 0.6 and 1.15. Do not scale the bags.

## Interfaces

Put the code in `src/things/equipment-on-body/`, the Blender scripts and checks in `tools/things/equipment-on-body/`, and the exports in `public/assets/things/equipment-on-body/`. Register with the feature module system under the ID `equipment-on-body`, after inventory-and-ownership, held-props-and-grips and player-activity-state.

The service is:

* `stores(actor)` returns each reachable store with its parent unit, bin name, body place, opening rectangle, exit direction, side, closure state, whether it is in the wearer's view, and free volume, mass and unit count. It is frozen and carries Inventory's revision.
* `route(actor, unit, purpose)` returns the hands, side, contact, finish and phase list for a draw or a stow, or a refusal reason. It changes nothing.
* `destination(actor, def, exclude)` returns a place or a refusal reason.
* `wear(actor, unit)` and `remove(actor, unit)` plan the two bag actions for HeldUse to run.
* `displaced(actor, garment)` returns valid destinations for a garment's contents, for change-clothes.
* `breakaway(actor, newtons)` releases a lanyard.
* `registerStore(kind, bin, data)` lets the bags and clothing items supply an opening and timing. An entry with a contact below 0.10 s, a finish not later than its contact, or an opening smaller than its bin is refused at registration.
* `subscribe(listener)` reports `drawn`, `stowed`, `worn`, `removed` and `lost` after the Inventory commit.

Use these existing owners and keep their rules.

* **Inventory** owns identity, place, title and limits. Use `view`, `contents`, `load`, `preview`, `commit`, `serial` and `subscribe`. Never write from a listener. Two shared changes are needed. The first is an optional `replaces: string[]` on `Definition` in `graph.ts`, and a check that refuses an actor's `pocket1` or `pocket2` when a garment worn by that actor lists it. The second is the city provider's use of the existing `update` change to give the pack `sideL` and `sideR`. Only the unit's own provider may update it, so commit through `property.settle('city-property', …)` when the stored definition differs. Leave `profiles.pack` alone, because registering the same revision with different terms throws `conflict`. Until the first exists, treat every actor as wearing default trousers and offer garment bins in addition. Until the second exists, drinks go to `main` and no bottle is drawn.
* **The city provider** in `city.ts` has the constant `packed` and the function `storage()`. Replace `packed` in `order`, `equip`, `device`, `drive` and `sync` with `destination`, and replace each `storage()` test with "a destination exists". In `sync`, an order that is already in a dropped pack stays there. The original phone still moves to a bag when a new phone is bought. Its preview must include the new phone, so the two never claim the same pocket space.
* **Held props and grips** owns poses, sweeps and hits. Register a `tote` family with a shoulder attachment, because the present shoulder profile is a hockey sling placed 0.405 m behind the chest. Its position is fixed inside `worn()`, and the satchel profile is a hand carry, so add per-profile shoulder offsets for the tote and satchel. No laptop, wallet, key, card or tote profile exists: milestone 1 adds the laptop profile and model, and later milestones add the rest as they need them. The swung pack uses this item's own clearance test, described under edge cases. A worn grip ends as `stale` and restarts whenever its unit's revision changes, which includes every change of contents, so keep shell depth, swing and route state in this item, keyed by unit ID. `bindPack` hides the detached model while the pack is worn. Add an option that keeps the detached model visible and the baked triangles hidden, so the shell can change depth. Without that option the pack keeps its full depth and works in every other way.
* **HeldUse** will own selection and run the route. **Pick up and hold** will own loose objects. Neither is built, so the Q tap above and `loose.ts` serve until they are. **Activity** receives one `begin` and one `commit` for each route. **Interaction arbitration** keeps E.
* **Clothing** will own layer order. Until it is built treat the baked top as a shirt.
* **Bags and carried belongings** has no spec. It must supply, for each bag, a unit definition, a model with named `Shell`, `Strap`, `Opening` and `Zip` parts, and contents for residents. Until it does, use the existing pack and satchel, the tote and the lanyard in this spec. Sewing is not built either, so milestone 2 registers the `tote-bag` definition above and sewing reuses it. Until sewing or the bags item is built, only the capture adapter issues a tote, and ordinary play has none.
* **Localized text** receives every message here in English and French. **HUD core readouts** shows them in the existing notice line.

Known callers are `src/main.ts` (`go()` tests `property.storage()` before travel, and it calls `property.equip(false)`), `src/satchels.ts`, `src/encounters.ts`, `src/connections.ts`, `src/life.ts` and `src/device-market.ts`. Tests to run again are the Inventory tools `cases.mjs`, `property.mjs`, `property.test.mjs`, `check.mjs` and `coverage.mjs`, the grips tools `boundary.mjs`, `counter.mjs`, `impact.mjs`, `citywide.mjs`, `check.mjs` and `shared.mjs`, `grips.test.mjs` and `orders.test.mjs` in `src/things/held-props-and-grips/`, `coverage.mjs` and `game.mjs` in `tools/things/food-and-drink-items/`, and `tools/things/damage-model/visits.mjs`. `grips.test.mjs`, `orders.test.mjs`, `counter.mjs` and the food `coverage.mjs` assume a purchase lands in `pack/main`. That remains true for food and laptops with the starting pack, and changes for drinks, keys and cards. Update only those expectations.

Save nothing in this service. Inventory saves the units and Grips saves the strap mode. The lanyard comes from this item's own Inventory provider `equipment-on-body`, revision 1, with the key `lanyard`.

For checks, register an `equipment-on-body` adapter with `registerCapture` in the capture harness. Its `prepare` accepts a list of units and places, a garment name, body heading, gait script, a forced obstacle and a forced hit time. Its `ready` name is `models`. Its `observe` returns the route phase and time, the hand and unit poses, the store loads, the shell depth, the swing angles and the events. `prepare` works only under the harness's existing local QA condition. The harness has no reload step, so reload checks run as a separate script that calls `walk.things.flush()` and `page.reload()`, and puts an old save into localStorage before loading, as Inventory's `check.mjs` does. Add Q to the key pattern in `tools/things/capture-harness/schema.mjs`, which rejects it today.

## Coverage

Apply this to the player everywhere: both cities, indoors and out, every level, seated, driving, riding and swimming. Apply the drawing, the swing and the loss rules to every resident who has a real unit on their back, shoulder or neck. Add no placement on the map and no random draw.

A script over `public/assets/population.json` printed 2,493 people: pedestrian 513, varsity 509, runner 502, reader 501 and scholar 468. The pedestrian and scholar models have a backpack built into the body, so 513 + 468 = 981 residents show a pack that is not an object. Report them as `decorative`. Such a pack cannot be reached, dropped or stolen until the bags item gives its wearer a unit. Detached versions, `pack-pedestrian.glb` and `pack-scholar.glb` at 1,548 triangles each, already exist beside `pack-student.glb`. From then on it uses those and follows every rule here.

Satchels carried by residents stay in the left hand, where `live.ts` puts them. Moving them to the shoulder is a choice for the bags item, which can use the shoulder offset that milestone 2 adds for the satchel.

Kitchener City Hall is recorded in [ambient-population-density](ambient-population-density.md) as outside the walkable boundary in `src/geo.ts` today, and ground tiles for the Market and the Aud are missing. The rules use no coordinates, so they apply there once the ground is added.

The last milestone prints, for each city, the number of residents with a unit on each socket, the number drawn, the decorative number and the number missing a model. The missing number must be 0. With no resident units it prints 0 for each socket and 981 decorative, and it must not invent any.

## Art direction

Use the existing orange student and `pack-student.glb`, which has 2,940 triangles in the parts `Shell`, `WebL` and `WebR`. Do not make a second pack. Compare every new model with the approved person in the [art reference set](art-reference-set.md). If that approval is missing, say so and calibrate against the clothed student.

* **Tote.** Natural cotton with soft corners, a sagging lower edge, a sewn hem 25 mm deep and two flat straps 30 mm wide. Use the material library's canvas at roughness 0.76. Show light creases where the straps join and slight grey wear along the bottom. It is plain, with no lettering or logo.
* **Lanyard.** A flat woven strap 20 mm wide with a visible fold at the hook, a black plastic clasp behind the neck and a worn metal swivel hook. It is dark blue with no lettering. campus-wear-and-faculty-colours owns university colours and words.
* **Keys.** Three shapes: a house key, a car key with a plain black head, and a small padlock key. Metal roughness is 0.35 with scratches near the teeth.
* **Zip and opening.** The pack's zip is a dark line that opens into a dark lining, so the inside never shows the back of the shell.
* **Pocket relief.** Use the garment's own colour and material, with a soft edge 6 mm wide. It must read as cloth over an object and not as a box.

Apart from the measured pack, the budgets below are chosen and none has been measured in the running game. Full-detail budgets for one person are 2,940 triangles for the pack, 1,200 for the tote and 900 for the lanyard with keys and card, which is 5,040. Zip, opening and two pocket patches add at most 300 for the player only. The tote and lanyard share one 1024 × 1024 colour map, normal map and roughness map set. In BC7 on desktop or ASTC 4×4 on mobile each map is 1,048,576 bytes, or 1.40 MB with its smaller sizes, so three are 4.20 MB loaded once for the city.

The worst case is every visible person wearing all three. `crowd.selected` holds at most 43 residents on desktop and 26 on mobile. With the player that is 44 × 5,040 = 221,760 triangles on desktop and 27 × 5,040 = 136,080 on mobile. Draw residents' equipment with instancing in at most 12 draw calls. The player adds at most 6: three for the pack, one for the tote, one for the lanyard and one for the zip and patches. Articles in a tote or side pocket are charged to their own owners.

The reduced models are 700 triangles for a pack, 300 for a tote and 120 for a lanyard. Switch only when the largest distance between the two surfaces is at most 0.5 pixels on screen. For a 10 mm difference at 960 × 540 that is 0.010 × 518.7 ÷ 0.5 = 10.4 m, and at twice that height it is 20.7 m. Use the screen error at the camera's actual lens and not a fixed distance. A reduced model keeps the same pose, fullness and colour, and swings the same way.

## Milestones

```json
[
  {
    "title": "Reach into pockets and the backpack, and take the pack off",
    "goal": "Publish the stores, routes and capture adapter. Swing the pack to the hip, open it and draw small and large articles at their contact marks while walking. Take the pack off, drop it with everything inside, and put it back on."
  },
  {
    "title": "Show how full the pack is and carry a tote on the shoulder",
    "goal": "Change the shell depth with its contents. Add the tote with its strap, open mouth, visible contents, swing and draw, and wear it together with the backpack."
  },
  {
    "title": "Wear keys and cards on a lanyard and send goods to the right store",
    "goal": "Issue one lanyard, show its keys and card, swing it and sound it. Replace the fixed pack destination for purchases, laptops, food and car keys with the first store that fits, and add the bottle pockets."
  },
  {
    "title": "Take capacity from clothes",
    "goal": "Let worn garments replace or add pockets, move displaced contents in the same change, refuse what does not fit with the right reason, and show the shape of a phone or wallet through the cloth."
  },
  {
    "title": "Keep every bag right through loss, seats, vehicles, water and reloads",
    "goal": "Handle hits during a draw, theft, custody, walls, sitting, driving, swimming, interrupted commits and old saves, with every article in exactly one place throughout."
  },
  {
    "title": "Apply worn equipment to residents across Waterloo and Kitchener",
    "goal": "Draw every resident's real back, shoulder and neck units with matching reduced models, report decorative packs, and meet the crowd budgets in both cities."
  }
]
```

## Acceptance checks

Run these on Ralph, the Apple silicon Mac mini, at 960 × 540 through the capture harness, which steps only at 1/60 s. Unless a check says otherwise, use seed 17, clear weather and `when: "2026-10-06T12:00:00-04:00"`, which is minute 720. The schema rejects a time written with `Z`. Set `wait` to `game`, `fonts`, `terrain`, `pose` and `equipment-on-body/models`, and not to a fixed delay. The adapter, its `models` signal and the Q key are delivered by milestone 1. Every fixture unit, wall, thief and body heading named below comes from that adapter.

Place A is the paving at the Tatham bench used by pick-up-and-hold: feet at 37.2097 m east, 42.0229 m south and height 5.5938 m, on the ground outside. View N is the harness `player` camera, which is the game's chase camera, with yaw 0.8850, pitch 0.78 rad and its default distance of 4.85 m, and body heading 0.8850. View S has the same feet, body heading −π/2 and camera yaw 0, and a wheel input of −600 first brings the camera to 2.70 m, so the body is seen from the side. View F is view S with body heading π, so the chest faces the camera. The adapter sets the body heading, because a harness pose sets only the camera's yaw. View W is a `fixed` camera at (39, 11, 46) with angles [0.4357, 0.7151] and the harness's own 56° vertical lens. The player starts with the pack, the original phone in `pocket2` and a fixture wallet in `pocket1`. Times are measured from the selector's confirmation. An event is due on the first update at or after its time, so 0.24 s is update 15 and 0.60 s is update 36.

None of these checks has been run. They were only traced in the code.

1. Milestone 1, view N. Put a sandwich (Inventory kind `snack`, 160 × 100 × 50 mm, 150 g) and the 1,000 g laptop in the pack. Hold W from 0 s. Confirm the sandwich at 0.50 s of walking. Expect the zip to start at 0.30 s, the sandwich to leave `main` and enter the right hand at update 36, and the finish at update 66. Reset and draw the laptop. Expect both hands reserved, contact at 0.80 s on update 48 and finish at 1.40 s on update 84. Reset and draw the phone. Expect contact on update 15 and finish at 0.54 s on update 33. Compare the walk with a run that draws nothing. The feet positions must be identical on every update. Press Space at 0.40 s of a draw and expect no jump then or later.
2. Milestone 1, view W and view S. Record both draws from check 1. At 0.30 s the pack's middle must be within 0.005 m of (−0.30, −0.20, −0.05) in the Chest frame for a right-handed draw. The hand must be inside the zip opening before contact and must never pass through the shell. Article, hand and pack must overlap by no more than Grips' 0.002 m. In view S the pack must be seen to leave the back, open and return.
3. Milestone 1, edge case, view N. Put a wall 0.44 m from the middle of the body on the left and draw the sandwich. 0.44 is less than 0.45, so the pack swings to the right and the left hand draws. Move the wall to 0.46 m and it swings left. Exactly 0.45 m is not tested, because rounding decides it. Replace the wall with a fixture resident in `crowd.selected` whose centre is 0.44 + 0.29 = 0.73 m away, and it swings right again. Put walls at 0.44 m on both sides and expect the refusal "No room to open your pack", no event and no Inventory change. Cancel at 0.59 s and expect the sandwich still in `main` and the pack on the back by 0.69 s. Cancel at 0.61 s and expect the sandwich in the hand. Confirm a second choice at 0.40 s and expect it to be refused and never replayed.
4. Milestone 1, view N. With the laptop and sandwich inside, choose the pack. Expect it in the hand at 0.50 s with a gross mass of 600 + 1,000 + 150 = 1,750 g and one hand used. Press T. In that same step the selection list loses the laptop and the sandwich and keeps the phone, and asking for a route to the laptop returns "missing". Walk 5 m away and confirm that both remain unavailable. Return to within 0.94 m, stand still, press E, and expect the pack on the back and the action finished 0.58 s after the press, with both articles in `main` under the same IDs. Repeat, but use left click on the held pack instead of T, and expect it on the back at 0.50 s and finished at 0.90 s.
5. Milestone 1, exchanges, view S. Hold the phone and choose the sandwich. Expect one Inventory commit at 0.24 + 0.60 = 0.84 s and a finish at 1.34 s. Hold the sandwich and choose the phone. Expect the commit at 0.84 s and the finish at 1.14 s. At no update may both or neither be recorded in a valid place.
6. Milestone 2, view S. Render the pack empty, then with the laptop and one set of books, then with a 5,000 g fixture parcel of 400 × 260 × 150 mm that fills it. Expect depths of 0.187, 0.211 and 0.260 m, each within 0.002 m. At 2.70 m the lens is 59.55° and the first and last differ by 0.073 × 471.9 ÷ 2.70 = 12.8 pixels, so the change must be plain. In view N the difference in depth is 7.8 pixels before foreshortening. Remove the parcel and expect the depth to reach 0.187 m at 0.20 s after contact.
7. Milestone 2, view F and view W. Wear a tote on the left shoulder over a pack. Put in one drink, one sandwich and one set of books, a total of 134 + 350 + 150 + 1,500 = 2,134 g. Expect the strap on the crest within Grips' 0.005 m, the mouth 0.305 m below it, the three articles visible from above, and no overlap with the pack or arm over 0.002 m during 3 s of walking and 3 s of running. The swing must stay within 0.21 rad. Draw the sandwich and expect contact at 0.36 s and finish at 0.70 s. Try to wear a satchel and expect a refusal, with the satchel still in the hand.
8. Milestone 2, edge case, view W. Run the same walk, stop and turn at steps of 1/30, 1/60 and 1/120 s on a `?qa` page with `walk.step(dt)`, because the harness has only 1/60 s steps. The tote's angle at the same time must agree within 0.01 rad. Teleport 100 m and expect an angle of 0 on the first update. Take the pack off and drop it, and give the tote a 5,500 g fixture load. Offer a 200 × 100 × 60 mm parcel, which no pocket takes because 60 mm exceeds 35 mm. At 500 g it goes in, for exactly 6,000 g. At 501 g expect "Too heavy for your bag".
9. Milestone 3, view F. Start a new game. Expect one lanyard at the neck with an empty ring. Rent a parked, non-traffic car with `city.state.access(lock, true, [])`, the call the car-share page makes, for $12 of the starting $45. Expect its card on the ring and visible on the chest, and the car to unlock. Add three keys and expect three keys and one card drawn, with a ring load of 5 + 60 = 65 g. Run for 3 s and expect clicks at least 0.25 s apart, then stand for 3 s and expect none after the swing falls below 1.0 rad/s. Buy a drink, put it away and expect it in `sideR`, visible beside the pack. The city keeps only one food order at a time, so ask `destination` for a second, fixture drink, stow it there and expect `sideL`.
10. Milestone 3, wide view, view W, and edge case. Drop the pack and walk 3 m from it. Set the cash to $100 through the adapter, because the laptop costs $50 and a new game starts with $45. Take a laptop offer made with the device market's `arrange`, settle it, and expect "Too big for your pockets", no charge and no new unit. Rent a car and expect success, with the card on the lanyard. Reset and repeat with six articles already on the ring and expect the card in `pocket2`, beside the phone. Pull the lanyard with `breakaway` at 30.9 N and expect nothing. Pull at 31 N and expect one dropped root holding all six articles.
11. Milestone 4, view S. Fit the fixture garments in turn, with the phone and wallet carried. Trousers move the wallet from `pocket1` to `left` and the phone from `pocket2` to `right`. Changing to athletic shorts must move the phone, whose unit ID sorts first, to `zip` and the wallet to the pack in one commit. Drop the pack and repeat. The change must now be refused with "Empty your pockets first" and the trousers must stay on. Add the coat and repeat, and expect success, because the coat has room. In the coat, offer the books and expect "Too big for your pockets", since 70 mm exceeds 40 mm.
12. Milestone 4, view N, view W and close view. Render the wallet in the left pocket in view S with the relief on and off. The relief is 7.2 mm, which is 1.26 pixels at 2.70 m, and must read as cloth over an object. In view N it is 0.77 pixels. Use a harness `fixed` camera, whose 56° lens gives 507.8 pixels at one metre and a limit of 0.0072 × 507.8 ÷ 0.5 = 7.31 m. Place it 7.2 m from the pocket and expect the relief drawn, then 7.4 m and expect it not drawn. In view W confirm that no patch flickers while walking.
13. Milestone 5, view N and view W. Start the laptop draw and force a pack-releasing hit at 0.79 s. Expect one dropped root that contains the laptop. Repeat at 0.81 s and expect the pack dropped without the laptop, and the laptop dropped as a second, separate root, because Grips' hit rule drops held articles too. Let a fixture thief take the pack at 0.60 s of a sandwich draw, through `property.settle('city-property', …)` with the thief as the actor, first accepted before and then after the player's contact. Expect exactly one owner of the sandwich's place each time, and every article in the pack that belongs to the player marked stolen.
14. Milestone 5, edge case. From A press E to sit on the Tatham bench, whose seat is 1.53 m away at (36.03, 41.06), and expect the pack on the floor touching the left shoe, with no overlap with the seat over 0.002 m. Stand and expect it on the back. Drive and expect it on the passenger seat, and expect a bag draw to be refused. Enter the water with the `swim` transfer in `src/things/jump-and-landing/qa.ts` and expect the bags to stay on and bag draws to be refused. Save during a draw at 0.50 s, reload, and expect the article in the pack and no route. Load a save made before this item and expect one lanyard and two side pockets. Lose the lanyard, reload twice and expect no replacement.
15. Milestone 6, normal and wide view. Have the adapter fill `crowd.selected` with 43 residents within 40 m of A, and give each of them and the player a pack, tote and lanyard, which is 44 people. In the chase view and view W expect every bag on its owner, no second pack over a built-in one, at most 221,760 added triangles and at most 12 added draw calls. The player may add 6 more. Repeat with 26 residents and the player on the mobile setting and at most 136,080 triangles. Repeat with the same crowd and limits at the first clear paving within 30 m of the Kitchener City Hall anchor, 3988.51 m east and 1980.51 m south. The harness rejects that pose today, because it lies outside `insideWorld`. While that is so, run the crowd on a flat test floor marked as Kitchener and report the city view as not tested.
16. Milestone 6, coverage. Run the coverage script over the 2,493 residents. With no resident units it must print 981 decorative and 0 for every socket. With ten fixture units in each city it must print 20 assigned, 20 drawn when near, and 0 missing. Take one resident's pack with a fixture thief, committed by the adapter that issued it because only a unit's own provider may `take`, and confirm that the resident's back is empty, the thief carries it and its contents are unchanged.
17. Milestone 6, reduced detail. For the pack, tote and lanyard, render full and reduced models at the switching distance, front, side and back, still and at the largest swing. At most 0.1% of the pixels in the equipment's outline box may differ by more than 8 of 255 in any channel, and no edge may move by more than 1 pixel. Walk a camera through the switch at 1.62 m/s and look for a pop.
18. Milestone 6, performance. The harness replaces `performance.now`, so time this on an ordinary `?qa` page. First record a baseline in this same view, because none has been measured. Measure 600 updates and frames at A with check 15's crowd and with the equipment hidden. The added update time must be at most 0.7 ms at the 95th percentile, with at most 0.2 ms for the player. The added frame time must be at most 1.0 ms at the 95th percentile. Added texture memory must be at most 4.20 MB. These time limits are chosen. Drop and restore all equipment 100 times and expect the geometry, texture and listener counts to return to their starting values.

## Out of scope

* The bag catalogue, bag models beyond the tote named here, and what each resident carries belong to bags-and-carried-belongings.
* Choosing, using and showing the active item belongs to held-item-use and held-item-wheel. The list of everything owned belongs to belongings-screen.
* Garment models, layers and changing clothes belong to clothing-layer-system, wardrobe-generator and change-clothes.
* Whether a pickpocket, snatch or robbery succeeds, and how people react, belongs to pickpocket-and-snatch and crime-street-robbery.
* Searching a bag on the ground, and putting things on shelves, belong to container-contents and place-and-drop.
* Text on cards, wallets and identity checks belongs to wallet-and-id-cards. Lettering and colours on lanyards belong to campus-wear-and-faculty-colours.
* Rain or water damage to a bag's contents, wheeled luggage, belts and holsters, and any slowdown from weight are not included.
