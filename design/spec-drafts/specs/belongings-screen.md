# Belongings screen

## Summary

The Belongings screen is the Belongings tab of the pause menu. It lists everything the player carries or owns, grouped by where it is: hands, pockets, bag, bicycle, car trunk, home and elsewhere. Choosing an item shows its size, weight, legal owner and whether it is stolen, with buttons to use, drop, give, store or sell it. Keys also list the doors and cars they open.

This item owns the page, the wording for each kind of item and place, moves between the player's own pockets, bag and nearby stores, and a small registry that lets other items supply actions, stores and lock names. It does not own physical actions. Use, drop and give close the menu and are carried out in the world by the item that owns that action.

This spec was written and traced through the code on 24 December 2026, on a computer that cannot run the game. The inventory arithmetic and refusals marked "Node probe" come from running the inventory source alone in Node. No acceptance check below has been run.

**What exists today.** Inventory, residents, text, the HUD and food orders are built. `pause-menu` is not, so there is no tab to fill until it lands. No built feature supplies a trunk, a home store, a lock name, or a general way to use, put down, give or sell an item. The only working fallbacks are unpacking the current food order and dropping a carried satchel.

## References

- **Satchel, Red Dead Wiki**: https://reddead.fandom.com/wiki/Satchel. The site refused to open, so only the search summary was read. It describes a satchel sorted by category with a limit per item, and a horse's own store that opens only beside the horse. Take the rule that a separate store needs you to be next to it. Do not take the per-item limits, because this game uses real weight and volume.
- **How to sell stolen goods in Kingdom Come: Deliverance**, Shacknews, 16 February 2018: https://www.shacknews.com/article/103409/how-to-sell-stolen-goods-in-kingdom-come-deliverance. It says a small red hand appears beside a stolen object in the inventory, and that only certain characters buy such goods. Take a mark on the row itself. Use a different shape and add the word, so that colour is never the only signal.
- **Player interaction menu**, Rockstar Support: https://support.rockstargames.com/articles/2eNVBLvgh6FFsGbesBZQGi/how-to-open-the-player-interaction-menu-in-gta-online. The page timed out, so only the search summary was read. It describes one menu that holds the inventory and its quick actions. Take acting on an item straight from the list.
- **W3C listbox pattern**, undated: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/. Up and Down move between options, Home and End are strongly recommended above five options, typing letters finds an option, and each group needs a name. Take all four.
- **WCAG 2.2**, 12 December 2024: https://www.w3.org/TR/WCAG22/. Take 4.5:1 text contrast and the rule against using colour alone.
- **Project specs.** `design/specs/pause-menu.md` supplies the tab, its size and its limits. `design/specs/inventory-and-ownership.md` supplies custody, legal owner, capacity and theft records. `design/specs/settings-menu.md` supplies the response limits used in the cost check.
- **Project recording**, reported in `design/specs/ui-framework.md` on 19 December 2026. At 25 samples a second, a menu changed in the same sample as the accepted input. Take zero added delay for opening, selecting and moving.

No reference footage was timed for this spec. The screen has no animation of its own, so its only timing is the zero added delay above.

## Player experience

You stop outside the library and press Escape, then choose Belongings. Along the top it says "Carrying 7.7 of 20 kg". Below is a plain list. Your phone and two keys are in your pockets. Your mug and a radio are in your backpack. The radio has a small torn-tag mark and the word "Stolen".

You choose the radio. On the right you read that it weighs 1.5 kg, measures 24 × 18 × 3 cm, and belongs to someone else. You choose the car key and read "Opens: your car". An old key says "No longer works".

You choose the phone, press Store, then Backpack. It moves at once, and the numbers for both places change. You choose the mug and press Use. The menu closes, the walk resumes, and the mug is in your hand. Left click now does whatever a mug does.

Your toolbox is listed under your car's trunk, but its Store button is grey, with "Go to the car to move this." Beside the open trunk, the same button works.

The screen should feel like looking through your own things. It has no item levels, rarity colours, collection counts or prices floating on icons. A bad version would let you teleport tools out of a distant car, reveal who stole your umbrella, or make you guess why a button is grey.

## Behaviour and numbers

Values marked "chosen" were set here, with the reason beside them. Other values name their source.

### What is listed

The page joins `owned('player')`, `held('player')` and, for each registered vehicle or home store, `contents(unit)` read down through nested containers. It removes repeats by ID, so each item appears once. `held` already includes everything inside a worn or carried bag. The third source is needed because a stolen or borrowed item in a store is neither owned nor held by the player. In the Node probe such an item left both lists as soon as it was stored. An item in a store that the player neither owns nor put there is not listed.

| Order | Group | Contents |
|---|---|---|
| 1 | In your hands | Units whose player slot is `right` or `left` |
| 2 | Pockets | Slots `pocket1` and `pocket2` |
| 3 | Wearing | Backpack, satchel and other worn units |
| 4 | One group per carried bag, such as Backpack | Units inside that bag |
| 5 | On your bicycle | Slots that begin `cycle/` |
| 6 | One group per vehicle store, such as Trunk | Contents of a store registered as `vehicle` |
| 7 | One group per home store, such as Dresser | Contents of a store registered as `home` |
| 8 | Vehicles and homes | Owned cars and other owned units too large to carry |
| 9 | Elsewhere | Everything else the player owns |

An empty group is hidden, except Pockets and the worn bag, which say "Empty". This is chosen because those two are always useful as places to put things. Inside a group, items sort by displayed name in the current language and then by ID, so the order never jumps. Identical units stay as separate rows, because each has its own owner and history.

A store unit itself, such as a trunk or dresser, is a group heading and not a row. A nested container inside a bag is a row, and its contents follow it, indented by 16 px for each level up to three levels. The indent is the framework's largest spacing step. Three levels is chosen because bag, case and box covers every current container; deeper contents are shown at the third indent.

The player has no wallet today: the inventory makes one for each resident in `walletOwners()`, and the player is not in that list. A wallet appears as one row once `wallet-and-id-cards` gives the player one. Its cards follow it under the same nesting rule.

### Weight, size and load

- Weight is `gross` in grams, which includes contents. Below 1,000 g it reads as whole grams, such as "180 g". From 1,000 g it reads in kilograms to one decimal, such as "1.5 kg". A container with contents adds "with contents".
- Size is the definition's three sides in millimetres, divided by 10 and shown in centimetres with at most one decimal. The phone's 150 × 75 × 10 mm reads "15 × 7.5 × 1 cm".
- The top line reads "Carrying 7.7 of 20 kg". The total is `load('player').gross`, or 0 when that is undefined. It includes the helmet, spare and bag on the `cycle/` slots, because the inventory counts them as carried. The limit is 20,000 g, a fixed number in `graph.ts` that is not exported, so this item keeps one copy and a test compares it with a refused 20,001 g load.
- A 6 px bar under it fills to the same share. For 7,740 g this is 7,740 ÷ 20,000 = 38.7%. The bar height is chosen to be readable without looking like a health meter. It does not change colour.
- Each pocket and store heading shows weight, space and number of items against its limits. Litres are cubic millimetres divided by 1,000,000. For example, a backpack holding 2,383,500 mm³ reads "1.9 of 10 kg, 2.4 of 15.6 L, 3 of 12 items".

Pocket limits are read from `load('player').bins` as used plus free, and an empty pocket that is absent there uses the table. Other limits are read from each unit's `def.bins`. Today they are:

| Store | Weight | Space | Items |
|---|---|---|---|
| One pocket | 500 g | 170 × 100 × 35 = 595,000 mm³ | 2 |
| Backpack | 10,000 g | 400 × 260 × 150 = 15,600,000 mm³ | 12 |
| Satchel | 5,000 g | 300 × 220 × 100 = 6,600,000 mm³ | 8 |

### Who owns it

| Situation | Owner line | Mark on the row |
|---|---|---|
| The player owns it | "Yours" | None |
| The player has a grant or is in `permitted`, or the unit is a Davis book (`library`), the cab key on duty (`depot`) or a Renison dish (`Renison`) | "Borrowed from" and the lender's name | "Borrowed" |
| Held by the player with a theft record | "Belongs to" and a name if known, otherwise "Belongs to someone else" | Torn tag and "Stolen" |
| Held by the player, not theirs, with no theft record | "Belongs to someone else" | "Not yours" |
| Nobody owns it | "Nobody's" | None |
| Held by police or another authority (`sealedBy`) | The owner line above, then "Held by the police" | "Held" |

The three institutions are listed by name because their providers set an owner but no grant, so the inventory alone would read as "Not yours". `sealedBy` holds a case ID, such as `review` or a station key, not the name of an authority. Every case made today is a police case. A later authority must supply its own name through `name`.

The inventory's `view('player', id)` leaves out `owner` when it is somebody else, and returns nothing for some distant items. `get(id)` returns everything, so the page may use it for place, bins, credentials, grants and loss, but must never print its owner, holder or case ID. It may name the owner only if the player's own `take` event lists a victim and the resident model says the player knows that person. The page never prints a resident ID.

A stolen mark comes from `view().stolen`. The inventory clears it when the item is recovered into its owner's hands, or when the legal owner gives or sells it. An illicit sale does not clear it, and neither does moving the item, waiting or reloading. `view().stolen` is also true for the player's own item once someone takes it, so the page uses it only under the next heading's rules for items the player owns.

### What the player does not know

The list must not act as a burglar alarm or a tracker.

1. An item the player owns but does not hold shows the place where the player last knew it to be. That is the `before` place in the first later event from `history(id)` whose `actor` is not `player`. Most provider updates today are recorded with actor `player`, so they show at once. History scans every event, so the page reads it once for each such item when it opens, and again only after a notice that names the item.
2. If someone else has moved it since, the row does not change until the player finds out. Finding out means one of three things: the player opens this page within 1.5 m of the place where the item should be, the player has reported it lost (`loss` is set), or another item calls `discover(id)`. The first needs a position. A placed unit has `xyz`, and a registered store has `access()`. A unit marked `offsite` has only an anchor name, so for it only the other two count.
3. After that, an item with a theft record reads "Stolen from you" and one without reads "Not where you left it". Both keep the last known place.
4. The page never shows the present holder, the thief, or the new place of such an item.

### Choosing an item

The first row is selected when the page opens. Selecting a row fills the detail card in the same task as the input.

| Input | Result |
|---|---|
| Up, Down | Previous or next item. It stops at the ends |
| Home, End | First or last item |
| A letter | Next item whose name starts with it. Letters typed within 500 ms of each other form one search |
| Enter, or a click or tap on a row | Selects it and moves focus to its first enabled action |
| Tab, Shift+Tab | Between the list, the actions and the menu's other controls |
| Gamepad up, down | Previous or next item |
| Gamepad accept | The same as Enter |
| Escape, M or gamepad back | Closes an open choice first, then resumes the walk as the pause menu specifies |

The 500 ms window is chosen as a common pause between typed letters. Q and E are never used as search letters, because the pause menu uses them to change tabs. A held arrow repeats at the browser's normal rate. All other keys and buttons act once until released.

### Actions

The detail card always shows the same five actions in this order: Use, Store, Give, Sell, Drop. Drop is last so that it is not beside Use. An unavailable action stays visible, greyed, with its reason below it in words. A key that opens nothing still has the other actions.

There is no "Drop all", and no action destroys an item.

**Store** happens inside the menu, because the item only moves between places the player can already reach.

1. Press Store. A list of destinations opens in the detail card: pockets, worn or carried bags, then vehicle and home stores within reach. Each shows its free weight, space and item count. The current place is left out.
2. The page calls `preview` for each destination when the list opens. A refused destination is greyed with its reason. It never previews inside an inventory notice, because `preview` and `commit` return `busy` until every listener has finished.
3. Release or press Enter on a destination. The page previews again, then commits one `stow` change with producer `belongings-screen`, the next serial, and the exact `expected` revisions from that preview.
4. On `committed`, the item stays selected in its new group and all numbers update in the same task. On any refusal, nothing moves and the reason appears.
5. Escape closes the destination list. Pressing on a destination and releasing elsewhere does nothing.

The inventory does not check physical distance. In the Node probe it accepted a move into a trunk the player was nowhere near. This page must therefore enforce reach itself, before both previews. A vehicle or home store is within reach when its provider says it is open, on the same floor, with a clear path, and its access point is at most 1.5 m from the player's body centre, measured on the ground. The value 1.5 m is chosen as one step plus an arm's length.

Some items may go only to certain places, because their owner would undo the move or the inventory would trap them:

| Item | Where Store may put it | Why |
|---|---|---|
| Not owned by the player: stolen, borrowed or found | Pockets and carried bags. Elsewhere: "Keep this with you." | Once it is in a trunk or home store nobody holds it, and the inventory then accepts a move only from the item's provider. In the Node probe, a stolen radio went into the trunk and could not be taken out: `authority` |
| From provider `campus`, `kitchen`, `picnic`, `fleet`, `renison`, `laundry`, `oak` or `lester` | The worn backpack, or back to the slot its provider uses. Elsewhere: "Keep this with you." | These providers compare the item's place with their own record and move it back on their next update. Only the backpack is left alone |
| The current food order | Nowhere: "Finish this or put it down first." | `city.state.data.property.food` stays set, so the one food slot would be blocked |
| The phone in use (`property.phone`, or `original`) | Pockets and the worn backpack. Elsewhere: "Keep this with you." | Phone features do not check where the phone is |
| A carried satchel | Nowhere: "Put this down first." | `encounters.carrying` and the body would still carry it |

The provider is the first part of the item ID, `[source, key, number]`. A provider may lift its row later by moving the item itself through its own service.

Store is also refused when the unit, with its contents, weighs over 5,000 g or needs two hands. The first number is the inventory's one-hand lift limit. The reason is "This needs both hands. Carry it yourself." The same limits apply when taking such an item out of a store.

A worn bag cannot be stored from this page. City purchases and phone storage in `src/things/inventory-and-ownership/city.ts` need the backpack on the player's back, and `equipment-on-body` owns taking it off.

**Use, Give and Drop** need hands or another person, and the world is frozen, so they become one request.

1. Press the action. The page asks its owner through `offer`. If it needs a choice, such as who to give it to, the choices open in the card.
2. On the final press, the page records one request with the item ID, its revision, the action and the choice. It then calls the pause menu's `resume()`.
3. On the first live update after resuming, the page rechecks the revision and calls the owner's `begin` once. The request is then gone, whether accepted or refused. It never retries.
4. A refusal shows its reason through the existing `city.notify(reference)` in `src/connections.ts`, which keeps a line up for 4 s of play time. A fallback that already shows its own line, such as the satchel's, adds no second one.

If the player reopens the menu, starts travel or loses control before that first update, the request is dropped without a message. If the update has already happened, cancelling belongs to the action's owner.

The live update is this item's own `update`, which the feature host calls only while the walk runs. An exception there would release this item and everything that depends on it, so every call to an owner is caught.

- **Use** goes to the owner registered for `use`. `held-item-use`, not built, plans `HeldUse.choose('player', id, revision)`. The item goes into the hand. Left click then uses it, as with any held item. The button never eats, throws or fires anything. For an item already in the hand, Use simply resumes.
- **Drop** calls the owner of putting things down. The item lands at the player's feet by that owner's rules and stays there.
- **Give** lists people who can accept, supplied by the give owner, nearest first and at most six. Six is chosen because it fits the card without scrolling. The person may still refuse, and the item then stays with the player. A stolen or borrowed item can be handed over only if the give owner supports moving custody without ownership.

**Sell** lists the routes offered by selling owners: a private ad, or a shop, pawn or buyer's counter the player is standing at. Choosing one resumes the walk and opens that owner's own screen with the item filled in. Nothing is sold by this page, and it states no price. For a stolen item, only owners that accept stolen goods offer a route.

### Reasons shown

| Inventory or owner result | Text |
|---|---|
| `size` | "It does not fit." |
| `capacity` | "There is no room." |
| `carried` | "You are carrying too much." |
| `occupied`, `slot` | "That place is taken." |
| `sealed` | "This is being held." |
| `fixed` | "This cannot be moved." |
| `authority` | "This is not yours to give." for Give, "This is not yours to sell." for Sell, otherwise "You cannot move this." |
| `stale`, `gap`, `conflict`, `absent`, `missing` | "That changed. Try again." |
| `quarantine` | "This is not available right now." |
| `busy` | None. The page waits one task and previews once more, then uses the last row |
| A place in the Store table above | "Keep this with you.", "Finish this or put it down first." or "Put this down first." |
| Store too far away | "Go to the car to move this." or "Go home to move this." |
| Store closed | "Open it first." |
| No give route in range | "Nobody is close enough." |
| No owner supplies the action | "You cannot do that with this." |
| Anything else | "That did not work." |

A `stale` result refreshes the page and waits for a new press. It never commits a refreshed plan by itself.

### Keys, fobs and passes

A unit with `credentials` has an "Opens" section in its card, with one line for each lock. Lines sort by doors, then cars, then name.

| Condition | Line |
|---|---|
| The player owns or was lent the key, and the lock has a name | The name, such as "Front door, 12 Example Street" or "Your car, plate and colour" |
| The same, but no name is supplied | "A car" if its uses include `drive` or `ignition`, "A door" if they include `open`, otherwise no line |
| The transit pass, lock `ion`, use `ride` | "ION trains", then "No longer works" when it is revoked |
| A found or stolen key that the player has never used | "You do not know what this opens" |
| The credential is `revoked` | The name, then "No longer works" |
| The lock's version has changed and the player has tried the key | The name, then "No longer works" |
| The lock's version has changed and the player has not tried it | No warning |

The inventory does not expose a lock's version, so the page cannot compare versions. It asks `access('player', keyId, lock, use, {minute})`, and a `credential` reason with a key that is not `revoked` means the lock has changed. That call answers only for a key the player is carrying. A key kept elsewhere shows its name and no warning.

A car key lists what it does in words: "opens", "starts" and "drives", from its `uses`. Today's keys are the fleet key (`ignition`, `drive`) and the motorcycle, cab and car-share keys (`drive`). None has `open`, so none says "opens" yet. A phone or laptop has a credential with lock `account` and use `login`. It is not listed, because it is neither a door nor a car.

A line whose lock has a map position gets a "Show on map" button. It calls the map's `select` hook and goes to the Map tab.

## States and edge cases

The page has four states: closed, list, choosing (a destination, person or route list is open) and unavailable. The only thing that survives closing is a request waiting for the first live update.

| Case | Result |
|---|---|
| Nothing carried or owned | "You are not carrying anything." is shown, as in the interim page |
| The item is used up, sold or taken while selected | The next row is selected, or the previous one at the end of the list |
| Another owner changes an item while the page is open | The notice only marks the page as changed. The page redraws in a microtask after it. Selection, scroll and focus stay on the same item ID. `register`, `adopt` and `reconcile` send no notice, so the page also reads everything again on each mount |
| A choice list is open when its item changes | The list closes and the card says "That changed. Try again." |
| Store pressed twice quickly | One commit. The first press closes the destination list, so the second has nothing to press |
| Two stores have the same name | The home's or car's name is added to both |
| A store closes between the list opening and the final press | The second reach check refuses with "Open it first." |
| The item is inside a locked bag | It is not listed until the bag is opened, meaning `def.closure` is neither `locked` nor `sealed`. The bag itself is listed |
| A unit with an unknown kind, place or lock | It reads "Item", "Somewhere else" or "A door". Its raw ID is never shown |
| Backpack held as evidence | Its row says "Held by the police". Its contents are not listed and no action works. Police seize only the phone and food today, so this case needs a fixture |
| Phone in custody or left behind | It appears under Elsewhere at its last known place |
| The inventory is paused, corrupt or missing | "Your belongings are not available." All actions are absent |
| An action or store provider throws | That action or store is treated as absent. The error is logged once per opening and other rows work |
| `begin` throws after resuming | The request is dropped, "That did not work." is shown and this item changes nothing |
| This item's own setup fails | `setup` catches the error, logs it, registers no tab and returns normally, so the interim page stays. An error that left `setup` would stop every feature and the map |
| `action`, `store`, `lock` or `name` is given an unknown kind or type, or a second registration from the same owner for the same thing | It throws and changes nothing. The caller catches it |
| Work finishes after the page or item is left | It is dropped, using the page's `AbortSignal` and a selection number |
| Saving fails after a move | The inventory keeps its own pending state. The page shows the new place, and the Save tab reports the problem |
| Reload | The page is closed and any waiting request is gone. A committed move is restored by the inventory |
| More than 100 rows | The first 100 are shown with "Show more", which adds 100 |

The step of 100 is chosen because it is about 14 screens of seven rows, which is more than ordinary play reaches, and it keeps the page inside its node budget.

## Interfaces

Code goes in `src/things/belongings-screen/`: `thing.ts`, `index.ts`, `rows.ts` (grouping and sorting without any page elements), `page.ts` and `names.ts`. Tools go in `tools/things/belongings-screen/` and tests in `tests/belongings-screen.test.mjs`. None of these exist yet. The thing has world scope and requires `pause-menu`, `inventory-and-ownership`, `resident-model` and `localized-text-system`. The last three are built. `pause-menu` must land first, because a required feature that is missing stops the game at startup.

There are no optional services: `ctx.get` throws for an ID outside `requires`. So every other item connects the other way. It lists `belongings-screen` in its own `requires` and registers with the service below. Whichever of the two items lands second adds that connection.

### Provided service

```ts
type Kind='use'|'give'|'sell'|'drop'
type Offer={state:'ready'|'refused',reason?:string,options?:{id:string,label:Reference}[]}
type Request={id:string,revision:number,kind:Kind,option?:string}
type Store={unit:string,slot:string,type:'vehicle'|'home',label:Reference,
  access():{x:number,y:number,z:number,open:boolean,clear:boolean}|undefined}
type Lock={label:Reference,type:'door'|'car',known:boolean,tried:boolean,at?:{east:number,south:number}}
type Belongings={
  action(owner:string,kind:Kind,source:{offer(id:string):Offer|undefined,begin(r:Request):boolean}):()=>void
  store(owner:string,row:Store):()=>void
  lock(owner:string,read:(lock:string)=>Lock|undefined):()=>void
  name(owner:string,read:(kind:string)=>Reference|undefined):()=>void
  discover(id:string):boolean   // false when the player does not own that item
  map(owner:string,show:(point:{east:number,south:number},label:Reference)=>void):()=>void
}
```

`Reference` is the text type from `localized-text-system`. Each registration returns a remover that is safe to call twice. The first owner that returns a value for an item wins, in order of registration, except that Sell joins the options of all owners. `offer` must be synchronous and must change nothing. `begin` returns false to refuse. In `Lock`, `known` means the player has learned what the lock is, and `tried` means a key has failed there for the player.

The page is mounted with `tab('belongings', mount)`, using the container, `signal`, `leave()` and `resume()` that `pause-menu` promises. The page's `back()` closes an open choice and returns true, or returns false. Its `keys()` handles the list keys above, and its `command()` handles `up`, `down` and `accept` while the list has focus. It never calls `toggle()` or changes `paused`.

### What each dependency supplies

| Need | Used from | If it is missing |
|---|---|---|
| The tab | `pause-menu` `tab`, not built | Required. The interim page stays if this item catches its own setup error |
| Items, limits, moves | Inventory `owned`, `held`, `contents`, `view`, `get`, `load`, `preview`, `serial`, `commit`, `history`, `access`, `subscribe` | Required |
| Use | `held-item-use` `choose`, not built. Hook: `action` with kind `use` | For the current food order, the existing `city.equip()` in `src/connections.ts`, which the phone's unpack choice uses. It checks custody, hands and seat, moves the unit and shows it in the hand. Calling `property.equip(true)` alone would move the unit without the visible food. Other items: "You cannot do that with this." |
| Drop | `place-and-drop`, which has no spec, or `pick-up-and-hold` `release`, not built. Hook: `action` with kind `drop` | For the carried satchel, the existing `city.drop()`, which T uses. Other items: "You cannot do that with this." Food in the hand can still be thrown with T |
| Give | `give-and-take-items`, which has no spec. Hook: `action` with kind `give` | "You cannot do that with this." Existing hand-overs in the world stay as they are |
| Sell | `classifieds-and-marketplace` `post`, `marketplace-service`, `stolen-goods-and-pawn`, none built. Hook: `action` with kind `sell` | "You cannot do that with this." |
| Vehicle stores | `trunk-and-cargo-storage`, which has no spec. Hook: `store` with type `vehicle` | No Trunk group. Owned cars are listed under Vehicles and homes |
| Home stores | `storage-and-shelving-home`, not built, and `player-home`, which has no spec. Hook: `store` with type `home` | No home group. Items kept at home appear under Elsewhere |
| Door names | `property-access-and-keys` and `housing-registry`. Hook: `lock` | "A door" |
| Car names | `vehicle-keys-and-access`. Hook: `lock` | "A car" |
| People's names | Residents `known('player', id)`, which returns `{id, name}` only when the edge from the player to that person has `met` | "someone else" |
| Map | `full-map-screen` `select(point, label, owner)`, not built. Hook: `map` | The "Show on map" button is absent |
| Finding out about a loss | `lost-and-found`, `property-access-and-keys` event `discovered`. Hook: `discover` | Opening the page beside the last known place still counts |

Only the item's own provider may commit `give`, `sell`, `take` or `loan` in the inventory. In the Node probe, a give from producer `belongings-screen` was refused with `authority`. The same give from the item's provider passed that rule and was refused only because the other person's hand was full. That is why this page passes those actions on and never commits them.

Today's cars have no trunk store: the `car` profile in `src/things/inventory-and-ownership/graph.ts` has no bins. Until `trunk-and-cargo-storage` exists, the Trunk group appears only in checks, using a registered fixture.

### Changes to shared code

| File | Change |
|---|---|
| Feature catalogue | No edit. `tools/things/feature-modules/catalog.mjs` finds each `src/things/*/thing.ts` |
| `src/things/localized-text-system/messages.ts` | Add all text under `belongings-screen.*` in English and French |
| `writers.json` in `tools/things/localized-text-system/` | Add the page's text writers |
| `src/main.ts` | Add a `belongingsQA` getter beside `inventoryQA` |
| `src/connections.ts` | No edit. `equip()`, `drop()` and `notify()` are already public methods of the `ctx.city` object |

Nothing is removed. T still drops a satchel, the phone's Wallet page stays, and left click still goes through `inventoryPrimary`. Keep `tests/play.mjs`, `tests/inventory-and-ownership.test.mjs`, the `inventory-and-ownership` tools and the `pause-menu` tests passing. The `pause-menu` Belongings checks test its interim page, so they first call `walk.belongingsQA.detach()`, which calls the remover that `tab()` returned. The host has no switch to disable one feature.

### Saved data

Version 1 saves `{known: {[id]: sequence}}`, where the number is the last inventory event the player has found out about. It holds only units the player owns, and an entry is removed when the unit is no longer theirs. A missing record starts empty. The save store keeps a damaged record untouched and refuses to write over it, so the page then starts empty and new discoveries last only until the next reload. No selection, scroll or request is saved.

### Test surface

On loopback with `?qa`, `walk.belongingsQA` provides:

- `read()`: state, groups with row IDs and text, selection, focus, card text, actions with reasons, rectangles, and the waiting request.
- `trace()`: open, select, preview, commit, request, resume, begin, refusal and close records in order.
- `fixture(name)`: calls the existing `walk.inventoryQA.reset()`, which gives an empty inventory that is never saved, fills it with `F`, `large`, `kinds` or `empty`, and points the page at it. It registers units with `inventoryQA.seed` and makes thefts with `inventoryQA.command`, because a registered row cannot carry a theft. An unknown name throws.
- `reopen()`: builds a new inventory from the fixture's `save()` with `createInventory`, and a new page from this item's own saved record. It stands in for a reload, which would lose the fixture.
- `live()`: points the page back at the real inventory. `detach()` and `attach()` remove and restore the tab.
- `near(place, distance, open)`: sets the access answer of a fixture store or of `fixture-shop`.
- `partner(kind, answer)`: installs a test owner for one action that records `begin` and accepts or refuses.
- `fault(name)`: throws once in `offer`, `begin`, `store`, `lock`, `name`, `mount` or `setup`. The `setup` fault is kept in the module, so it survives `walk.things.stop()` and `await walk.things.restart()`.

Run a case with `node tools/things/belongings-screen/check.mjs --case N --out DIR`. The tool starts its own server on a free port and stops only that process.

## Coverage

| Requested | Where it is delivered |
|---|---|
| Everything the player owns and carries | Listing rules, milestone 1, checks 1 and 2 |
| Pockets and bag | Milestone 1, check 1 |
| Car trunk and home storage | Groups in milestone 1, moves in milestone 2, checks 1, 5 and 6 |
| Size and weight | Milestone 1, check 2 |
| Legal owner, with stolen goods marked | Milestone 1, checks 2 and 3 |
| Store | Milestone 2, checks 5 to 7 |
| Keys list their doors and cars | Milestone 3, check 8 |
| Use, drop, give and sell | Milestone 3, checks 9 to 11 |

The page covers every unit the inventory can return for the player, from every provider: `city-property`, `campus`, `renison`, `satchels`, `lester`, `response`, `oak`, `kitchen`, `picnic`, `fleet`, `laundry`, `crafting-system` and `resident-model`. Milestone 4 adds a name in both languages for every kind and place these providers use. The test collects kinds and place anchors from the provider source and fails if one has no name, so a new kind cannot appear as "Item" unnoticed.

At a new game, the inventory gives the player six units: phone 180 g, backpack 600 g, helmet 1,000 g, spare 1,000 g, bicycle bag 3,000 g, and a 5 g token card kept at Renison. The first five weigh 180 + 600 + 1,000 + 1,000 + 3,000 = 5,780 g, which matches `load` in the Node probe.

This is the player's page only. The 1,595 vehicles and 2,493 residents in `public/assets/population.json` add no rows unless the player holds or owns something of theirs.

## Art direction

The page looks like the other pause menu pages: the dark `#172222f5` panel, cream text, gold for selection, the Inter face and thin rules. The approved reference asset is the existing map overlay named by `pause-menu`.

| Part | Setting | Source or reason |
|---|---|---|
| Panel at 960×540 | (40, 67), 880×461 px | `pause-menu` |
| Padding and gap | 12 px padding, 16 px between list and card | Framework spacing steps |
| List and card widths | 500 px and 340 px | Chosen. 12 + 500 + 16 + 340 + 12 = 880 |
| Row height | 52 px | Chosen. One 22 px line, one 19 px line and 11 px of space |
| Action button height | 44 px | Framework target size |
| Icon | 20 px, one flat colour | Chosen to sit within the 22 px name line |

- Rows are words first: name on the first line, weight and state on the second. A row has no picture of the item. The project has no approved picture for most kinds, and a wrong one would mislead.
- The only symbol is the torn tag for stolen goods: a rectangular price tag with one ragged edge and a string hole, in cream. It always sits beside the word "Stolen". Do not use a red hand, a mask or a symbol from another game.
- The selected row has a gold bar on its left edge and bold text, so selection does not depend on colour.
- Greyed actions use `#b9c7c2` text and no fill. Their reasons use `#d3dddc`. Both must pass 4.5:1 on the panel.
- At compact sizes, as `pause-menu` defines them, there is one column. Selecting a row replaces the list with the card, and a Back button returns to the same row.

| Budget | Limit | Working |
|---|---|---|
| Triangles and draw calls | 0 added | HTML and CSS only |
| Textures | 0 MB | The tag is one inline SVG path under 1 KB |
| Page nodes | 1,000 for the first 100 rows | 100 rows × 8 nodes + 200 for headings and the card |
| Work while closed | One comparison a frame | Only the check for a waiting request |

Only one copy of the page exists, so this is also the worst case.

## Milestones

```json
[
  {
    "title": "Grouped list, item card and stolen marks",
    "goal": "The Belongings tab lists everything carried and owned by place, with load, size, weight, legal owner and stolen marks, by keyboard, mouse, touch and menu commands, without revealing what the player cannot know."
  },
  {
    "title": "Storing in pockets, bags, trunks and home stores",
    "goal": "Store moves an item between places within reach in one exact commit, updates every number at once, and refuses distance, size, weight, closed and stale cases with a plain reason."
  },
  {
    "title": "Keys, and use, drop, give and sell",
    "goal": "Keys name their doors and cars, and the four remaining actions pass one request to their owner after the walk resumes, with working fallbacks for food and the satchel."
  },
  {
    "title": "Every kind, language, size and failure, with measured cost",
    "goal": "All provider kinds have English and French names, large lists, small screens, faults and reloads behave, and the performance budget passes, which completes the coverage list."
  }
]
```

## Acceptance checks

**Common start S** is the one in `design/specs/pause-menu.md`: a fresh Chrome context, `?qa`, 960×540, device ratio 1, empty storage, `Math.random` seeded with 12345, 19 December 2026 17:00 UTC (12:00 in Waterloo, minute 29,961,660), Clear weather, and the player at the Arts Quad from `walk.go(57.8, 58.1, 1.438, 0.084)`. **Wide view W** has its eye at (61.632, 7.267, 58.612), looks at the player 1.2 m above the floor, and has a 76° vertical field. Both cameras are fixed and do not follow the aim.

None of these checks can run today. They need `pause-menu`, and `walk.belongingsQA` from milestone 1. Milestone 2 adds `near`, and milestone 3 adds `partner`. `walk.inventoryQA` exists now.

**Fixture F** starts in an empty isolated inventory, so it first registers copies of the six new-game units: phone in `pocket2`, backpack, helmet, spare, bicycle bag and the token card kept at Renison. It then adds the units below, all under source `fixture` with revision 1. All belong to the player except the radio. The two thefts are later `take` commits with a case and location: the radio by `player`, then the umbrella by `person5`. The trunk and dresser are themselves `fixed` units owned by the player, 1,000 g each, and are registered through `store`.

| Unit | Weight | Size in mm | Place |
|---|---|---|---|
| Mug | 400 g | 120 × 90 × 100 | Backpack |
| Radio, owned by `person5`, taken by the player | 1,500 g | 240 × 180 × 30 | Backpack |
| Old key, lock `fixture-old`, revoked | 20 g | 60 × 25 × 5 | Backpack |
| Home key, lock `fixture-home`, use `open` | 20 g | 60 × 25 × 5 | `pocket1` |
| Car key, lock `fixture-car`, uses `open`, `ignition`, `drive` | 20 g | 60 × 25 × 5 | `pocket1` |
| Toolbox | 4,000 g | 400 × 200 × 200 | Trunk store, 1,000 × 800 × 500, 200,000 g, 40 items |
| Lamp | 1,200 g | 300 × 200 × 200 | Dresser store, 900 × 450 × 800, 40,000 g, 60 items |
| Umbrella, taken by `person5` from `fixture-shop` | 350 g | 300 × 60 × 60 | In that person's hand |

`person5` is only an owner name in the inventory. It is not a resident, so `known` returns nothing for it. `fixture-shop` is an `offsite` anchor that `near` gives a test position. The fixture supplies names for its own kinds through `name`.

The expected loads and refusals in checks 1, 5 and 6 come from running this fixture through the inventory source in Node. The page itself has not been run.

Inputs fall on a 40 ms grid from 0 ms, and each is released after 40 ms unless stated. Await the named `walk.belongingsQA.trace()` record, then two animation frames, before each capture. Rectangles may differ by 1 px.

1. **Milestone 1, groups and load, normal and wide view.** Install F and open Belongings from S, then from W. Expect the groups Pockets (3 rows), Wearing (1), Backpack (3), On your bicycle (3), Trunk (1), Dresser (1) and Elsewhere (2), which is 3 + 1 + 3 + 3 + 1 + 1 + 2 = 14 rows, with no repeated ID. The top line is "Carrying 7.7 of 20 kg", from 5,780 + 400 + 1,500 + 3 × 20 = 7,740 g, and the bar is 38.7% full. The Backpack heading reads "1.9 of 10 kg, 2.4 of 15.6 L, 3 of 12 items", from 1,920 g and 1,080,000 + 1,296,000 + 7,500 = 2,383,500 mm³. The panel is (40, 67, 880, 461). Capture both views.
2. **Milestone 1, item card.** Select the phone, radio and helmet in turn. Expect "180 g, 15 × 7.5 × 1 cm, Yours", then "1.5 kg, 24 × 18 × 3 cm, Belongs to someone else" with the torn tag and "Stolen", then "1 kg" and "Yours". No text on the page contains `person5`, a bracketed ID or a lock ID. In a greyscale capture a reviewer can still tell the stolen row from the others.
3. **Milestone 1, what the player cannot know.** At first, the umbrella is under Elsewhere at the shop with no mark. Call `discover` with its ID. The same row now reads "Stolen from you" and keeps the shop as its place. Neither state names the present holder. Call `reopen()` and expect the second state to remain. Install F again and repeat by opening the page after `near('fixture-shop', 1.5, true)` instead of calling `discover`; at 1.51 m the row stays unmarked.
4. **Milestone 1, input and empty edge case.** Press Down three times, 80 ms apart, then End, Home, and R. Expect rows 4, 14 and 1, then the first row whose name starts with R. Repeat by mouse, by touch at 320×480, and with `command('down')`. Press E: the Stats tab opens. Record `inventoryQA.audit().sequence` after installing F and again here: it is unchanged. Then install `empty`: the page shows "You are not carrying anything."
5. **Milestone 2, moving on the body, normal and wide view.** From S and from W, install F, select the phone, press Store and choose Backpack. The trace shows one `preview` and one `commit` after the final press. In the same task Pockets loses the phone and the Backpack holds 1,920 + 180 = 2,100 g, 2,383,500 + 112,500 = 2,496,000 mm³ and 4 items. The total stays 7,740 g. Then open Store for the mug: `pocket1` is greyed with "It does not fit." For the old key, `pocket1` is greyed with "There is no room.", because it already holds two items.
6. **Milestone 2, trunk and home reach.** Continue from check 5. With `near('trunk', 1.51, true)` the trunk is greyed with "Go to the car to move this." At 1.50 m and closed it says "Open it first." At 1.50 m and open, store the mug there. The trunk holds 4,000 + 400 = 4,400 g and 16,000,000 + 1,080,000 = 17,080,000 mm³, and the player carries 7,740 − 400 = 7,340 g. The toolbox is refused by the backpack with "It does not fit.", because its 200 mm sides exceed the 150 mm depth. Open Store for the radio: the trunk is greyed with "Keep this with you.", because the inventory would accept the move and then refuse to give the radio back. Repeat the distance cases for the dresser with the lamp and "Go home to move this."
7. **Milestone 2, stale and refused edge case.** Install F. Open Store for the phone, change its revision with an `update` from producer `fixture` through `inventoryQA.command`, then press Backpack before the page's microtask runs, in one page call. Expect "That changed. Try again.", no `commit` record and unchanged places. Press on a destination and release outside it: nothing happens. Add a 5,001 g parcel, 300 × 200 × 100 mm, to the player's right hand: the load is 12,741 g, and Store says "This needs both hands. Carry it yourself." Then call `live()`, store the real phone in the backpack, wait until `inventoryQA.trace().status` is `durable`, reload the page and expect the phone in the backpack.
8. **Milestone 3, keys, normal and wide view.** Register locks named "Test house, front door" and "Test car". At S and W, the home key opens the first and the car key opens the second with "opens, starts and drives". The old key shows its name and "No longer works". Remove the lock owner: they read "A door" and "A car". Give the player a stolen key with `known: false` and expect "You do not know what this opens". A pass with lock `ion` reads "ION trains", and the phone has no "Opens" section. Until `full-map-screen` lands, register a recorder through `map`: "Show on map" appears only for a lock with a position, and pressing it sends that point once and goes to Map.
9. **Milestone 3, one request after resuming, normal and wide view.** Install test owners with `partner`. From S and W, press Use on the mug at 0 ms. The trace order is `request`, `resume`, `begin`, with `begin` on the first live update and never while paused. Exactly one `begin` arrives with the revision that was shown. Repeat for Drop, for Give with the second of two people, and for Sell with one route. Player position, yaw and clock instant at `resume` equal those at opening.
10. **Milestone 3, interruption edge case.** Press Use, then reopen the menu before the first live update: no `begin` and no message. Change the item's revision in the same gap: "That changed. Try again." is shown for 4 s of play time and nothing moves. Let the owner refuse, then throw: one attempt each, and a plain sentence each time.
11. **Milestone 3, real fallbacks.** Call `live()` and use no test owners. Call `walk.city.state.purchase('coffee')`. Without its `collect` argument the 350 g coffee goes into the backpack; a counter purchase goes straight to the right hand. Its Store button is greyed with "Finish this or put it down first." Press Use. After resuming, `inventoryQA.service.selection('player')` is that coffee, `walk.life.product` is `coffee` and its portions are unchanged. In a fresh run, follow the punch and pickup steps in `tests/play.mjs` until `walk.crowd.encounters.carrying` is 100064, then press Drop on the satchel. `carrying` becomes undefined and the bag lands where T puts it from the same pose in a second run. Give and Sell are greyed with "You cannot do that with this." The backpack has no enabled Store action.
12. **Milestone 4, names, sizes and languages, normal and wide view.** Install `kinds`, with one unit of every kind and place found in the provider source. Capture at 960×540, 1280×800, 480×320 and 320×480, in English and French, with text at 100% and 200%, which is 4 × 2 × 2 = 16 captures, plus one from W. No row reads "Item" or "Somewhere else", no word is cut, nothing scrolls sideways, every target is at least 44 px high and text contrast is at least 4.5:1.
13. **Milestone 4, failures and large lists.** Throw once at each `fault` name. Only the affected action, store or name is lost, and with `mount` the pause menu shows its own failure line. With `setup`, stop and restart the features: the walk and map still start and the interim page is shown. Commit a fixture `seize` of the backpack with case `review`: its row says "Held by the police", and its contents and actions disappear. Install `large`, which is F plus a second home store that takes 300 items and holds 250 cards of 5 g each (the dresser takes only 60): 100 rows, then 200 after "Show more", then all 250 and the rest. Selection and scroll stay on the same item when another owner changes row 40.
14. **Milestone 4, cost, normal and wide view.** On Ralph, at S and at W with `large`, open the tab, select 20 rows, store the phone (into the backpack on odd passes, back to `pocket2` on even ones) and resume, 50 times. From input to the end of its task, the median is at most 16 ms and the 95th percentile at most 50 ms. These limits are chosen in `settings-menu` and nothing has been timed. The builder first times `preview`, `commit` and `history` alone with `large` and with 10,000 past events, a chosen long save, and records the results. The page has at most 1,000 nodes before "Show more". It adds 0 draw calls, 0 triangles and 0 textures, and causes no world render while paused. After pass 50 there are no more listeners than after pass 1.

## Out of scope

- The physical motions and rules of using, dropping, giving, selling and picking up. Their own items decide how an action plays and whether it succeeds.
- Trunk, dresser and locker capacity, opening and loading animation. `trunk-and-cargo-storage`, `storage-and-shelving-home` and `player-home` own them.
- Quick switching between held items during play, owned by `held-item-wheel`.
- Money, card balances and identity papers, owned by `wallet-and-id-cards` and the phone's Wallet page.
- Clothing choice and putting bags on or off, owned by `wardrobe-and-appearance-screen` and `equipment-on-body`.
- Prices, estimates of value, sorting options, favourites and item pictures. The wishlist entry does not ask for them.
- Looking through another person's belongings.
