# Changing clothes

## Summary

The player can change into any clothes they have at home, in a fitting room, in a change room and in a washroom. Anywhere else on foot they can change a hood, hat, gloves, scarf or coat without stopping. Every garment is a real object that stays the same object while worn, carried, left on a hook or lost. Worn clothes set a warmth level shown in words, change what a witness can describe, and decide whether staff ask the player to change or leave. Residents follow the same rules.

## References

No video was played on the computer that wrote this spec.

- [Red Dead Redemption 2 hat handoff clip](https://tenor.com/view/arthur-morgan-john-marston-arthur-gives-his-hat-to-john-arthur-and-john-red-dead-redemption-gif-26781697), 23 September 2022. The author of [the clothing spec](clothing-layer-system.md) counted 7 frames at 20 frames per second, 0.35 s, from reach to hat. I did not repeat the count, the only one used here.
- [Animal Crossing: New Horizons dressing clip](https://tenor.com/view/construction-animal-crossing-animal-crossing-new-horizons-change-dressed-gif-16387898), undated, seen by the same author. Take the instant change of the whole outfit.
- [Red Dead Redemption 2 wanted system](https://www.rdr2.org/wiki/wanted-system/), updated 9 January 2023, read in full. Take three rules: cover the face unseen, switch outfits after a crime, and separate witnesses who recognise the player from those who do not.
- [Hitman discussion of disguises](https://steamcommunity.com/app/1659040/discussions/0/4143942360096776899/), read as a search summary. Take the rule that a disguise fails for anyone who sees the change.
- [ISO 7730:2005, Annex C, copy](https://personales.upv.es/emsaes/_APUNTES_CLIMA/_ARCHIVOS_CLIMATIZACION/ISO_7730_2005.pdf), 2005. I read tables C.1 and C.2. Take the insulation of each garment in clo.
- [pythermalcomfort clothing reference](https://pythermalcomfort.readthedocs.io/en/latest/documentation/clothing.html), undated, read in full. Take the estimate from summed garments. The constants 0.161 and 0.835 come from a search summary, not the page.
- [University of Waterloo laboratory safety](https://uwaterloo.ca/management-science-engineering/department-health-and-safety-manual/laboratory-safety), undated, read as a search summary. Take closed shoes and covered legs.
- [University of Waterloo reopening questions](https://athletics.uwaterloo.ca/sports/2020/8/7/facility-reopening-faq-s.aspx), 2020, and [accessible changes to the PAC](https://athletics.uwaterloo.ca/news/2017/4/24/PAC_Services_Changes.aspx), 24 April 2017, read as search summaries. The Physical Activities Complex (PAC) has single-stall washrooms that also serve as change rooms. Take that as the ordinary private place.
- Dependency specs: [clothing](clothing-layer-system.md), not built yet, and [saved state](save-state.md), built. `equipment-on-body` has no spec yet.
- Related specs, built: [inventory](inventory-and-ownership.md), [perception](perception.md), [temperature](temperature-and-comfort.md), [doors](door-handling.md). Not built: [wardrobes](wardrobe-generator.md), [held items](held-item-use.md), [clubs](private-club-access.md), [hiding](hiding-spots.md).

## Player experience

**On the street.** It starts to snow. I tap H and my hood comes up while I keep walking. I hold H, pick my gloves from a small list and pull them on as I cross the road.

**At home or in the change room.** I press E at the closet. The camera turns to face me, and as I move down the list the clothes appear on me at once, with "Warm to about 5 °C" beside them. I press E again and walk off, never shown undressed.

**In a washroom.** Two streets from something I should not have done, I shut a washroom door and swap the orange top for the grey sweater in my pack. A person who saw only my clothes no longer knows me. One who saw my face still does.

**A good version** never takes the controls away in the street, never loses a garment, and always says why something was refused. **A bad version** plays a slow dressing animation, lets a hat swap in full view erase a crime, or refuses entry through an invisible rule. There is no needs meter, as [the direction](../direction.md) asks.

## Behaviour and numbers

Times are in seconds from the accepted input and distances in metres unless stated.

### The two kinds of change

| Kind | Where | What may change |
|---|---|---|
| Street change | Anywhere the player is on foot or sitting, indoors or out | Hood, hat, gloves, scarf, and any garment of the outer layer. An open coat may be closed and a closed coat opened |
| Full change | Only at a change place | Every layer, in one confirmed set |

The Clothing layer names decide this: `outer` and accessories on the scalp, face, neck and hands are street garments, and `base`, `mid` and feet are not. A sweater is `mid` even when outermost.

### Street controls

H means clothes only when the player is neither driving nor on a bus shift. The bus shift in `src/duty.ts` already uses H for "hold", and two unbuilt vehicle specs also use it. A passenger may use it.

- **Tap H** means released before 0.20, the held item wheel's limit for Q. The change is accepted at the release.
- **Hold H** for 0.20 opens the street list. H may then be released, and the list stays open.
- Key repeats do nothing.

A tap picks the first case that applies.

1. The worn outer garment has a hood. It goes up or down.
2. A hat is worn. It comes off.
3. A hat is carried. It goes on. The last hat worn is used first, then the carried hat with the lowest inventory ID.
4. Nothing applies. Show "You have no hood or hat with you" for 2.0 and change nothing.

If a worn hat or helmet blocks the hood, Clothing refuses the plan and the player sees "Your hat is in the way of the hood".

**The street list** shows at most eight rows on the right of the screen, chosen to match the held item wheel, and scrolls for more. Worn street garments come first, from head to hands, then carried ones in inventory order. Each row names the garment and its action, for example "Grey parka, take off". The last line shows the outfit's warmth phrase.

- The world keeps running and the player keeps walking, running and looking.
- The mouse wheel or the Up and Down arrows move the highlight. Digits 1 to 8 pick a row directly. Enter or H confirms. Escape, or a chosen 6.0 without input, closes the list.
- WASD, Space, Shift, E, left click and T keep their usual meanings. A left click or E closes the list and then does its ordinary job.
- The list never takes the focus, because movement stops while a panel holds it. Do not build it as a UI framework `menu` or use `installFilter`, which the framework already holds. Listen on `window` in the capture phase, and while the list is open call `preventDefault` and `stopImmediatePropagation` for Escape, Up, Down, Enter, the digits and the wheel. Otherwise they also open the map and move the camera.

**Touch and gamepad.** The phone panel opened with P always offers "Clothes", straight after the place of "Drop satchel" in `phone()` in `src/connections.ts`. It closes the panel and opens the same list, with a "Hood" or "Hat" row at the top. A tap on a row confirms it. The game reads no gamepad today. When `gamepad-controls` exists it calls `openStreetList` and supplies move and confirm.

**With a garment already in the hand,** left click puts it on, through `HeldUse.register('change-clothes', revision, ['garment'])` once held item use exists. Until then only the list offers it. An empty-handed click still punches.

### Street timings

Only the hat value comes from counted footage. The others are chosen, so the builder must look at each one in the running game.

| Action | Free hands needed | Takes effect at | Hands free again at |
|---|---:|---:|---:|
| Hat on or off | 1 | 0.35, counted | 0.70 |
| Hood up or down | 1 | 0.30 | 0.60 |
| Gloves on, as a pair | 2 | 0.70, one 0.35 reach per hand | 0.95 |
| Gloves off, as a pair | 2 | 0.50 | 0.75 |
| Scarf on or off | 2 | 0.45 | 0.80 |
| Coat on | 2 | 0.90, two sleeves at 0.45 | 1.60 |
| Coat off | 2 | 0.60 | 1.20 |
| Coat opened or closed | 2 | 0.40 | 0.70 |

Only the arms and torso play the action. Speed, turning and the camera do not change. A jump is allowed and the action carries on. Player activity refuses this today, so milestone 2 adds the exceptions listed under Interfaces.

A garment that comes from a pocket or a bag is first fetched as `equipment-on-body` defines. Until that exists, a fetch takes 0.48, the wheel's time for a change of hands to a different place, and the action starts when it ends.

### One timeline for a street change

1. **Accepted** at a tap's release or a row's press.
2. **Checks at 0,** in this order: the player may act, enough hands are free, the garment is still where the list showed it, and there is a place for whatever comes off. A failed check shows its reason, reserves nothing and ends.
3. **Reach.** Clothing reserves the garment, the hands and the destination through `prepareChange`. Nothing has moved yet.
4. **Takes effect.** `commitChange` runs once at the time in the table. The inventory, body and warmth change, witnesses are told and the save is written, all in the same update.
5. **Recovery.** The arms return, and the hands are free at the last time in the table.

**Cancel.** Before the change takes effect, Escape, a punch thrown or received, a fall, entering water, entering a vehicle, being grabbed or losing window focus cancels it. P and M also cancel it and then open their panel. The arms return over a chosen 0.20. The action that cancelled it goes ahead on the same press. **After it takes effect,** the same causes end only the recovery, and the garment stays changed.

**Movement never cancels a street change,** except when a worn pack is involved. Clothing cancels an *unmarked* reach when the movement input exceeds 0.075, but defers to the owner of marked tracks. Supply marked tracks that declare `movement: 'free'`.

**Nothing is buffered.** A second H or a second row during an action does nothing.

### Where a removed garment goes

Try these places in order. Use the first that `Inventory.preview` accepts.

1. **Hat, gloves, scarf:** a coat or trouser pocket, then the worn bag, then a free hand.
2. **Coat:** the hand that is free after the action, draped over the forearm.

If nothing accepts it, refuse at step 2 with "You have nowhere to put your hat". The garment stays on.

In millimetres, the current pocket is 170 × 100 × 35 and holds 2 items and 500 g. The current pack is 400 × 260 × 150 and holds 12 items and 10,000 g. The player carries at most 20,000 g. Folded gloves of 160 × 95 × 30 fit a pocket. A cap of 200 × 160 × 60 fits only the pack or the hand. A folded coat of 360 × 260 × 80 fits the pack, but a parka thicker than 150 does not. These garment sizes are chosen until each pattern has its own.

A coat over the forearm uses one hand. It can be put in the pack through the list, dropped with T, or hung on a hook. Entering a vehicle, or picking something up with that hand, is refused while it is held, as for any held object today. A punch still works.

**What is in the pockets stays in the pockets.** A phone in a coat pocket goes where the coat goes, and the coat's row adds "phone inside". The two default pockets of the current student belong to the trousers.

### Coats and backpacks

A backpack sits over a coat, so it must come off first. Only this street change needs the player to stand still.

| Step | Coat on | Coat off |
|---|---:|---:|
| Pack is on the ground beside the left foot | 0.50 | 0.50 |
| Coat takes effect | 1.40 | 1.10 |
| Arms are clear of the coat | 2.10 | 1.70 |
| Pack is on the back | 2.60 | 2.20 |
| Finished | 3.00 | 2.60 |

These are the coat times above, started 0.50 later. The pack times are chosen until `equipment-on-body` supplies its own.

- A removed coat goes straight into the pack if it fits. Otherwise it stays over the forearm and the pack goes back on one shoulder.
- If the player is moving when they choose this, the row reads "Stand still to change under your pack" and nothing starts.
- Movement input above 0.075 during the action ends it at the last completed step and the player walks at once. If the pack is on the ground, it stays there as an ordinary object, and "Your pack is at your feet" shows for 2.0. `src/things/held-props-and-grips/loose.ts` and `pack.ts` already draw a loose pack and let E pick it up within 0.94. Reuse them and add no second pack model or prompt.
- The pack is set down only on ground that Clothing's swept drop test accepts. On a stair, a steep bank or a ledge narrower than the pack, refuse with "No room to put your pack down".

A satchel or a tote slides off within the ordinary coat time, and the player may keep walking.

### Change places

A change place is a record with an ID, a kind, a floor area, an optional door, an optional store and a camera view.

| Kind | Private when | Store used | Prompt |
|---|---|---|---|
| Home closet, wardrobe or dresser | The player lives there or was given access | That furniture's own contents | Change clothes |
| Fitting room | Its door or curtain is shut | The clothes the player brought in | Try on |
| Locker room or change room | The player stands within 1.20 of a locker or bench in the room | The player's own locker, if one is rented | Change clothes |
| Washroom, single room | Its door is shut | One hook | Change clothes |
| Washroom, stall | The stall door is shut | One hook | Change clothes |

- Register the prompt in the `interact` slot at priority 155. Arbitration compares how directly the player aims first, and priority only between equals. At equal aim, operated points at 160, such as a locker door or a tap, win, and seats at 120 do not.
- Hiding, once built, registers at 165 and shows only while the player is crouched or hunted, so at equal aim it wins in a stall at those times.
- Reach is a chosen 1.20. The place must be on the same level, with no wall, glass or closed door between.
- While the player stands inside a place with its door open, the prompt reads "Close the door to change" and E closes it.
- One person uses a fitting room, stall or single room at a time. Several may use a change room, and anyone there may see the change.
- Opening hours and locks belong to the door's owner.

### The change screen

1. E is accepted at 0. Names appear at once, with "Getting ready" beside any garment whose files are still loading.
2. The camera moves to the place's stored view over a chosen 0.25, and the body turns to face it. In a small room the view is at 1.45 above the floor, in the corner farthest from the door, with a 70 degree lens.
3. The left side lists saved outfits, then the garments worn, carried or in this place's store, by row: head, neck, outer, top, legs, hands, feet, extras.
4. Moving the highlight previews the garment on the body in the next drawn frame, through `previewOutfit`. A preview moves nothing in the inventory.
5. E, Enter or a tap picks a garment for its row. "Wear these" confirms the whole set. A saved outfit is confirmed with one press.
6. `commitChange` applies the whole set in one update. The list closes over 0.20, the camera returns over 0.25, and the player can move from the instant of confirmation.
7. Escape, M, or W, S or the touch stick held forward or back for 0.25 leaves with nothing changed. The hold is chosen.

A drag, or the A and D keys at a chosen 180 degrees per second, turns the body. Milestone 1 builds this preview, turn and confirm control. The unbuilt `wardrobe-and-appearance-screen` and [character creator](character-creator.md) can share it later.

**Speed.** The outfit worn before this one is highlighted first, so two presses of E change into it. Game time does not skip.

**Saved outfits.** The player can store up to 8 outfits, chosen to fit on one page. An outfit is a list of garment IDs with the hood and coat positions. If a garment is elsewhere, its line says where, such as "Navy hoodie, in your locker", and the outfit can be confirmed without it unless the hips would be bare.

**Clothes that come off** go into the closet or rented locker, and otherwise into the bag, then a free hand. If something does not fit, "No room for the grey parka" replaces "Wear these", with two choices: go back, or "Leave it on the hook".

**The hook** holds a chosen 3 garments and 5,000 g. A garment left there is still the player's, and somebody else can take it under the inventory owner's rules.

**Minimum dress.** Every confirmed set must cover the hips, a chosen limit. A bare chest and bare feet are allowed.

### Bought, found and stolen clothes

- **Bought.** A garment can be worn once `shop-purchase-interface` completes its sale. "Wear it now" at a till is offered only for street garments.
- **Found.** A found garment behaves like any other. If Clothing reports that it cannot fit, the row says "Does not fit you". Nothing resizes itself.
- **Stolen.** Wearing a stolen garment never clears its rightful owner or any open case in the inventory. An owner who sees their own garment on the player within appearance range receives `ownGarmentSeen` with that garment's ID.
- **In a fitting room** the player may bring at most 6 garments, a chosen common shop limit. They stay the shop's, and trying them on is not theft.
- **Leaving a fitting room in unpaid clothes** keeps them marked `unpaid`. Inventory has no such mark today, only `stolen`. `shop-purchase-interface` supplies it, and until then only the test fixture does. Both lists show "Not paid for" beside each. They can be paid for while worn, and the shop's owner decides when they count as taken. This item only publishes `unpaidWorn` with the garment IDs at each change and at each level or building exit.

### Warmth

Every garment has an insulation value in clo, which is 0.155 m²·K/W. Use the pattern's own value when a clothing item supplies one. Otherwise use this table, from ISO 7730 table C.2 except where marked.

| Place | Garments and clo |
|---|---|
| Next to the skin | Underwear 0.03, long underwear for the legs 0.10 |
| Tops | T-shirt 0.09, short-sleeve shirt 0.15, long-sleeve shirt 0.25, flannel shirt 0.30, thin sweater 0.20, sweater or hoodie 0.28, thick sweater 0.35 |
| Legs and dresses | Shorts 0.06, light trousers 0.20, trousers or jeans 0.25, insulated trousers 0.35, light skirt 0.15, heavy skirt 0.25, winter dress 0.40 |
| Outer | Light summer jacket 0.25, jacket, shell or windbreaker 0.35, fibre-pelt jacket 0.40, down jacket 0.55, coat 0.60, parka 0.70 |
| Feet | Socks 0.02, thick ankle socks 0.05, thick long socks 0.10, thin-soled shoes 0.02, thick-soled shoes 0.04, boots 0.10 |
| Accessories | Gloves 0.05. Hat, scarf and raised hood 0.05 each, chosen to equal gloves |

An unknown garment uses a chosen value for its layer: base 0.25, mid 0.28, outer 0.35, any other 0.02. The report lists every pattern that used this fallback. An open coat or jacket counts a chosen 0.75 of its value.

`outfit clo = 0.161 + 0.835 × sum of garment clo`. With no garments at all, return 0 instead.

| Example | Sum | Outfit clo | Band |
|---|---:|---:|---|
| Underwear, T-shirt, shorts, socks, thin shoes | 0.22 | 0.345 | summer |
| Underwear, short-sleeve shirt, light trousers, socks, thin shoes | 0.42 | 0.512 | light |
| Underwear, shirt, trousers, jacket, socks, thick shoes | 0.94 | 0.946 | jacket |
| Underwear, shirt, trousers, sweater, coat, thick ankle socks, boots | 1.56 | 1.464 | coat |
| Long and ordinary underwear, shirt, thick sweater, trousers, parka, thick long socks, boots, hat, gloves | 1.98 | 1.814 | parka |
| The same with insulated trousers over it, scarf and raised hood | 2.43 | 2.190 | parka |

ISO 7730 table C.1 gives 0.50 for the second example and 1.00 for the third.

The bands use the temperature item's names for residents. A band runs from its lower limit up to, but not including, the next one.

| Band | From clo | Resident target for this band | Phrase shown |
|---|---:|---|---|
| summer | 0 | 24 °C or more | For hot days |
| light | 0.43 | 15 to under 24 °C | Warm to about 15 °C |
| jacket | 0.73 | 5 to under 15 °C | Warm to about 5 °C |
| coat | 1.20 | −10 to under 5 °C | Warm to about −10 °C |
| parka | 1.68 | Below −10 °C | For deep cold |

The limits 0.43, 0.73 and 1.20 are midpoints between neighbouring examples. The last midpoint, 1.64, is raised to 1.68 by choice, because the coat example with every accessory already reaches 1.631.

The second phrase compares the band with today's. The temperature service returns the outdoor `apparent` temperature, not a band, so this item maps it with the middle column above. The same band says "Right for now", a lighter one "Too light for now", and a heavier one "Too warm for now". Indoors it adds "outside".

This item changes no speed, health or stamina. `body-temperature` will own every bodily effect.

### What a witness can describe

Publish one appearance record for the player. Each part is what can be seen from outside.

| Part | Content | Weight |
|---|---|---:|
| `outer` | Family and main colour of the outermost torso garment | 45 |
| `legs` | Family and main colour | 20 |
| `head` | Hat, raised hood or bare, with its colour | 15 |
| `bag` | Kind and colour, or none | 15 |
| `shoes` | Family and main colour | 5 |

The weights are chosen and add to 100.

`compare(a, b)` looks only at parts that were seen both times. Two parts match when the family is the same and the colours are within a chosen 0.08 in OKLab distance. The score is `100 × matched weight / compared weight`. If the compared weight is below 45, return `unknown`. At 60 or more return `possible`. Below 60 return `different`.

| Change since the witness looked | Score | Result |
|---|---:|---|
| Nothing | 100 | possible |
| Hat only | 85 | possible |
| Hat and bag | 70 | possible |
| Trousers, shoes and hat | 60 | possible |
| Coat only | 55 | different |
| Coat, trousers, hat, bag and shoes | 0 | different |
| Only the outer garment seen both times, unchanged | 100 | possible |
| Only trousers and hat seen, compared weight 35 | none | unknown |

`possible` never means identified. It only lets `suspect-identification` look twice.

**The face decides first.** Clothes matter only when the face was not seen or is covered now. Nothing recognises the player by face in live play today: only a fixture calls `matchInputs` in `src/things/reputation-and-gossip/news.ts`, and `Actions.face()` sends no value. Leave that code alone. `suspect-identification` will own the live match.

**Covering the face.** When worn garments cover both the nose and the mouth, as a pulled-up scarf, a balaclava or a ski mask does, set `mask: true` on the player's face point. Perception already drops a masked face. A raised hood, a cap or sunglasses alone do not set it.

**A known effect on existing incidents.** `Actions.prepare` returns only witnesses who saw the face, so a covered face leaves a shove, a theft or a cabin offence with no witnesses at all. This stands until `witness-reporting` can use an account without a face, and check 15 records it.

**Being seen while changing.** At the instant a change takes effect, emit one perception event with action `changed-clothes`. It carries the player's chest position twice, as roles `clothes-before` and `clothes-after`, both with detail `appearance`. A point's `value` must be text, so each is the appearance record as JSON with its keys in a fixed order. The event also carries the face point and a `fabric` sound. An observer who sees both roles links the two appearances, and `compare` against either then returns `possible`. Perception's own range applies: 20 m in full light and less in the dark. Building windows block sight today, because only vehicle and train cabins have clear panes.

**Light indoors.** At light 0 nobody sees clothes at all. `fixedRooms` in `src/things/night-light-rendering/thing.ts` returns 0 for a room whose lamps have been converted, unless a light service adds some. Milestone 5 makes a converted room return its baked light value. The [personal records spec](personal-records.md) needs the same change, so whichever is built first makes it.

A closed door hides the change itself. Publish `enteredChangePlace` and `leftChangePlace` with the place ID, and emit each through perception as an action of the same name with the `clothes` point, because somebody who sees both can still link the two looks. Link them when the witness saw both within a chosen 120 s and nobody else used the place between them.

**Visibility.** The unbuilt [visibility item](noise-and-visibility-profile.md) turns clothing colour into visibility. Add no second effect. Clothing's `outfitFor` revision, which it watches, must change when the change takes effect.

### Being let in

A dress rule belongs to a zone. This item keeps the register and supplies these rules. The first four are chosen, and the laboratory row comes from the university page.

| Zone | Refused | Required |
|---|---|---|
| Shops, restaurants, cafes, bars | Bare chest, bare feet | None |
| Banks and convenience stores | A covered face | None |
| Gym floors | Bare chest, bare feet, sandals | None |
| Pool decks | Coats and outdoor shoes | Swimwear or a T-shirt with shorts |
| Teaching and research laboratories | Bare or open shoes, bare lower legs | None |

- **Clubs.** `private-club-access` decides in its own zones. Do not register a second rule for any zone it has claimed.
- **Never refused:** religious head and face coverings, medical items, health masks and mobility aids.
- **A person has to notice.** A rule acts only when a staff member on duty in that zone sees the garments, within 20 m in full light. No general service says who is on duty, so the zone's owner supplies the staff IDs with the rule. Until then only the test fixture supplies them, and the rule stays silent in play.
- **Unknown passes.** If Clothing cannot name a garment, it is allowed.
- **Only what shows is judged.** A closed coat over a bare chest passes. If the coat comes off, the rule is judged again.

**What happens.** The staff member turns to the player and says one line that names the garment, such as "You need a shirt in here". The player then has 120 s to change, cover up or leave. After that comes a second request and 60 s more, as in the private club spec. If the player stays, publish `dressIgnored` with the zone and the staff member. The zone's owner decides what follows. Until one exists, that staff member only refuses service.

Fixing the problem or leaving clears the request in the same update. The same person starts the same request at most once per visit.

### Residents

A resident may change under the same limits and timings. The wardrobe generator proposes a set, and `admit` returns a permission for one place, actor and set, lasting a chosen 30 s. For a full change a resident takes a private place, shuts the door and comes out changed. If the player opens the door meanwhile, the resident is drawn in the old set until the change takes effect. When nobody is near, the set applies when the resident would finish.

## States and edge cases

A change moves through `idle`, `preparing`, `reaching`, `changed` and `recovering`. A change-place session moves through `closed`, `opening`, `browsing`, `confirming` and `closing`. A garment is always in exactly one place, and the inventory decides where.

| Situation | Result |
|---|---|
| Sitting | Street changes work, except a coat under a pack. The seated hips do not move |
| Swimming, airborne, climbing, driving, riding a bicycle | A new change is refused with "Not right now". A bus or car passenger may change street garments |
| Knocked down, cuffed, or being carried | Refused. A reach in progress is cancelled |
| Carrying a person or a two-handed object | Refused with "Your hands are full" |
| Clothes tear or are pulled off | Clothing's result wins. Any reach for that garment is cancelled |
| The garment is taken from the hand before it takes effect | The change is cancelled as `withdrawn`, and the taker keeps it |
| The hood is up and the coat comes off | The hood goes down as part of the same change |
| Two people press for one fitting room | The earlier accepted press wins. In a tie the lower actor ID wins. The other sees "Occupied" |
| Someone opens the door while the player is browsing | The list stays open. The change is no longer private, and a viewer sees it |
| The shop closes while the player is in the fitting room | The staff member asks the player to finish. The door never locks the player in |
| A searcher opens the player's stall | The list closes at once and controls return in the same update |
| Rain, snow or wind | Street changes still work. `wetness-dirt-and-washing` owns drying |
| Night, summer or winter | The same actions. Night shortens witness ranges, and season changes the second warmth phrase |
| Two actions reach their moment in one update | Use Clothing's order: takeover, revocation, damage, then animation |

**Loading.** Clothing waits up to 8 s for garment files, waits 2 s, tries once more and ends by 18 s. The row says "Getting ready". If it fails, show "Could not get the grey parka ready", keep the old clothes and leave the row usable. A late result for a closed list or an older request never dresses the player.

**Stop and restart.** Closing the session, travelling, or unloading a level aborts the current change, releases its reservations, and restores the camera and the held item. If a wall blocks the camera view, keep the ordinary camera and still open the list.

**Failure at the moment of change.** If `commitChange` refuses, nothing changes and the reason is shown. If the save cannot be written, the change still stands in this session. `save-state` shows no warning itself, so read `snapshot('change-clothes').status` and show "Your clothes could not be saved".

**Reload.** A reload before the change takes effect finds the old clothes, and one after it the new ones. Garments on hooks, saved outfits, the last hat and a pack on the ground are saved.

**Saved data that no longer fits.** An outfit that names a missing garment keeps its other lines. `accepts` rejects a whole record with more than 8 outfits, a duplicate garment, an ID that is not text, or an unknown version. The item then starts with no saved outfits, and the host keeps the original bytes and blocks later saves of this record until a restart reads good data. Say once: "Your saved outfits could not be read. New ones will not be kept". Garments stay safe in the inventory, but hooks cannot be used in that session.

**Walls, glass, doors and floors.** A prompt and a hook need a clear line on the same level. Sight follows perception.

**Contacts.** The arms of a person changing push nobody. A pack or coat on the ground uses the physics owner's shape and mass.

## Interfaces

### What this item provides

Put the code in `src/things/change-clothes/`.

- `places.register(record)` returns a release function. A record is `{id, kind, world, level, area, door?, store?, hook?, view, capacity, access}`. `area` is a turned rectangle with a floor height.
- `places.at(point)` and `places.list(filter)` are read-only.
- `admit(actor, placeId | 'street', edits)` returns `{allowed, reason, token, until}`. This token is the permission that Clothing's `prepareChange(actor, token, expected, edits, destinations, signal)` expects.
- `change(actor, token, edits, destinations, signal)` runs one change and resolves with `changed`, `cancelled`, `refused` or `failed`, and a reason.
- `toggleHead(actor)`, `openStreetList()`, `openPlace(placeId)` and `close(reason)`.
- `outfits.list()`, `outfits.save(name, set)` and `outfits.remove(id)`.
- `warmth(actor)` returns `{revision, sum, clo, band, open, hood}`.
- `appearance(actor)` returns the frozen record with a revision, and `compare(a, b)` returns the score and result.
- `wears(actor, tag)`, `rules.register(zone, rule)` and `rules.judge(actor, zone, observer)`. The last returns `pass`, `refused` with the garment, or `unknown`.
- `observe(event, listener)` returns an unsubscribe function.

Events carry a serial, the actor, the time and the place. The order for each outcome is fixed.

| Outcome | Events in order |
|---|---|
| Street change completed | `accepted`, `reaching`, `changed`, `finished` |
| Full change completed | `opened`, `accepted`, `changed`, `closed`, `finished` |
| Cancelled before it takes effect | `accepted`, `reaching`, `cancelled` |
| Interrupted after it takes effect | `accepted`, `reaching`, `changed`, `interrupted` |
| Refused | `refused` only |
| Files failed | `accepted`, `failed` |

At `changed`, the inventory, `outfitFor`, `warmth` and `appearance` already return the new values. The other events are `enteredChangePlace`, `leftChangePlace`, `ownGarmentSeen`, `unpaidWorn`, `dressAsked`, `dressMet` and `dressIgnored`.

**Saved state.** Use the host store under the ID `change-clothes`, which the browser keeps as `waterloo.thing.1.change-clothes`. Version 1 is `{outfits: [{id, name, garments, hood, open}], lastHat, previous, hooks: [{place, garments}]}`. It has no migrations. Call `save()` and then `ctx.checkpoint()` in the same call as `changed`. `checkpoint` does nothing while the game is paused or closing. The worn set belongs to the inventory and Clothing.

### What this item uses

- **Clothing:** `previewOutfit`, `prepareChange`, `commitChange`, `cancelChange`, `outfitFor` and `observe`. This item never moves a mesh or a garment itself.
- **Startup:** `requires` lists the services in this section, with `door-handling` from milestone 3. Clothing must therefore be built first. Do not list or `ctx.get` an item that is not built. A missing requirement, or an error thrown in `setup`, stops every feature and the map, so a missing `places.json` or bad saved data must only leave an empty list and a warning.
- **Inventory:** `get`, `owned`, `held`, `contents`, `preview`, `subscribe` and `history`. Movements go through Clothing's one batch. Read each row's revision again when the batch is built, because an old `expected` revision is refused as `stale`.
- **Player activity:** first `register('change-clothes', …)` with `use`, `pickup` and `drop`. Then `begin('use', …)` with `movement: 'free'` and the hands from the table, then `commit`, `recover`, `finish` or `cancel`. `begin` returns nothing when another action is running, which is the refusal "Not right now". For a pack action declare `cancel-on-move`.
- **Exceptions that milestone 2 adds to player activity.** While a `change-clothes` action runs, `can()` refuses `jump`, `fight` and the phone's `openMenu` today. Allow these three for that owner only. `punch()` and `phone()` in `src/connections.ts` cancel the clothes action before they begin their own.
- **Garments in the hand.** `controls.reconcile` in `src/main.ts` rebuilds the used hands from a fixed list at every activity update and would clear a held garment. `city.propHands` is one slot, already taken by `loose.ts`. Add garments to the hands which that function returns, and let T drop them, since T reaches only satchels, food and held props today.
- **Interaction arbitration:** one provider for change-place prompts. This item listens for H and the list itself, and ignores them while another screen has the focus or the player types.
- **Perception:** `emit` with this item as owner, serials that rise by exactly 1 and a time that is not in the past; `prepare` for all observers at once; `probe` for one; and `listen` for one resident. Extend `src/things/perception/actions.ts` in two places. `face()` gains `mask` from `appearance`. `Actions.prepare()` gains one extra point with role `clothes` and the appearance value, placed at the torso. Give it the detail that `torso` has after the branches for each kind of action. A fixed `appearance` detail would add observations out to 20 m for an entry, whose own detail reaches 10 m. Do not change `torso` or add `clothes` to `required`. `stationActions.shove` builds its own sample and stays without clothes.
- **Temperature:** `at(point).apparent`.
- **Saved state:** the store descriptor, `save`, `snapshot` and `checkpoint`.
- **Doors:** the extension described under Coverage.

**Hooks needed from `equipment-on-body`, with a fallback for each.**

| Hook | Until it exists |
|---|---|
| Time and place to fetch a garment from a pocket or bag | 0.48 to the nearest free hand |
| Pack off and on, with times | The pack table above, moving the unit `itemId('city-property','pack')` from slot `back` through Inventory |
| Whether a bag blocks the outer layer | A backpack blocks. A satchel, tote or lanyard does not |
| Which garment owns each pocket | Inventory's `bins` on the garment, and the trousers for the two default pockets |

**Other missing owners.** Until `player-home` and `clothing-and-shoe-store-interiors` exist, the home closet and the fitting room are test fixtures. Until `suspect-identification` exists, only this item's checks read `compare`. Report each as waiting, not as covered.

### Hooks for items that depend on this one

- `resident-recognition-and-disguise` reads `appearance`, the masked face, `changed-clothes` and the two place events, and replaces `compare` as the judge.
- `event-oktoberfest-season` and `social-weddings` call `rules.register` for a hall and `wears` for costume or formal tags. A coat check registers a larger `hook`.
- `hobby-thrifting` offers "Wear it now" for street garments and registers its fitting curtain as a place.
- `hobby-knitting-sewing` adds finished garments to Inventory.
- `ice-skating` registers its bench as a change room limited to feet and calls `change` with the skates. It owns the lacing time.
- `body-temperature` reads `warmth` and Clothing's covered areas.
- `private-club-access` emits `dressRequested`, the change screen marks the garment, and that item judges again after `changed`.
- `hiding-spots` owns the stall while the player is hidden, and this item gives no prompt there.
- `belongings-screen` may call `openStreetList`.

### Existing code to keep and change

- **Keep** `dressStudent` and `fitting` in `src/eng-hoodie.ts` and the frames in `src/optical-frames.ts`, short previews that grant nothing. Keep the orange student as it looks until the player's first change.
- **Change** `core` in `src/library.ts` and `service` in `src/icefield.ts` as described under Coverage. Many buildings call `core` for stairs too, so add an optional argument after its present last one, `frontDoor`. Every call without it must keep the same mesh, collision and door threshold record.
- **Change** the phone panel choices in `src/connections.ts` by one entry with the localized key `change-clothes.phone`.
- **Change**, as described above, `src/things/perception/actions.ts`, `can()` in `src/things/player-activity-state/index.ts`, `punch()` and `phone()` in `src/connections.ts`, the hands in `src/main.ts`, and `fixedRooms`. The other callers of `actions.ts`, in `src/cabins.ts`, `src/recovery.ts` and `src/response.ts`, need no edit.
- **Extend** the localized text table with every line quoted here, and the captions with "fabric rustles".
- **Delete** nothing.

## Coverage

**Street changes** work everywhere on the map, for the player and for each of the 2,493 residents in `public/assets/population.json` with a Clothing outfit. Full changes happen only at places a resident can reach.

**Change rooms that can be walked into today.** Nine zones come from eight source lines, because one PAC line runs twice.

| Zone | Source |
|---|---|
| PAC level 1, `Change rooms`, two zones | `src/pac-rooms.ts:201` |
| PAC, `East change rooms` | `src/pac-rooms.ts:172` |
| Columbia Icefield, `Icefield lockers` | `src/icefield.ts:295` |
| Waterloo Memorial Recreation Complex (WMRC), `Universal change room` | `src/city-wmrc-pool.ts:218` |
| WMRC gym, `Change rooms` | `src/city-wmrc-gym.ts:126–128` |
| Park gym, `Team lockers` | `src/park-gym.ts:210` |
| Curling club, `Lockers` | `src/park-curling.ts:372` |
| Tennis club, `Lockers` | `src/park-tennis.ts:281` |

The WMRC gym lines also make one walk-in `Washrooms` zone with lockers, used like a change room.

**Washrooms and closed change rooms.** Thirteen source lines make solid blocks with a door drawn on them: 5 in `icefield.ts`, 6 in `pac-rooms.ts`, 1 in `slc.ts` and 1 in `student-rooms.ts`. Loops make more blocks than lines. Another 5 lines, 4 in `city-wmrc-pavilion.ts` and 1 in `city-wmrc-upper.ts`, draw a flat closed door on a wall with no block to cut. More washroom doors, not counted, stand in other `city-*`, `health-*`, `park-*` and `west-*` files. The place script must find them all, and lists a flat door as `closed`, or `waiting` when another item will build its room.

Turn each block into a usable single room behind its drawn door. Cut a recess 1.60 wide, 1.80 deep and 2.40 high into the block, centred on the door. Replace the one collision block with three around the recess, and make the door a real leaf of the size and colour drawn now: 1.152 × 2.14 in 0x875936 from `core`, and 1.101 × 2.217 in 0xa77a4e from `service` in `icefield.ts`. The room has a lock, a hook, a shelf, a plain mirror and a ceiling light. The size is chosen.

- **Doors need an extension.** Door handling cannot take a new interior door today: its `providers` are for exterior doors, and `DoorWorld.bind` accepts one installed set of leaves. Milestone 3 extends it to register a single interior leaf with E, collision, blocked sight, a lock and the latch sound.
- A block qualifies when it is at least 2.00 wide and 2.20 deep. `core` draws a door on both faces, unless `frontDoor` is false, and `service` draws one. Two doors both get a recess only when the depth is at least 1.80 + 1.80 + 0.30 = 3.90. Otherwise only the first face does.
- The PAC level 1 washroom block is 5.918 × 4.613, so both faces qualify. Where a block is turned a quarter turn, measure its depth along the door's own direction.
- A block that is too small keeps its closed door and is listed as closed.
- `commercial-washrooms` and `plumbing-fixtures` later replace these rooms and keep the place IDs, so clothes left on hooks carry over.

**Later places.** Homes, residences, fitting rooms and gyms register one record for each cubicle through `places.register`. Their interiors belong to other items.

**The place list is made by a script.** `node tools/things/change-clothes/places.mjs` builds every level, finds the zones and blocks above, and writes `public/assets/things/change-clothes/places.json` with an ID, position, size and status for each. The ID joins the building ID, the level, the kind and the order in the source. If that order changes, the script must fail instead of silently moving saved clothes.

## Art direction

**Motion.** Hands meet the garment. Sleeves go on one at a time, and a hood is gripped by its edge. This item adds arm and torso tracks for the twelve street actions, counting on and off separately, and for the pack. Blender sources go in `tools/things/change-clothes/` and exports in `public/assets/things/change-clothes/`.

**The small room.** Painted walls, a tiled floor, a scuffed kick plate, a steel lock that shows red or green, and one slightly bent hook, all from the material library. The door looks as it does now.

**The list.** Use the UI framework's panel, type and focus styles. Each row adds a small symbol. The highlight has an outline as well as a colour.

**Sound.** Play one soft fabric sound for each garment, a zip for a closing coat, and the existing latch for the door. Fabric reaches 2 m and a latch 6 m, perception's present values.

**Detail by distance and cost.** Near is under 8 m, middle is 8 to 20 m, and far is beyond that. All limits here are chosen and none has been measured.

| Part | Near | Middle | Far |
|---|---|---|---|
| Small room, open or occupied | 1,200 triangles, 2 draw calls | 300 triangles, 1 call | The present drawn door |
| Hook with 3 garments, from Clothing's bundle budget | 6,000 triangles, 12 calls | 1,500 triangles, 6 calls | 300 triangles, 3 calls |

The interior is not drawn while the door is shut and the camera is outside. The worst case is four open rooms in view with one full hook: 10,800 triangles and 20 draw calls. Worn clothes use Clothing's budget.

**Textures.** Use one 512 × 512 atlas in KTX2 at one byte per texel. The top half holds eight list symbols of 128 × 128, and the bottom half the lock, shelf label and wear marks. With mipmaps it uses 0.33 MB. All other surfaces share the library's textures.

**Reference assets.** Render the small room beside `lockers` from `src/icefield.ts`, and the dressed student beside Clothing's review actor.

## Milestones

```json
[
  {"title": "Change a whole outfit in a change room", "goal": "Add change places, permissions, the change screen, saved outfits and the test control, working in the two PAC level 1 change rooms with an exact inventory and a safe result when files fail."},
  {"title": "Hood, hat, gloves, scarf and coat on the move", "goal": "Add the H key, the street list, the phone panel route, the twelve street actions with their timings, the player activity exceptions, garments in the hand, cancelling, and the coat under a backpack."},
  {"title": "Small rooms, home closet and fitting room", "goal": "Open the PAC level 1 washroom block as two private rooms with doors and hooks, and add the home and fitting-room fixtures with occupancy. Extend door handling for one interior leaf, and emit entering, leaving and changing to perception."},
  {"title": "Warmth and bought, found or stolen clothes", "goal": "Compute and show the warmth band and today's phrase, keep ownership through every change, and publish unpaid and recognised garments."},
  {"title": "What witnesses can describe", "goal": "Publish the appearance record, add it to every change event and incident, cover the face, make converted rooms report their light, and return the comparison score."},
  {"title": "Dress rules and polite requests", "goal": "Register the ordinary rules, let staff who can see the clothes ask once and then again, and clear the request when the clothes are right."},
  {"title": "Every place on the map and every resident", "goal": "Generate the place list for all levels, open every washroom block that is large enough, let residents change by the same rules, and meet the drawing and time budgets."}
]
```

## Acceptance checks

**Setup for all checks.** None of this exists today: Clothing must be built first. Milestone 1 delivers `node tools/things/change-clothes/court.mjs --case N --out DIR` and `registerCapture('change-clothes', {prepare, ready, target, observe, dispose})` for the existing capture harness. The adapter can reset, dress, give items, delay or fail files, force rule zones and the apparent temperature, and read state. It pins people with `perception.track(id, reader)` and forces light with its own `registerScene` provider, since the newest provider wins. Later milestones extend it. Run on Ralph in Chrome with Metal, on localhost with `?qa`, 1440 × 900 at scale 1, with empty storage. Set the case fields `when` to `2026-10-06T13:00:00-04:00` (the harness refuses a time ending in Z), `seed` to 37 and `sky` to `Clear`. Wait until `walk.things.ready` is true and all named garments report ready, then advance in `ticks` of 1/60 s, an even number. Event times may differ by one step, 0.017 s. Input times count from the start of the case. None of these checks has been run.

**Poses.** Positions are metres east, height and metres south. Every standing point below was computed from the project's data to be free, with a clear line to its subject. Moving people and objects were not included, and nobody has looked at these views in the game.

- **COURT:** player (17.65, 5.69, 66.70), yaw 2.45, pitch 0.38. Its wide recorder is at (23, 10, 62) looking at (16, 6.5, 68).
- **ROOM:** the second PAC level 1 change room, player (−324.108, 1.485, −280.898), yaw −0.291, pitch 0.15, facing the lockers 0.78 away. Its wide recorder is at (−320.891, 3.36, −274.192) looking at (−324.108, 2.46, −280.898).
- **WASH:** the PAC level 1 washroom block, player (−311.772, 1.485, −273.694), yaw 1.280, pitch 0.15, facing the door 0.90 away. Its wide recorder is at (−309.051, 3.16, −271.897) looking at (−312.632, 2.56, −273.952).
ROOM and WASH use the PAC origin (−329.126, −266.221), its turn of 1.2796 rad and the level 1 floor at 1.485.

**Starting clothes** unless stated: underwear, long-sleeve shirt, trousers, sweater, socks, thick shoes, and an open coat with its hood down. The pack holds a cap, gloves, an orange T-shirt and shorts. The normal view is the game's following camera, and every case also records its wide view.

1. **Milestone 1, player view.** At ROOM press E at 1.00. The list is open and the camera is in place by 1.25. Move to the orange T-shirt and it is on the body in the next frame, while the inventory revision is unchanged. Pick the T-shirt and shorts and confirm at 3.00. Require one `changed` event, the new clothes in that frame, the old clothes in the pack or a free hand, the list gone by 3.20 and the player moving if W is held at 3.02.
2. **Milestone 1, wide view.** From the ROOM recorder, repeat case 1 using a saved outfit and press E at 1.00 and 1.50. Two presses finish the change. No recorded frame shows an uncovered torso or hips, two copies of a garment, or a garment that the inventory does not place on the body.
3. **Milestone 1, edge case, failure.** Delay the T-shirt files for ever. Confirm at 1.00 of active loading. The row says "Getting ready", and it fails by 19.00 with the old clothes on. Deliver the files at 20.00 and nothing changes. Then fill the pack and both hands and require "No room", with the set not confirmed. Reload before and after a successful change and require the old and the new clothes. Start once with a damaged `waterloo.thing.1.change-clothes` and once without `places.json`: the map still starts, and the first shows the saved-outfits message.
4. **Milestone 2, player view.** At COURT with the coat closed, hold W from 0.50. Press H at 1.00 and release at 1.10. The hood takes effect at 1.40 and the action finishes at 1.70. Speed and heading match a run without H within 0.01 m/s and 0.005 rad. Replace the coat with a jacket that has no hood, wear the cap, and tap again. The cap leaves the head 0.35 after release and is in the pack.
5. **Milestone 2, wide view.** From the COURT recorder, with no pack, sprint and choose "coat, take off". It takes effect at 0.60 and the hands are free at 1.20. The coat hangs over one forearm and does not pass through the body. Press T and it lies on the ground as the same inventory ID. Pick it up, choose "coat, put on", and it is on again at 0.90. Open the same list from P with touch input and repeat. While the list is open, Escape closes only the list, and the arrows and wheel move neither camera nor zoom.
6. **Milestone 2, edge cases.** Choose the coat with the pack on while standing. Require pack down at 0.50, coat off at 1.10, pack on at 2.20 and finished at 2.60, with the coat in the pack. Repeat with W pressed at 0.80. The coat is still on, the pack is at the feet and the player walks at once. Return and press E: the existing pickup puts the same pack ID on the back. Jump 0.20 into taking a hat off: the jump happens and the hat comes off at 0.35. Punch at 0.20 instead: the punch starts on that press and the hat stays on. Punch at 0.40: the hat stays off. Press H three times during one action and require one change. In a bus shift (`?shift=1`) press H and require only the shift's "hold". Carry a two-handed object and require "Your hands are full".
7. **Milestone 3, player view.** At WASH open the door with E, walk in, close it and press E. Change the coat for the orange T-shirt and leave the coat on the hook. Open the door and walk out. Require the coat on the hook under its own ID, and still there after a reload.
8. **Milestone 3, wide view.** Force light 1 and pin an observer at (−307.203, 1.485, −271.447), 5.98 from the door and facing it. From the WASH recorder repeat case 7. The observer receives `enteredChangePlace` and `leftChangePlace` and no `changed-clothes`. The closed door looks the same as the drawn door it replaces, within 2/255 in each sRGB channel, from the recorder pose.
9. **Milestone 3, edge cases.** Send a pinned test actor and the player to one room in the same step. One is admitted and the other is refused with "Occupied". Open the door while the player browses, confirm, and the observer of case 8 now receives `changed-clothes`. In the fitting-room fixture bring 6 shop garments and require a refusal for the seventh. Crouch in the closed room and require the hiding prompt if that item is installed, and otherwise no error.
10. **Milestone 4, player view.** At COURT read the street list. The six inner garments add to 0.87 and the open coat adds 0.45. The sum 1.32 gives 1.263 clo and the band is coat. Close the coat: 1.47 gives 1.388. Take it off: 0.87 gives 0.887 and the band is jacket, "Warm to about 5 °C". Force the apparent temperature to 10, 0 and 20 °C and require "Right for now", "Too light for now" and "Too warm for now".
11. **Milestone 4, wide view.** From the COURT recorder give the player a bought hat, a found scarf and a stolen jacket, and wear each. Owner, case and ID are the same before, during and after. Pin the jacket's owner 8 m away at (12.55, 5.50, 72.86) facing the player, with light forced to 1. Require one `ownGarmentSeen`. At 21 m, (4.26, 5.39, 82.87), require none.
12. **Milestone 4, edge cases.** Test sums at the limits. Outfit values of 0.429, 0.430, 0.729, 0.730, 1.199, 1.200, 1.679 and 1.680 give summer, light, light, jacket, jacket, coat, coat and parka. An empty set returns 0. Walk out of the fitting-room fixture in unpaid clothes and require `unpaidWorn` with those IDs and "Not paid for" in the list. Put a phone in a coat pocket, leave the coat, and find the phone in it.
13. **Milestone 5, player view.** At COURT force light 1. Pin a witness 15 m away at (8.08, 5.34, 78.25), facing the player. The player wears a closed coat. The witness records the clothes but not the face, because 15 is more than 10. Pull the witness's sight away, take the coat off, and restore it. The score is 55 and the result is `different`. Repeat in full view: the witness receives `changed-clothes` and the result is `possible`.
14. **Milestone 5, wide view.** From the COURT recorder put the witness at (12.55, 5.50, 72.86), 8 m away, and read `probe` with the player's live points. With the face open, the witness gets the face and the clothes. With a scarf over the nose and mouth, only the clothes. With only a raised hood, both again. Then run the existing gossip fixture's `incident('robbery')` for its resident Nora: `matchInputs` still names the player with mask false and returns null with mask true.
15. **Milestone 5, edge cases.** Compare fixed records and require 100, 85, 70, 60, 55 and 0 with the results in the table, and `unknown` at a compared weight of 35. Put a wall between the witness and the change and require no event. Compare a push and a car entry before and after this milestone with the face open, at 8, 12 and 19 m. Require the same witnesses and, apart from the added `clothes` point, the same observations. Repeat the push with the face covered and require no witness, the known effect above. In a converted PAC room without forced light, require a light value above 0.
16. **Milestone 6, player view.** At COURT force light 1 and a shop zone whose fixture names one staff member, pinned 8 m away at (12.55, 5.50, 72.86). With no pack and a closed coat over a bare chest, nothing happens. Take the coat off at 1.00. It takes effect at 1.60, and one request follows naming a shirt. Put the coat back on and require `dressMet` in the update when it takes effect.
17. **Milestone 6, wide view.** From the COURT recorder ignore the request. The second request comes 120 s after the first, and `dressIgnored` comes 60 s later, at 180 s. The player is never moved, held or locked out by this item.
18. **Milestone 6, edge cases.** Remove the staff member and require no request. Pin the staff member 21 m away at (4.26, 5.39, 82.87) and require none. Wear a religious head covering, a health mask and an unnamed garment in the strictest zone and require a pass. Claim a zone as `private-club-access` would, through the fixture until that item exists, and require that only that claim answers.
19. **Milestone 7, player and wide views of coverage.** Run the place script. It must list the 9 zones in the coverage table, the walk-in washroom zone, and every washroom and change-room block and flat door, each as open, closed or waiting, with none missing. Change at the first open place of each building in the normal and wide views. Report the totals. Nothing waiting counts as covered.
20. **Milestone 7, edge case, residents.** Pin one resident at a PAC room, one walking at COURT, and one far away. Give each a proposed change. The first changes behind a shut door, the second changes only the hat in 0.70, and the third is already changed when the player arrives.
21. **Milestone 7, edge case, detail.** With the WASH door open, stand 8 m from the block at (−305.728, 1.485, −269.125) and then 20 m from it at (−294.232, 1.485, −265.680), facing the door. At each, capture the nearer and the farther version from that one pose. No pixel differs by more than 2/255 in any sRGB channel.
22. **Milestone 7, performance.** At COURT and WASH measure 600 frames after 120 warm-up frames, with this item off and then on, in the same view. The median frame time may rise by at most 0.5 ms and the 95th percentile by 1.0 ms. The item's own idle update stays under 0.05 ms at the median. Four forced open rooms and one full hook add at most 10,800 triangles, 20 draw calls and 0.33 MB of textures. These limits are chosen. Today's frame times have not been measured, so record them first.

## Out of scope

- Cloth, layers, fit and tearing: `clothing-layer-system`. The garments: `winter-outerwear`, `headwear-and-eyewear` and the other clothing items.
- What residents wear, the final wardrobe screen, uniforms as disguises, reports, pockets, bodily cold, washing, paying, shop interiors, full washrooms and club rules belong to the items named above.

