# Bar counters, taps, back bars and stools

## Summary

Every pub, club and hall bar in the two cities is built from one kit of fitted parts. It has a wooden or stone top with a rounded timber arm rail, a brass foot rail, beer towers that pour, a lit bottle display, hanging and stacked glasses, an ice well, tall stools and a narrow drink rail for walls. Bartenders and the player use the same objects. The kit first replaces the drawn bars at Molly Bloom's and the KW Granite Club, then supplies later interiors across Waterloo and Kitchener.

## References

Pages were consulted on 23 December 2026. "Undated" means that the page shows no publication date.

- [Draught Beer Quality Manual, fourth edition](https://cdn.brewersassociation.org/wp-content/uploads/2019/03/13094643/Draught-Beer-Quality-Manual-2019.pdf), Brewers Association, 2019. I extracted the text. PDF page 39 gives two US fluid ounces per second. PDF page 68 gives the pour: glass at 45 degrees, faucet fully open, glass upright from about halfway, a one-inch collar of foam, then a quick close. PDF page 36 shows a drip tray. Take all of these.
- [Commercial bar dimensions](https://www.agcaddesigns.com/blog/standard-commercial-bar-area-dimensions), 11 October 2016. It gives a 42 in top, 20 to 30 in of depth, an overhang of at most 12 in, a back bar at least 24 in deep and 84 in high, and stools of 28 to 30 in. Take the section.
- [4 in pedestal T tower](https://www.kegworks.com/4-inch-pedestal-t-towers-stainless-steel-4-to-8-faucets/), undated product page. It gives 17 in of height, a 4 in column, faucets 3 in apart, tips 13 in above the base, a box 7 in deep and 5 in high, and box lengths of 13, 16, 19 and 25 in for 4, 5, 6 and 8 faucets. Take all of these.
- [Foot rail bracket for 2 in tube](https://www.kegworks.com/combination-foot-rail-bracket-polished-brass-2-od/), undated product page. The tube centre is 6.0 in above the floor and 6.188 in from the wall, with brackets at both ends and every 4 ft. The [foot rail guide](https://brasstouchdesigns.com/blogs/brasstouch-barware-blog/planning-installing-bar-foot-rails-the-complete-diy-design-guide), 27 August 2026, agrees with 6 to 8 in and about 6 in. Take the position and spacing.
- [Chicago bar rail moulding](https://www.amazon.com/Architectural-1-3-8in-5-5in-5in/dp/B0CL13WVH8), undated listing, search extract only. It is 5 in wide and 1 3/8 in high. Take the arm rail's size.
- [Prestige ice bin and bottle storage units](https://advancetabco.com/specs/Prestige_ComboiceBins.pdf), Advance Tabco, undated data sheet, revision REF-W. I extracted the text. The PRC-19-36L is 36 in long with a bin 10.178 in deep, 70 lb and 32 lb of ice, 90 lb of mass and two three-bottle racks. A [dealer page](https://www.chefsdeal.com/p/underbar-ice-bins-and-cocktail-bins/advance-tabco-prc-19-36l), search extract only, gives 36 × 20 × 36 in overall. Take the ice station.
- [Eight-channel hanging glass rack](https://www.kegworks.com/8-channel-overhead-glass-rack-chrome/), undated product page. It is 35 3/4 in wide, 19 3/4 in deep and 4 in high, with 3 in channel openings. Take the rack.
- [Three-step lit bottle shelf](https://www.ebay.com/itm/171773753642), undated listing, search extract only. A 48 in unit is 13.5 in deep and 12.25 in high. Another listing in the same results holds 36 bottles. Take the size and count.
- [750 mL bottle guide](https://www.kandacork.com/spirits-bottle-dimensions-guide-sizes-height-diameter-closure-specs/), undated, search extract only. Bottles are 11.5 to 12 in tall and 2.75 to 3 in across. Filled mass is about 1.2 to 1.25 kg. Take the envelope.
- [AGCO service hours](https://www.agco.ca/en/alcohol/hours-liquor-sale-service-and-delivery), undated page. Licensed premises serve from 09:00 to 02:00, or to 03:00 on New Year's Eve. Orders must be served before the end, and glasses and bottles are cleared 45 minutes later. Take the last pour and the clearing deadline.
- [AOK Craft Beer + Arcade](https://aokdtk.ca/), undated, lists 12 rotating taps at 165 King Street West, Kitchener. [Beertown Waterloo](https://explorewaterloo.ca/listing/beertown-public-house-waterloo/), undated, search extract only, has 30 draught lines. [Waterloo Brewing Taphouse](https://abarchitect.ca/project/waterloo-brewing-taphouse/), completed 2019 to 2020, has 12 taps, reclaimed brick, warm wood and a backlit bottle wall. Take local tap counts and the lit bottle wall.
- [Ethel's Lounge](https://explorewaterloo.ca/listing/ethels-lounge/), undated, describes a casual, no-frills neighbourhood bar in Waterloo. Take the plain style. No interior dimension here is surveyed.
- [Molly Bloom's room](../../src/shops-east.ts) and the [Granite Club room](../../src/park-curling.ts), project source on 23 December 2026. They give the existing positions used below. I loaded both in Node through [tests/world.mjs](../../tests/world.mjs) and visited them in the running game at revision d59661e5.

## Player experience

I walk into Molly Bloom's and see the brass and the row of bottles glowing behind the bar. The taps face the person pouring, so from my side I see the back of the tower and the painted sides of the handles.

I step right up to the rail in the gap between two stools and press E. Both forearms settle on the timber and one shoe comes up on the brass. From a step farther back the same key still buys the ginger ale, as it does today. The bartender tilts a glass under a tap, pulls the handle, straightens it as it fills and puts it down in front of me with a collar of foam. I can take a free stool instead, with my feet on its ring and my knees under the top.

Behind the bar the same objects work for me. I press E on a clean glass to take it, then on a tap to pour. If I press E again while the beer runs I have half a pint. If I walk away the handle closes first. I press E on the ice to scoop some into a glass, and on a bottle to lift it from the shelf. When the keg runs out the tap coughs and I have a short glass that everyone can see is short.

**A good version:** beer always leaves a visible spout and lands in a real glass, and the shelf has gaps where bottles were taken. **A bad version:** taps that face the wrong way, a floating tower, a glass that fills by itself, or forearms sunk into the wood.

## Behaviour and numbers

Lengths are millimetres and masses are grams unless noted. Values not taken from a reference are chosen.

### Local frame and section

The origin is on the finished floor at the centre of a module's length, on the public face of the upright wall that carries the top. This wall is called the die. X points right, Y up and Z toward the patrons, as in the [furniture contract](furniture-asset-contract.md).

| Part | Z from | Z to | Size and reason |
|---|---:|---:|---|
| Top | −406 | +254 | 660 deep, 44 thick, surface at 1,067. The 42 in height and 26 in depth fit the bar reference. The 254 public overhang is below its 12 in limit and leaves room for knees. |
| Arm rail | +127 | +254 | 127 × 35 moulding from the reference. Its crest is at Z = 190 and Y = 1,087, chosen 20 above the top so spilled beer stays on the bar. |
| Die | −114 | 0 | 114 thick, chosen for a framed and panelled wall. |
| Foot rail | +157 centre | | 50.8 diameter tube, centre 152 above the floor. Brackets every 1,219. |
| Underbar | −622 | −114 | 508 deep, the 20 in ice station. |
| Aisle | −1,536 | −622 | 914 clear, chosen to exceed the 900 staff strip in [checkout counters](checkout-counters-and-tills.md). |
| Back bar | −2,146 | −1,536 | 610 deep, 914 high base. |

The full section is 254 + 114 + 508 + 914 + 610 = 2,400. This fits the 2.40 m specialist station in [shop layouts](shop-layout-generator.md). The underside of the top is at 1,067 − 44 = 1,023.

### Modules and fitting

A module is 1,219 long, the 48 in shelf and bracket spacing. A half module is 610. For a run of length L in whole millimetres:

1. Use n = floor(L / 1,219) full modules. Let r = L − 1,219n.
2. If r is at least 610, add one half module and subtract 610 from r.
3. Split r into two plain end panels. Give the left floor(r / 2) and the right the rest.

Refuse a run below 610 with `too-short`. End panels are never longer than 305. Worked results are 9,269 = 7 full + 1 half + panels 63 and 63, 6,741 = 5 full + 1 half + 18 and 18, 1,219 = 1 full, 1,218 = 1 half + 304 and 304, and 610 = 1 half. A length of 609 is refused. The top, arm rail and foot rail are continuous over the run, with no visible joint at a module boundary. A 90 degree corner uses a separate 876 × 876 corner piece, the depth from +254 to −622, so an L-shaped bar keeps its overhang.

Leave a staff opening of at least 900 at one end or as a hinged flap. A flap is one half module, swings up through 90 degrees about X in 400 ms, and uses the door rule in [furniture interactions](furniture-interactions.md). Refuse a layout with no staff route using `no-staff-route`.

### Parts

| Key | Size | Mass | Contents or limit |
|---|---|---:|---|
| `counter-full` | 1,219 × 1,087 × 660 | 95,000 | 200 kg on the top, chosen for two standing adults |
| `counter-half` | 610 × 1,087 × 660 | 48,000 | 100 kg |
| `tower-4`, `-5`, `-6`, `-8` | box 330, 406, 483, 635 long; 432 high | 11,000 to 19,000 | One line per faucet |
| `drip-tray` | box length + 50, 166 deep, 18 high | 2,500 | Drained |
| `ice-station` | 914 × 914 × 508 | 40,823 (90 lb) | 31,751 g and 14,515 g of ice, or six bottles in place of the small bin |
| `back-bar` | 1,219 × 914 × 610 | 80,000 | Two bays |
| `bottle-steps` | 1,219 × 311 × 343 | 9,000 | Three steps of 12 bottles |
| `bottle-shelf` | 1,219 × 25 × 305 | 8,000 | 12 bottles, 24 kg |
| `glass-hanger` | 908 × 102 × 502 | 8,000 | 8 channels of 5 stemmed glasses |
| `pint-rack` | 500 × 180 × 500 | 2,000 | 25 pint glasses, 5 × 5 |
| `drink-rail` | 1,219 × 38 × 203 | 9,000 | 25 kg, top at 1,067 |
| `bar-stool` | 440 × 1,020 × 460 | 7,500 | One person |

Masses without a data sheet are chosen from the solid volume of oak, steel and board.

`bottle-steps` stand on the 914 back bar base, so the top step's bottles end at or below 914 + 311 + 298 = 1,523. Where a unit also has two `bottle-shelf` rows, their undersides are at 1,560 and 1,900. Their bottles end at 1,560 + 25 + 298 = 1,883 and 1,900 + 25 + 298 = 2,223. These heights are chosen to clear the row below and leave the hand 77 under the 2,300 limit.

`bar-stool` is the Tall stool defined in [restaurant seating](restaurant-seating.md), with its seat at 757 and its foot ring at 317. This item owns the physical stool at a kit bar or drink rail, and restaurant seating reads the same placement ID. If that model has not shipped, this item builds it to those measurements. The thigh gap under the top is 1,023 − 757 = 266, inside the 254 to 304 gap used by [tables and chairs](tables-and-chairs-home.md).

Put stool centres at Z = 254 + 300 = 554, because the `stool-bar` pose needs the top 0.30 m ahead. Use a pitch of 610, which is one half module and exceeds the 600 minimum of the seating family. Leave one stool out in front of every till and service point. That gap gives one standing place whose centre is 610 from the next stool centre. A standing place needs at least 530: half the 440 stool, the 300 body radius that `Physics.move` uses and the 10 thickness of a box barrier. At 529 refuse it.

### Taps

Place each tower column at Z = −140 on the top. The box rear is at −140 − 178 / 2 = −229. The spout is another 95 behind it at Z = −324, a chosen faucet projection that puts it over the tray. The tray covers Z = −406 to −240. Faucets always face −Z, toward the bartender. Handles are 200 high, chosen to be read across the room, and start 70 above the spout. The spout is at 1,067 + 330 = 1,397 and the top of a handle at 1,397 + 70 + 200 = 1,667.

Choose towers for a tap count N from sizes 4, 5, 6 and 8. Use the fewest towers, then the fewest unused shanks, then the smallest difference in size. This gives 1 → 4 with 3 caps, 5 → 5, 7 → 8 with 1 cap, 10 → 5 + 5, 12 → 6 + 6 and 30 → 8 + 8 + 8 + 6. A capped shank has no handle and no offer.

Flow is 2 US fl oz per second = 59.147 mL/s. Pour time for V millilitres is ceil(1,000 V / 59.147) ms. A 568 mL pint takes 9,604 ms. The served volume always comes from the recipe owned by [food and drink items](food-and-drink-items.md). Today its only draught recipes are `pint-1` to `pint-4`, all 568 mL. Its pint has an inner radius of 39, so 568 mL stands 568,000 / (π × 39²) = 118.9 high. With a 25.4 collar the head reaches 144.3 in a 165 glass.

Each line holds 58,674 mL when full, a 15.5 US gallon keg in the manual. This is 103 pints with 170 mL left. The keg itself sits in a back room owned by back-of-house-rooms. Until that exists, the line is a stock record with no visible keg.

### One pour from press to recovery

A pour needs an empty compatible glass in the actor's hand, a line with stock and a free tower. The faucets are 76 apart and a pint is 90 wide, so only one actor can pour at a tower at a time. The offer has priority 160, 1.77 m reach and the aim rules in furniture interactions. A is the end of its approach, and is 300 ms when already at the working place. The working place is at Z = −932, 310 behind the underbar, because walking stops a body 300 + 10 = 310 away.

| Time from the press | Actor and glass | Tap |
|---|---|---|
| 0 | E goes down. Reserve the actor, glass, tower and line. | `begin` |
| A | Feet planted, glass 20 below the spout and tilted 45 degrees. | Closed |
| A + 150 ms | Other hand reaches the handle. | `contact` |
| A + 300 ms | Handle reaches 40 degrees, a chosen full-open angle. | Flow starts, `commit` |
| Half the volume | Glass turns upright over 600 ms, a chosen slow wrist turn. | Full flow |
| A + 300 + P | Beer at the mark, foam collar complete. | Handle starts back, flow ends |
| A + 450 + P | Handle closed. | `finish` for the line |
| A + 750 + P | Hand has withdrawn. | Reservation ends |

P is the pour time. With A = 300 a pint starts at 600, stops at 10,204, closes at 10,354 and releases the actor at 10,654. Flow is full from the open stop to the start of closing and zero otherwise, chosen so volume depends on one interval. The volume at time s in that interval is floor(59.147 × (s − A − 300) / 1,000) mL.

- **Hold and release:** a tap or a hold of E does the same thing. Releasing E has no effect.
- **Second press:** during flow it asks for an early stop. The handle starts back on that tick. At 5,000 ms with A = 300 the glass holds floor(59.147 × 4.4) = 260 mL. The stop offer keeps the pour's provider, ID and verb and changes only its label, because arbitration lets a second E through only for the same offer after `commit`.
- **Buffer:** no input is stored. Arbitration refuses a second E before `commit`, and a press during closing or withdrawal is ignored.
- **Cancel:** movement, a jump or a drop request before `commit` ends the attempt with no beer poured and returns the hand in 100 ms. After `commit` it closes the handle over 150 ms, then gives movement back. The beer already poured stays in the glass. The player is never locked in place for the full pour.
- **Miss:** if the hand is not within 5 mm of the handle at contact, publish `miss`, return in 100 ms and change nothing.
- **Hit or fall:** flow continues while the handle is open. A struck actor's hand pulls it closed over the same 150 ms. A dropped glass follows physics with the volume it holds at that tick.
- **No glass:** the handle still opens with free hands. Beer falls into the tray at the same rate until a second press, movement or 3,000 ms, chosen so nobody empties a keg by accident.

If the line has less than the serving, flow ends when the stock reaches zero. The last 300 ms sputter with foam, a chosen warning. The 104th pint from a full keg holds 170 mL and flows for 2,875 ms. Publish `line-empty`. The glass stays a short pour and cannot fulfil a pint order.

### Glasses, ice and bottles

Take a glass with one E at the visible front of a rack. Use the reach and withdrawal of furniture interactions. The rack loses that exact glass at contact. A `pint-rack` holds 25 and a hanger holds 40. Hanger channels are 908 / 8 = 113.5 apart and take glasses up to 90 across.

Scoop ice with one E at an open well while holding a glass, a shaker or nothing. With free hands the actor uses the scoop on its hook. Contact is at A + 150 ms. Lift and drop take 480 ms, the measured lift in the cooking clip used by furniture interactions. One scoop moves 150 g, chosen for a full rocks glass. A 31,751 g bin gives floor(31,751 / 150) = 211 scoops, with 101 g left. The ice surface falls with its mass in a cavity 258.5 deep. Staff refill it at opening and drain it at closing. Ice does not melt during open hours, a chosen simplification.

Lift a bottle with one E at its neck. A full bottle is 76 × 298 × 76 and 1,230 g. Once lifted it is an ordinary Inventory item owned by the venue. An Inventory definition has mass and size but no liquid volume, so this item stores the millilitres left beside the unit ID. This item provides `measure(bottle, mL)` for a 44 mL shot (1.5 US fl oz) at the same press timeline as a tap, with a chosen flow of 30 mL/s through a speed pourer. That takes ceil(44 / 30 × 1,000) = 1,467 ms. No spirit or cocktail recipe exists in food and drink items today. Until its owner registers one, a sale of a mixed drink returns `no-recipe`. The bottle can still be lifted, moved, thrown and put back.

### Clean and dirty glasses

A rack glass and a shelf bottle are counts in this item's own save. Issue an Inventory unit when one is lifted and retire it when it goes back, because Inventory replays its whole journal on every load. A food unit is always a whole recipe with no fill level, so this item owns the part-filled glass. It keeps `{unit, recipe, ml}` in its record and updates the unit's mass to the 320 g tare plus 1 g per mL. When the volume reaches the recipe's, it hands the glass to food and drink items as one full food unit. A short glass can be carried, spilled or tipped into the tray, but not drunk or sold until food supports part servings.

A served glass leaves the clean count. After use it stands where it was put down. Staff carry it to the dirty side of a pint rack. The [kitchen](kitchens-generator.md) and commercial-kitchen-equipment owners wash it. Until a washer is registered, a closed rack of up to 25 dirty glasses becomes clean after 120 s, chosen as one short commercial cycle. With no clean glass, refuse the pour with `no-glass`.

### Leaning, sitting and putting a foot up

Offer `Lean` at priority 155 only while the actor's feet are within 0.35 m of a standing place, 0.341 m from the public edge. The live [arbitration](../../src/things/interaction-arbitration/index.ts) compares priority inside a rank, and [life.ts](../../src/life.ts) gives seats 120 and sales 150. The ginger ale sale at Molly's lies in the leaning gap with a 2.47 m reach, so a lower number would buy a drink instead. Give the offer the sale's aim height and 0.484 m radius, so it is directly aimed whenever the sale is. Outside 0.35 m the old choices are unchanged. Both numbers are chosen. The hips finish nearer the counter than a walking body can stand, so anchor the actor as a seat does and return it to the standing place on exit.

The [resting poses](sitting-leaning-lying-poses.md) will own the movement but are not built. Until they are, milestone 2 makes these two leans to their formula. The surface is a `counter` with a crest at 1,087 and a low rail at 152. Their formula gives a trunk pitch of acos((1.087 − 0.593) / 0.516) = 0.293 rad and hips 0.256 m behind the crest. The hips are at Z = 190 + 256 = 446. The foot tube is inside their 0.10 to 0.35 m range, so ask for `rail-foot` on 25% of leans and `counter-forearms` otherwise. A wall drink rail has its crest at 1,067 and gives 0.406 rad and 0.311 m.

E, movement or jump ends the lean. A routed resident stays 4 to 20 minutes, chosen to cover waiting for a drink and drinking it. A glass on the top within 250 of the crest stays put when forearms settle. If the forearm patch overlaps it, move to the next clear standing place.

Residents get four actions through [smart objects](smart-object-actions.md): `bar/work`, `bar/lean`, `bar/sit-drink` and `rail/lean`. That service is a spec with no code, and today's patrons are fixed `Room.patrons` records that never order, walk to the bar, lean or pour. Milestone 2 ships a test driver that sends one named resident through each action. The rooms keep their fixed patrons until the service exists. Fallback poses are `counter` for work, `dining` for sitting and `talk` for leaning. The player can talk to a standing patron, who is in `crowd.selected`, but not to a seated one.

### Service, age and closing

A bartender follows an order, takes a clean glass, pours, and sets it at Z = +60 in front of the customer. shop-service-flow will own orders and has no spec yet. Until then `order` below accepts one order at a time, and Inventory's `sell` change moves the owner and the money in one commit. Checkout will take over the bill. This item asks `mayServe(customer, recipe, instant)` before an authorised pour and again at handover. alcohol-cannabis-and-age-rules has no spec yet. It will own the answer, which covers age, visible drunkenness and hours, and call `setGuard`. While no guard is set, `pint-4`, the nonalcoholic draft, can be sold and every other draught sale is refused with `no-age-provider`. Food's `abv` is null, meaning unknown, for `pint-1` to `pint-3` and 0 only for `pint-4`. Treat every value except exactly 0 as alcoholic. The existing ginger ale and meal sales keep working.

Someone who walks behind the bar can still pull a handle. Publish `unauthorised` with the actor, volume and venue. Nothing listens for it today. Also emit one [perception](../../src/things/perception/index.ts) sample with the action `unauthorised-pour` and the actor's torso and pouring hand as required points, so staff in the active room can see it. Perception treats every other room, and a room whose baked light has not loaded, as dark, so nobody recognises the act there. Gossip accepts only the station shove, so the story does not spread. Resident minors never receive an alcohol offer.

Staff do not start a pour that cannot be handed over before service ends. With A = 300, a pint needs 10,354 + 600 for handover = 10,954 ms. For a 02:00:00 end, refuse a start after 01:59:49.046. On 31 December use 03:00. Clear all glasses and open bottles from the bar within the next 45 minutes.

Shelf lights are on from 30 minutes before opening until staff finish clearing. The lead is chosen. They need power.

## States and edge cases

| State | Meaning | Leaves when |
|---|---|---|
| `absent`, `loading`, `ready` | Model and collision binding | The complete room swap commits |
| `closed`, `reserved`, `flowing`, `closing` | One faucet | Its timeline ends or is cancelled |
| `empty`, `disconnected` | A line without stock or gas | Staff connect new stock |
| `sound`, `marked`, `damaged`, `failing`, `broken` | The states of the [damage model](damage-model.md) | A hit or repair |

- **Two actors at one tower:** the first reservation wins. A player gets `occupied` at once. Residents wait up to 10 s in this item's own queue, then try another tower.
- **Glass already partly full:** pour only into the same drink. Fill to the recipe volume. A different drink returns `mixed`.
- **Full glass:** no pour offer appears.
- **Stop and restart:** 260 mL then a second pour adds 568 − 260 = 308 mL over 5,208 ms. The line loses 568 mL in total.
- **Save during a pour:** save the volume and line stock on the same tick. On load the handle is closed and the actor stands free. Never resume flow.
- **Two saves:** Inventory's journal and this item's record are saved separately, so no transaction covers both. Store the Inventory serial with each bar change. On load finish a change whose Inventory commit exists and drop one whose commit is missing. A `refused` commit changes nothing here.
- **Late result:** each reservation has a generation. A contact, order answer or model load with an old generation changes nothing.
- **Late age answer:** if `mayServe` changes to refusal during the pour, finish filling and keep the glass on the staff side. No sale occurs.
- **Venue closes with patrons leaning:** existing leans end through their normal exit. Drinks remain until staff clear them.
- **Power loss:** shelf lights go dark on the same update. Taps keep pouring from gas pressure. Ice stays.
- **Unloaded room:** save line volumes, glass counts, ice mass, missing bottles and damage. No pour happens off screen. Off-screen sales subtract their recipe volume once.
- **Failed asset:** load the kit after `setup` returns and catch the error here. An error thrown from `setup` stops every feature and the map, not only this one. Keep the entire old bar and its prompts until the complete swap. Never show half of each.
- **Low ceiling:** the top bottle shelf needs 2,300 of height. The glass hanger's underside is at 2,083, and 203 glasses hang to 1,880. It needs a ceiling of at least 2,250. Omit either part below its limit and list the omission.
- **Windows and wall drink rails:** a drink rail can cross a solid wall or a sill below 1,029. It cannot cross a door, a moving sash or a pane. Where no solid wall is behind it, use floor posts at most 1,219 apart.
- **Uneven floor:** refuse a run if the floor varies by more than 6 over its length, a chosen limit for hidden shims.

### What both bodies do in a contact

| Contact | First body | Second body |
|---|---|---|
| Hand and tap handle | Palm stays fitted through the turn | Handle turns 40 degrees; tower does not move |
| Glass and bar top | Glass stops with its base on the top and keeps its drink | Top is unchanged |
| Forearms and arm rail | Skin rests within 5 mm and does not enter more than 2 mm | Rail is unchanged |
| Shoe and foot rail | Sole rests on the tube | Rail is unchanged below 100 kg; above that the bracket takes damage |
| Runner and bar | Physics stops the body at the arm rail, or the climbing owner takes over | Fixed counter does not move; loose glasses within 300 get the reported impulse |
| Falling person and stool | Body falls through its own physics | Stool slides or tips by its 7,500 g mass |
| Thrown object and bottle | Object keeps the momentum physics leaves it | Struck bottle breaks or falls; the next bottle reacts only if touched |

Walls, closed doors, floors, clear glass and the die block a hand. Open space over the bar does not. A patron can therefore reach the public half of the top, but cannot reach a tap from the public side. The spout is 254 + 324 = 578 behind the public edge, and the working place is on the other side. Climbing onto the top is the climbing owner's decision.

At 0 condition points a faucet comes off and its line runs at 59.147 mL/s onto the tray and floor. Any actor can close the valve under the tower with one E at priority 160. A working bartender does so within 30 s, chosen to leave time to see the accident. A broken shelf drops its bottles to physics. A broken light goes dark and leaves the others on. Once [breakage and debris](breakage-and-debris.md) ships, oak, glass, brass, steel and stone use its separate entries.

## Interfaces

### This item provides

```ts
interface Bars {
  catalogue(filter?:{family?:BarFamily;style?:BarStyle}):readonly BarPart[]
  fit(run:BarRun):BarPlan|{refused:BarRefusal;field:string}
  towers(taps:number):{sizes:(4|5|6|8)[];caps:number}
  bind(instance:string,plan:BarPlan,generation:number):()=>void
  line(id:string):Readonly<{recipe?:string;ml:number;state:LineState;revision:number}>
  connect(line:string,recipe:string,ml:number,actor:string,revision:number):Receipt
  stock(instance:string):Readonly<{clean:number;dirty:number;iceG:number;bottles:number}>
  measure(bottle:string,ml:number,glass:string,actor:string,serial:number):Receipt
  order(customer:string,recipe:string,serial:number):Receipt
  setGuard(guard:{mayServe(customer:string,recipe:string,instant:number):Serve}):()=>void
  subscribe(filter:BarFilter,listener:(event:BarEvent)=>void):()=>void
}
```

`BarFamily` lists the part keys above. `BarStyle` is `pub`, `taproom`, `dive` or `club`. `BarRun` has a stable ID, origin, yaw, length, level, ceiling height, style, taps, staff side, openings, public points and evidence. Refusals are `too-short`, `blocked`, `no-staff-route`, `uneven`, `no-glass`, `occupied`, `empty`, `mixed`, `no-recipe`, `no-age-provider`, `refused`, `stale` and `broken`.

`BarEvent` is `begin`, `contact`, `commit`, `stopped`, `poured`, `miss`, `cancel`, `finish`, `line-empty`, `ice`, `measured`, `unauthorised` and `changed`. Each has the actor, serial, instance, part, line, recipe, old and new millilitres or grams, revision, tick and cause. A pour publishes `begin`, `contact`, `commit`, `stopped`, `poured` and `finish` in that order. A cancelled pour before `commit` publishes `begin`, then `cancel`. Publish after the stock and glass have both changed. Call listeners in a queue after the tick's own work, catch each error, and warn about any listener over 1 ms, a chosen limit. `connect`, `measure` and `order` throw on an unknown line, bottle or recipe key instead of doing nothing. An identical serial returns the earlier receipt without a second change.

Expose sockets in the shared frame: `rail:N`, `foot:N`, `seat:N`, `serve:N`, `tap:N`, `spout:N`, `drain`, `ice`, `glass:N`, `bottle:step:N`, `till`, `light` and `line-in:N`.

### This item uses

The [feature host](../../src/things/feature-modules/index.ts) has no optional lookup. `ctx.get` works only for an ID in `requires`, and a `requires` ID that is not installed stops every feature. List only the installed features below in `requires`. A provider that does not exist yet calls this item when it ships, as `setGuard` shows.

Installed today:

- **interaction-arbitration:** register one provider for taps, ice, racks, bottles and leaning. Its press handle reports contact, commit and finish. Stools stay `Room.seat` points, which `life.ts` already offers.
- **food-and-drink-items:** use its pint form and recipes. Its `fill(curve, fraction)` returns only the liquid's height. It owns a full drink's portions, look and effects. Its `consumer` call accepts only the `consumers` names in [coverage.ts](../../src/things/food-and-drink-items/coverage.ts). Milestone 2 must add this ID.
- **inventory-and-ownership:** `register` glass and bottle definitions, then `commit` with consecutive serials and the revision of every affected unit, read afresh for each commit.
- **held-props-and-grips and character-animation:** own the grips and body clips. The builder must first confirm that a held glass can tilt 45 degrees.
- **night-light-rendering:** submit shelf light records with `register(owner).replace(revision, records)`. Until the first record is accepted, use the existing `LIGHT` material and cast no new light.
- **damage-model and physics-and-ragdoll:** own damage and falling bodies.
- **audio-system:** `register(owner, key, source)` original handle, pour, sputter, ice, glass and stool sounds at their sockets. The pour sound rises in pitch with the glass level.
- **perception, game-clock, save-state and performance-budget:** the `unauthorised-pour` sample, service hours, this item's record and its cost record.

Specified but not built. Until each ships, this item does what is stated here:

- **furniture-asset-contract:** use this item's own part table and reservations, in a shape the contract can adopt.
- **furniture-interactions:** follow its timing and reach. Hand over taps, ice, racks and bottles when it ships.
- **checkout-counters-and-tills:** place the existing `register` prop at the `till` socket.
- **work-task-kit:** expose the `bar/work` place as data.
- **home-lighting-fixtures:** keep the shelf lights' switch and power state here.
- **shop-layout-generator and enterable-interior-runtime:** fit the two authored runs in Coverage.
- **breakage-and-debris:** hide a broken fixed part and drop no loose pieces of it.

### Dependents

None of these four has a spec or code yet. The calls below are what this item offers them.

- **pub-and-bar-interiors:** calls `towers` and `fit`, and gets full bars, wall drink rails and stools.
- **nightclub-interiors:** uses the `club` style and a five-tap default.
- **banquet-and-club-halls:** uses the same fixed bar, or a run of up to three modules without a back bar for an event.
- **job-bartender:** reads events and starts the same taps, ice and bottles. It cannot create a drink directly.

### Existing code and its new owner

| Existing code | Change |
|---|---|
| `molly` in [shops-east.ts](../../src/shops-east.ts) | Replace its `service` call, copper pilasters, two `tapware` calls, six back shelves with their bottles and light bars, and eight stool drawings. Keep the wall boards, tables, stage, jukebox, till, patrons and draw order of random numbers. Keep both sales at their exact positions, because food looks up its items by the point's world millimetres. The three `wall 0` pictures hang on the removed shelves, so move them to the wall at room X = 6.215, at the same Y and Z. |
| `service` in [foodrow.ts](../../src/foodrow.ts) | Keep it. Other counters call it. |
| `tapware` in [shoproom.ts](../../src/shoproom.ts) | Keep it. The calls in city-icon-food, city-square-rooms, city-square-tea, east, shops-west-food, sweets and tea draw drink machines, not beer. |
| `counter` in [park-club-kit.ts](../../src/park-club-kit.ts) | Keep it for the Club Office. The Club Bar call moves to this item. |
| `hall` in [park-curling.ts](../../src/park-curling.ts) | Replace the Club Bar and its four `stool` props. Keep the drink sale, staff patron and seat points. |
| `stool` prop in [furniture.ts](../../src/furniture.ts), and the local `stool` functions in [city-diner.ts](../../src/city-diner.ts), city-gallery-studio, life-dining and tea | Keep them. They serve labs, galleries, tea shops and a soda counter. |
| `Room.counter`, `Room.seat`, `Room.block`, `Room.patron` | Keep the public functions. Points and patrons have no written ID: they are known by position and creation order, so adopt them in the same order. |
| Automatic parts in [damage-model](../../src/things/damage-model/catalogue.ts) | It registers each room barrier segment by its order and each seat by its order. A box uses four numbers. Make the new die and underbar one box at the call that made the old counter, so later numbers do not move, and add the top and back bar after every other barrier in the room. Stop it from registering a barrier or seat that this item registers itself, or one blow damages two records. |

[tests/park-clubs.test.mjs](../../tests/park-clubs.test.mjs) checks four stools and one drink prompt at the Granite bar. [tests/shops-seats.test.mjs](../../tests/shops-seats.test.mjs), [tests/shops.test.mjs](../../tests/shops.test.mjs) and [tests/activity.mjs](../../tests/activity.mjs) exercise shop seats and approaches. Also run `tools/shops-check.mjs` and `tools/shops-verify.mjs`. No current save has a stock record for a bar. A damage save can hold records for the present counter and stools under their automatic keys. Copy the counter's record to the new counter and each stool's record to its new stool, once. Create missing records at full stock, chosen as the state after opening setup.

Put the code in `src/things/bar-counters-and-taps/` with `index.ts` and `thing.ts`, the Blender source in `tools/things/bar-counters-and-taps/` and exports in `public/assets/things/bar-counters-and-taps/`. Use the [feature module](feature-modules.md) host with `ctx.get`, `ctx.signal`, `ctx.saved` and `ctx.onCleanup`.

## Coverage

### Molly Bloom's, 170 University Avenue West, Waterloo

The room is block 39606016 with its floor at 9.374 m and yaw 0.4967. The existing counter is centred at room (3.861, 0.103), runs along room Z for 9.269 m and has its top at 0.935 + 0.091 / 2 = 0.9805 m. The source has four faults. The taps start at 1.008, so they float 27.5 mm above the top. Each spout is 0.141 m toward decreasing room X, so the taps face the patrons. The counter's face is about 21 mm behind its edge, which leaves no knee room. The back bar has no movement barrier.

Fit the new run at the same centre along Z with yaw −π/2. Put the public edge at room X = 2.991 + 0.300 = 3.291 so that every existing stool keeps its position. The die face is at 3.545, the underbar ends at 4.167 and the top spans 3.291 to 3.951. The floor footprint of 3.545 to 4.167 lies inside the old blocker of 3.4675 to 4.2545. The back bar's back is at 6.221 and its front at 5.611. The staff aisle is 5.611 − 4.167 = 1.444 m. Give the back bar a solid barrier over its full length and depth, from the floor to 0.914 m, and let the shelves above block hands and thrown objects by their own shapes. The top also needs a barrier from 1.023 to 1.087 m, or a walking body would pass through the overhang. `Room.block` always starts 0.21 m below the floor, so call `r.barriers.box` with the raised base. A walking body then stops at room X = 3.291 − 0.310 = 2.981.

The new seat is higher than the present pad, whose top is 0.706 m. Raise the seat points and the two seated patrons from 0.215 to about 0.266 m, the 0.051 m difference, and tune it in the running game. Raise each stool's barrier from 0.701 to 0.757 m.

Keep eight stools at room Z = −3.837 + 0.836k for k = 0 to 8, without k = 3. Two are occupied by existing patrons. The gap at k = 3 is Z = −1.329, 0.836 m from each neighbour, and becomes the leaning place with its standing point at X = 2.950. The ginger ale sale is in the same gap, at (3.252, −1.328). Keep towers centred at Z = −2.735 and 1.689 with five faucets each, for 10 taps. Keep the till at room (3.813, 3.921), but raise its base from 0.983 to 1.067 so that it rests on the higher top. Use seven full counter modules, one half and two 63 panels. In the 9.052 back bar run, use seven units and two end panels of 259 and 260. Each has one set of steps and two shelves, so they hold 7 × (36 + 24) = 420 bottles when full.

On a 0.10 m grid in Node, with the new boxes in place of the old counter, the staff aisle and public floor join only around the counter's end near room Z = −5.1. Put the staff opening there.

### KW Granite Club, Waterloo

The room is block 151955106, floor 2.385 m, yaw 0.688839. The bar is centred at room (24.811, −14.347), 6.741 m long. Its four stools at X = 23.639 stand 0.658 m from the edge at 24.2975, too far to rest an arm on it. Keep the stools and move the edge to 23.939. The die face is at 24.193 and the underbar ends at 24.815. Use five full modules, one half, two 18 panels, one five-faucet tower at Z = −16.0 and three bottle-step units, without upper shelves, on a 3.657 m back bar centred on the run. Put the back bar's front at X = 26.015 and its back at 26.625. This gives a 1.200 m aisle and leaves 0.060 m between the back bar and the 0.29 m body radius of the staff patron at X = 25.665. In Node I found no barrier or wall from X = 26 to the room edge near 30.7, so this back bar stands free. Give its rear a finished panel and a solid barrier. One tower is chosen, as no tap count is known. Keep the drink sale at (23.748, −14.003), which has 0.881 m to the stool on each side. The present bar also has a menu screen on a post at Z = −15.850, which the new tower would touch. Move the post to Z = −17.35 on the same top, where the 0.519 m screen clears the 0.406 m tower box by 0.887 m. Move the small payment box at Z = −13.423 from X = 24.490 to 24.400 so that it rests fully on the narrower top. The old top is at 1.0955 m, so lower the screen, its post and the payment box by 0.0285 m to meet the new one. Move the four seat points up from 0.176 m by the difference between the old prop's seat and 0.757 m. Refit the "CLUB BAR" lettering on the die, centred on the run.

### Both cities

I counted the register from the source folder with this command:

```sh
node -e 'const r=JSON.parse(require("fs").readFileSync("tools/things/landmark-register/city.json")).rows.filter(x=>["pub","bar","nightclub","biergarten"].includes(x.tags?.amenity)),c={};for(const x of r){const k=x.city+" "+x.tags.amenity;c[k]=(c[k]||0)+1}console.log(r.length,JSON.stringify(c))'
```

It printed `36 {"Kitchener bar":5,"Waterloo nightclub":5,"Waterloo pub":12,"Kitchener pub":3,"Kitchener nightclub":3,"Waterloo bar":7,"Kitchener biergarten":1}`. Waterloo has 24 and Kitchener 12. The Granite Club is extra, for 37 bars. The wishlist's 32 bars, 22 pubs and 8 nightclubs do not match, so use the register and accept new rows without code changes.

| Venue class | Style | Default taps |
|---|---|---:|
| Pub or biergarten | `pub` | 10, the number already modelled at Molly Bloom's |
| Bar | `hash('bar-style', id) % 100`: below 50 `pub`, below 80 `taproom`, otherwise `dive` | 10 |
| Nightclub | `club` | 5, chosen because more of its drinks are mixed |
| Hall or sports club | `pub` | 5 |

Use the `hash` in the [material library](../../src/things/material-library/catalog.ts). The percentages are chosen. Evidence overrides are AOK `taproom` with 12 taps, Beertown 30 taps and Ethel's `dive`. The 36 register venues then give 17 `pub`, 6 `taproom`, 5 `dive` and 8 `club`. They have 235 taps in Waterloo and 107 in Kitchener, or 342 on 66 towers. Of these, only Molly Bloom's has a modelled bar today. The other 35 receive a stored recipe now, and a physical bar when pub-and-bar-interiors, nightclub-interiors or banquet-and-club-halls builds the room. Report these as `waiting-room`. Do not put a bar in a sealed building.

If a layout supplies no length, use 6,095 for a pub, bar or club and 3,657 for a hall. These chosen lengths are five and three full modules. Shorten in whole modules when the unit is smaller. Choose wear from the material library's clean, used and worn states, using the stable venue ID.

## Art direction

Match the bevels, grain size and worn varnish of the approved backed Arts Quad bench in [art reference set](art-reference-set.md). If that export is missing, use the current campus bench and report the gap.

- **`pub`:** dark oak #61402F, rubbed brass #AC8954 and a panelled front. Arm rails are paler where forearms rub.
- **`taproom`:** pale oak top, black steel, stainless tray and a brick or tile die.
- **`dive`:** wood-pattern laminate with a dark edge, a painted front, a steel foot rail and one repaired panel.
- **`club`:** black solid surface, dark mirror and brushed steel.

Vary panel spacing, grain offset, handle order and shelf gaps by stable ID. No two neighbouring modules use the same grain offset. Tap handles are original turned or carved shapes with short invented names such as Creekside Lager and Night Shift Stout. Bottles use four silhouettes and invented labels. Do not copy real breweries, spirits or venue logos.

The shelf glow is a warm #FFCB75 strip under each step and shelf edge, matching the present bar. Use 300 lm per 1,219 unit, chosen to light bottles without washing out faces. Night light records take candela, so submit 300 / 4π = 23.9 cd per unit, treating the strip as an even point source, with a chosen 4 m range. Register one shared light for every four units or fewer, so Molly's seven units use two, of 95.5 and 71.6 cd, and the Granite Club's three use one of 71.6 cd. The rest is visible emission. Bottles, liquid and shelf glass use the material library's glass and need correct backs.

Budgets for full detail at the largest current case, Molly Bloom's:

| Part | Count | Triangles each | Total |
|---|---:|---:|---:|
| Counter modules | 7.5 | 2,400 | 18,000 |
| Towers with handles and tray | 2 | 3,000 | 6,000 |
| Ice stations | 2 | 1,800 | 3,600 |
| Back bar units with shelves | 7 | 1,600 | 11,200 |
| Bottles | 420 | 160 | 67,200 |
| Hangers with 40 glasses | 3 | 5,700 | 17,100 |
| Pint glasses | 100 | 96 | 9,600 |
| Stools | 8 | 1,200 | 9,600 |
| **Total** | | | **142,300** |

Set the limit at 150,000 triangles, 24 colour draws and 8 shadow draws for one visible bar. These are chosen, not measured. The builder must record the present bar's triangles, draws and frame time at M and MW before replacing it. Instance bottles, glasses and stools. Merge fixed parts by material. Allow two bars in the asset ledger, or 300,000 triangles and 64 draws in total. Use one 1,024 colour atlas for wood, labels and handles, plus three shared 512 maps. With mip levels they use 1,398,128 + 3 × 349,552 = 2,446,784 bytes in BC7 or ASTC 4×4. Every bar shares them.

Offer reduced levels at one half and one fifth of the triangles. The [detail system](level-of-detail.md) can use one only where it passes the pixel rule below. Bottles, handles and the light strip must keep their silhouettes.

## Milestones

```json
[
  {
    "title": "Build and fit the bar kit in two real rooms",
    "goal": "Deliver every counter, rail, tower, back bar, glass rack, ice well, drink rail and stool model, and replace the drawn bars at Molly Bloom's and the Granite Club with fitted runs that keep their stools, sales and staff routes."
  },
  {
    "title": "Pour, scoop, serve, sit and lean",
    "goal": "Let the player and residents take glasses, pour from finite lines, scoop ice, lift bottles, work the bar, sit, lean and use the foot rail, with safe cancellation, guards, damage and saves."
  },
  {
    "title": "Cover the bars of both cities within budget",
    "goal": "Publish styles, taps and fitted recipes for all 36 register venues and the Granite Club, serve every dependent interior, and prove detail levels, light and drawing cost."
  }
]
```

## Acceptance checks

**Common setup.** Milestone 1 supplies `node tools/things/bar-counters-and-taps/check.mjs --case N --out DIR` and an adapter registered with `registerCapture('bar-counters-and-taps', adapter)`. Neither exists today. The [capture harness](../../src/things/capture-harness/thing.ts) calls only `prepare(params, seed)`, `ready`, `target`, `observe(tick)` and `dispose`, so settings are fields of the case's `fixtures` that `prepare` reads. Milestone 1 delivers the place, stock and failure fields; milestone 2 adds line, guard, order, resident and trace. "Repeat from reset" means a new run of the case.

Run on Ralph at 1440 × 900 with a 60 Hz fixed step. Set the case's `when` to `2026-10-23T22:00:00-04:00`, a Friday, with a clear sky, `seed` 37 and undamaged used-finish parts. Replacing `Date.now` does not set the game clock. `when` accepts whole minutes only. For an exact instant use the `game-clock` fixture's `date`, `minute`, `second` and `millisecond`; that clock then stands still, so test each side of a limit in its own run. Wait for `game`, `fonts`, `terrain`, `pose` and `bar-counters-and-taps/bound`, or the named refusal. The camera follows at no more than 3.35 m indoors. Positions are metres east, up and south. Times can differ by one tick, 17 ms.

- **M, player view at Molly Bloom's:** feet (380.082, 9.374, −335.743), yaw −1.0741, pitch 0.14. This is room (1.900, −1.329), facing the gap between stools.
- **MW, wide view:** eye (377.094, 12.124, −338.526), aimed at (383.902, 10.474, −335.619), 58 degree vertical field.
- **MS, staff view:** feet (381.160, 9.374, −340.048), yaw −2.6449, pitch 0.14, looking along the aisle.
- **MT, tap station:** feet (381.756, 9.374, −338.250), yaw 2.0675, pitch 0.14. This is room (4.567, −2.735). It is 0.40 m from the underbar, chosen to test a short approach. The working place at Z = −932 is room (4.477, −2.735), or feet (381.677, 9.374, −338.207). The present counter's barrier blocks it, so it is usable only after milestone 1. Move there before pouring.
- **G, player view at the Granite Club:** feet (789.240, 2.385, −37.509), yaw −0.8820, pitch 0.14.
- **GW, wide view:** eye (790.227, 5.285, −33.006), room (20.500, −9.900), aimed at (790.566, 3.485, −39.046), 58 degree field.
- **F, fixture:** built by milestone 1's `prepare`, since no such room exists, and rebuilt from the same case after a reload. It is an isolated, lit, level 12 × 8 m room, 3.0 m high, with one 2,438 run of two full modules, a five-faucet tower, an ice station, a pint rack, one back bar with bottle steps, a drink rail and three stools.

M, MS, MT and G are inside their rooms and free of the current barriers. In the game at revision d59661e5 all six views are clear, M offers "Order a ginger ale · $2", G offers "Get a drink · $2", and a player walking from M into today's counter stops at room X = 3.164.

1. **Milestone 1, player view.** At M record the bar for 3 s. Expect the arm rail crest at 9.374 + 1.087 = 10.461 m, the foot rail centre at 9.526 m, eight stools, two towers of five and no spout visible from the public side of the tower box. The tower base touches the top within 1 mm. Nothing overlaps the till.
2. **Milestone 1, wide view.** At MW compare the old and new rooms. Expect the wall boards, tables, stage, jukebox and patrons in the same transforms within 1 mm, except the three pictures behind the bar and the raised patrons at stools k = 1 and 5. Expect seven back bar units and 7 × 60 = 420 bottles at full stock, with the highest bottle ending at 2.223 m above the floor. At G and GW expect five full modules, one half, one tower, 3 × 36 = 108 bottles and four stools at their existing centres. The Granite menu screen, payment box and lettering are at the positions in Coverage and touch no other part.
3. **Milestone 1, fitting edges.** Call `fit` in F with 609, 610, 1,218, 1,219, 6,741 and 9,269. Expect `too-short`, then the module and panel results stated above. Call `towers` with 1, 5, 7, 10, 12 and 30. Expect 4 with 3 caps, 5, 8 with 1 cap, 5 + 5, 6 + 6 and 8 + 8 + 8 + 6. Repeat with a ceiling of 2,249 and expect no hanger, then 2,250 and expect one.
4. **Milestone 1, routes.** On a 0.10 m grid with a 0.29 m body radius, require M and MS in the same connected floor area. Require an aisle of 1.444 ± 0.005 m at Molly Bloom's and 1.200 ± 0.005 m at the Granite Club. Walk into each back bar and require the body to stop at its front. Block the open end and expect `no-staff-route`. Run the Granite test for four distinct seats and one drink prompt, and the shop seat, activity and shop tests. Require no new failure against the same source without this item.
5. **Milestone 1, failed load.** Fail the kit's asset request at M. Expect the entire old bar, both sales and all old seats, with no part of the new model. Restore the asset and re-enter. Expect one complete new bar and no old tap or shelf.
6. **Milestone 2, player view of a pour.** At MT hold an empty pint, set the first line to 58,674 mL of `pint-1` and stand at the working place. Press E at 0 and release at 50 ms. Expect contact at 450, flow at 600, half volume at 600 + 4,802 = 5,402, flow end at 600 + 9,604 = 10,204, a closed handle at 10,354 and a free actor at 10,654 ms. Expect 568 mL in the glass and 58,106 mL in the line. The hand is within 5 mm of the handle and the spout stays inside the glass rim. Record MW during the same pour.
7. **Milestone 2, stop and cancel.** Repeat from reset. A second E at 5,000 leaves 260 mL and a line of 58,414 mL. A further pour adds 308 mL in ceil(308 / 59.147 × 1,000) = 5,208 ms. In another run move left at 500 ms. Expect no beer and movement back within 100 ms. Move left at 5,000 and expect 260 mL and movement back at 5,150. Jump, a hit and a dropped glass each run once at 5,000.
8. **Milestone 2, empty line.** Set the line to 170 mL. Expect flow to end at 600 + 2,875 = 3,475 ms, sputter from 3,175, one `line-empty` and a 170 mL glass that a pint order refuses. Connect 58,674 mL and pour again. Replay each old serial and require no second change. Save at 5,000 during a normal pour, reload, and expect 260 mL, a closed handle and no reservation. Repeat with this item's record one Inventory serial behind and one ahead, and expect the same glass once.
9. **Milestone 2, contention and barriers.** At F use the test driver to send the player and a resident to faucets 2 and 3 of the same tower on the same tick. Expect one reservation, one `occupied` for the losing player or a queue of at most 10 s for a resident. Put a wall, a clear pane, a closed door and a floor slab between hand and handle in separate runs. Expect `blocked` and no movement of either body. From the public side at M expect no tap offer.
10. **Milestone 2, ice, glasses and bottles.** At F take 25 pints from one rack, with the fixture setting each aside to free the hand, and expect `no-glass` on the 26th from that rack. Scoop once from 31,751 g and expect 31,601 g and 150 g in the glass. Set 101 g, scoop, and expect a 101 g portion and an empty bin. In the aisle at Molly Bloom's lift one bottle and expect 419 on the shelves with one visible gap. Measure 44 mL in 1,467 ms and expect `no-recipe` for its sale.
11. **Milestone 2, lean and sit.** At M, 1.05 m short of the standing place, expect the ginger ale offer and no `Lean`. Walk to feet (381.005, 9.374, −336.243), room (2.950, −1.329), with free hands, then press E. Expect `Lean`, no sale and no seat; repeat holding a drink. The crest is at room X = 3.291 + 0.064 = 3.355. Expect hips 0.256 ± 0.005 m behind it at room X = 3.099, which is world (381.136, −336.314). Trunk pitch is 0.293 ± 0.02 rad, both forearms are within 5 mm of the rail and `rail-foot` puts one sole on the tube. At F sit on each stool and require a 266 mm gap from seat to underside, both soles on the ring and no knee in the die. Repeat on a drink rail and expect 0.406 rad. Move, jump and E each end the pose.
12. **Milestone 2, service and closing.** At M call `order` for a named resident. The model derives ages from a seed and has no way to force one, so the test guard's own table lists that resident as 21. It allows `pint-1`, and one glass moves from venue to customer after one payment. Repeat with table entries of 18 and 19, visible drunkenness and no guard. Expect refusal, service, refusal and `no-age-provider`. With no guard, `pint-4` still sells. With the clock fixture at 01:59:49.046 on 24 October a staff pour is allowed, and at 01:59:49.063 it is refused. At 02:45 no glass or open bottle remains on the bar. For the night of 31 December, tested early on 1 January 2027, the limits are one hour later.
13. **Milestone 2, impact.** At F throw one stool at the lowest bottle step at a forced 6 m/s. Expect only touched bottles to move or break, equal counts of missing shelf bottles and loose or broken ones, and a stool that remains one object. Force a faucet to 0 points and expect 59.147 × 10 = 591 mL lost in 10 s, then no flow after the valve closes. Cut power and expect dark shelf lights within one update and a working second tap.
14. **Milestone 3, coverage.** Run the shipped census in normal and reversed input order. Expect 36 register venues, 24 in Waterloo and 12 in Kitchener, 17 `pub`, 6 `taproom`, 5 `dive` and 8 `club`, 235 + 107 = 342 taps and 66 towers. Add the Granite Club for 37 bars. Expect two physical bars and 35 `waiting-room` entries unless a dependent interior has shipped. Both orders give the same recipes. Run M, MW, G and GW again as the player and wide views.
15. **Milestone 3, dependent layouts.** In F's room place a `club` run with five taps, a three-module event bar without a back bar, an L-shaped `taproom` with 12 taps and a 2,438 wall drink rail. Use an adapter for each absent dependent. Expect unique IDs, a staff route for each fixed bar and no stool listed twice by `catalogue` and the room's seats. Put the drink rail across a door and expect `blocked`.
16. **Milestone 3, full and reduced detail.** Freeze M, MW, MS, G and GW. Render each accepted level and full detail with the same camera, light and state. Repeat at 1, 4.5, 10 and 20 m on a straight line from the bar centre where the room allows it. No colour channel of any pixel may differ by more than 1 of 255, and coverage masks must be identical. A level that fails is not used at that size.
17. **Milestone 3, performance.** At M and MW compare the old and new bars in the same run. After three warm-up frames, take 20 frames with a synchronous pixel read and use sorted sample 19. Require at most 3 ms added on Ralph, chosen to match the checkout family. On another Mac, M takes 197 ms today. Require at most 150,000 triangles, 24 colour draws, 8 shadow draws and 2,446,784 compressed texture bytes for one bar. Force two bars and require one copy of the textures.

## Out of scope

- Room plans, televisions, games, booths, dance floors, coat checks and door staff: pub-and-bar-interiors, nightclub-interiors and banquet-and-club-halls.
- Recipes, portions, prices, payment and the effects of alcohol: food-and-drink-items, checkout-counters-and-tills and intoxication-states.
- Age checks, fake ID and licence penalties: alcohol-cannabis-and-age-rules.
- Shifts, tips, cocktail skill and scoring: job-bartender.
- Keg rooms, gas, refrigeration, sinks and glass washers: back-of-house-rooms, drink-coolers-and-freezers, plumbing-fixtures and commercial-kitchen-equipment.
- Home island stools: tables-and-chairs-home. The diner's soda counter stays with its room.
- Fights and thrown weapons: the combat and trick-throw owners.
