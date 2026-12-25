# Student house signs of life

## Summary

This item adds the objects that show a house is rented by students: a couch by the door, a flag or foil in a window, locked bikes, a heaped blue box, empties on the lawn, papers on the door and a flattened hall carpet. Every object has a cause: who lives there, how well the property is kept, the date in the term, a party or a missed collection. The same house therefore looks different on a Sunday morning, in reading week and in August. The player can kick or take a can, push the couch and read the notice, and the changes stay. Four milestones work on a bridge list of 87 houses. The fifth covers every student house on the map and waits for `student-lodging-houses`.

## References

"Read" means the page was opened on 24 December 2026. "Search summary" means only a search engine's summary was seen, so confirm it first.

| Source | Date | What it shows | What to take |
|---|---|---|---|
| [Waterloo Lot Maintenance Bylaw 2011-123](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/lot-maintenance-bylaw/) | Amended December 2023. Read. | Indoor furniture may not be kept outdoors on a residential lot. An order names the date by which work must be done. | A porch couch can draw an order with a compliance date. |
| [Waterloo Rental Housing Licensing Bylaw 2025-044](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/rental-housing-licensing-bylaw/) | In force 1 July 2026. Read. | The owner gives tenants a copy of the licence. The page describes no duty to post it. | Some Waterloo houses pin the sheet up indoors. It is never a required outdoor plate. |
| [Kitchener lodging houses](https://www.kitchener.ca/en/bylaws-and-enforcement/lodging-houses.aspx) | Licences required from 1 January 2025. Read. | Five or more people, not counting a resident owner. The licence must be posted and the handbook kept within reach of all renters. | Both appear in every licensed Kitchener lodging house. |
| [Landlord and Tenant Board rules](https://tribunalsontario.ca/documents/ltb/Rules/LTB%20Rules%20of%20Procedure.html) | Read | Rule 3.2 lets a notice of entry be posted on the door of the rental unit. | The paper taped to the door. |
| [Guide to landlord entry in Ontario](https://gottarent.com/blog/landlord-entry-rules-ontario) | Search summary | Written notice at least 24 hours ahead, with the reason, date and time, for entry between 08:00 and 20:00. | The fields and times on that paper. |
| [2026 collection calendar and sorting guide](https://www.circularmaterials.ca/wp-content/uploads/2026/02/Waterloo-Region-2026-140142-2026-Waste-collection-calendar-and-sorting-guide-FinalAccess.pdf) | February 2026. Read. | Blue boxes stay and are collected every second week. Everything is at the curb by 07:00. | The 14-day fill cycle and the lasting blue box. |
| [Region cart program](https://www.engagewr.ca/carts) | 2026. Search summary. | Blue boxes hold 60 to 90 litres. | The 83-litre box. |
| [Ontario deposit refunds](https://www.thebeerstore.ca/articles/return-empty-alcohol-containers-ontario) | Search summary | 10 cents for a can up to 1 L or a bottle up to 630 mL, 20 cents above that. | Empties are worth money, so students stack them in cases. |
| [Can size](https://www.aluminum-can.com/knowledge/can-sizes.html) and [bottle size](https://www.thecarycompany.com/insights/articles/beer-bottle-dimensions) | Search summary | A 355 mL can is 66 × 122 mm. A 341 mL bottle is about 64 × 222 mm. | Model dimensions. |
| [University of Waterloo dates](https://uwaterloo.ca/important-dates/), [Laurier dates](https://academic-calendar.wlu.ca/dates.php?cal=1&t=462&y=93) and [Conestoga dates](https://www.conestogac.on.ca/admissions/registrar-office/academic-dates) | 2026–27. The Conestoga page was read. The others are search summaries. | Fall classes start 9, 10 and 8 September. Waterloo's reading week is 10 to 18 October. | The calendars do not match. Use the residents' own school. |
| [CTV on the St. Patrick's Day parties](https://www.ctvnews.ca/kitchener/article/how-the-unsanctioned-st-patricks-day-parties-have-played-out-over-the-last-decade/) | Search summary | Students on Ezra Avenue cleaned up cans the next morning. | Parties leave cans outdoors; residents clear them. |

No dated local photograph of these objects was found. The mix follows the wishlist and the bylaw's list. The builder should find six dated street views of Lester, Sunview, Hazel or Ezra before art approval.

## Player experience

Walk along Lester Street on a Tuesday in October. Most houses are ordinary. One has a flag pinned across a front window and two bikes against the side wall. The next has foil in a bedroom window. At a neglected house a couch sits against the front wall, beside an overfull blue box. On Sunday at 08:00 one lawn has cans in the grass and bottles by the door. By late afternoon half are gone if the tenants are ordinary, and all of them if they are tidy.

No marker or prompt names a student house.

Outdoor objects can be touched. Cans roll when kicked. Cans and bottles can be picked up. The couch is wet after rain. A person can read a notice at arm's length. Some of this waits for other items. Sitting on the couch needs `sofas-and-armchairs` or `sit-anywhere`, and breaking bottles needs `breakage-and-debris`. If the player takes something owned, inventory records a theft and nobody reacts. Perception reports only bag and purchase transfers, gossip carries only the station shove story, and `src/city-state.ts` raises no crime for a household object. A crime or witness owner must add any reaction.

In reading week the houses go quiet. Flags stay up, but no new empties appear and the blue box fills slowly.

## Behaviour and numbers

### Which houses

Dress a house only when its owner says it is a student rental. `student-lodging-houses` had no spec when this was written. Ask it for `studentHouse(building)`, returning the building ID, city, licensed class, bedrooms, entrances and revision. Residents and leases come from `building-occupancy-registry`, which has a spec but is not built.

Until both exist, use a bridge list for development. It holds the buildings in `campus.json` with `city.style` of `home` and `kind` of `house` or `detached`, whose front point is nearest to one of six streets among the named roads. A script counted 88: Lester 12, Hickory West 21, Sunview 16, Ezra 12, Bricker 3 and Hazel 24. Leave out 318 Lester Street (219956329), because `public/assets/population.json` makes it the home of household h0001. That leaves 87. The filter already excludes 308 Lester (565144326), the apartment home of h0002.

The other 998 households in that file have no home, so `at(place)` in `resident-model` returns no resident for any of the 87 houses. The bridge gives each house `3 + hash % 4` residents, which is 3 to 6. They are only a number, with no names, bodies or routines, so nobody can meet them. The list claims nothing about any real address.

### Draws

Use the unsigned `hash(...ids)` from the material library. The bridge lease key is the building ID and the year of the last 1 September. A draw is `hash('student-rental-dressing', lease, purpose, index) % 100`, from 0 to 99. A chance of C succeeds when the draw is below C. Because the lease is in the key, new tenants get new objects.

### Upkeep

`property-condition-and-wear` also had no spec. Ask it for `upkeep(property, minute)` from 0 to 100, where 100 is the best kept. If it publishes named levels, convert them in one adapter. The bridge value is `20 + hash % 71`, from 20 to 90.

| Band | Upkeep | Share of bridge values |
|---|---|---:|
| Tidy | 70 to 100 | 21 of 71, or 30% |
| Ordinary | 40 to 69 | 30 of 71, or 42% |
| Neglected | 0 to 39 | 20 of 71, or 28% |

The chances below are chosen; no survey was found. They keep most houses plain.

| Chance, percent | Tidy | Ordinary | Neglected |
|---|---:|---:|---:|
| Indoor couch kept outside, per lease | 4 | 18 | 40 |
| Flag, per bedroom window | 4 | 7 | 10 |
| Foil, per bedroom window | 1 | 4 | 9 |
| Poster or sticky notes, per bedroom window | 5 | 8 | 10 |
| Flag in the living room window | 5 | 8 | 12 |
| Blue boxes put out on collection day | 98 | 85 | 60 |
| Stripped, abandoned bike, per lease | 0 | 4 | 12 |

With the bridge values, about 20.1% of houses have a couch, or 17 of 87, less any without room.

A change of band does not redraw anything at once. A couch or window covering is reconsidered when the lease changes, or when an owner reports a clean-up. The clean-up and set-out rules use the new band from the next midnight.

### Who is home

Use the number of residents actually present from `building-occupancy-registry` and the daily routine owner. Until then, multiply the residents by a chosen share for the clock's phase and round halves up.

| Phase from `game-clock` | Share | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|---:|
| `classes`, `preparation` or `exams`, fall and winter | 1.0 | 3 | 4 | 5 | 6 |
| `reading` | 0.5 | 2 | 2 | 3 | 3 |
| `between` | 0.2 | 1 | 1 | 1 | 1 |
| `classes`, `preparation` or `exams`, spring | 0.6 | 2 | 2 | 3 | 4 |
| `unknown` | 1.0 | 3 | 4 | 5 | 6 |

The shares are chosen. `game-clock` publishes only the University of Waterloo calendar. When a resident attends Laurier or Conestoga, call `at(t, id)` with that school's calendar ID. For a calendar it does not hold, the clock returns `unknown` and no error. Then use the Waterloo calendar, which never returns `unknown`, and record the substitution in the audit.

### Windows

Each window holds one covering at most. Compare one draw with the running total of flag, foil, then poster or notes. In a Neglected house 0 to 9 is a flag, 10 to 18 foil, 19 to 28 a poster or notes, and the rest keep the ordinary window. Of the posters or notes, a second draw below 65 is a poster and the rest are notes. Dress at most four windows on one house, taking those nearest the front door first. In `src/city-homes.ts`, garage, terrace, narrow and hidden walls can be blank. A house with no window gets no covering, and the audit gives the reason `no window`.

- **Flag.** The cloth is 1.52 × 0.91 m, the common 3 × 5 foot size. Pin it at the two top corners and once in the middle, with the top edge sagging 25 mm between pins. Hang it 40 mm behind the glass once there is a real pane. The `dye` patterns are drawn for a cloth twice as long as it is high, and this one is 1.67 times. For Canada, use `0.5 + (v − 0.5) × 1.2` for the height coordinate so the leaf keeps its shape. If the window is narrower than 1.52 m, turn the flag so its long side is vertical. Choose Canada for draws 0 to 49, Ontario 50 to 64 and one of four invented band or club banners for 65 to 99. A resident's own recorded flag replaces the draw. Never guess a flag from a name or face.
- **Foil.** Kitchen foil is 0.30 m wide and strips overlap by 0.02 m. A pane of width w needs `max(1, ceil((w − 0.30) ÷ 0.28) + 1)` strips. A 2.051 m pane needs 8, which cover 2.26 m before trimming. Press it 3 mm behind a real pane, with creases, tape at the edges and one lifted corner.
- **Poster.** The sheet is 0.61 × 0.91 m. For draws 0 to 34 the picture faces the street. Otherwise the street sees plain white paper with four tape marks and a faint reversed image. The pictures come from `wall-decor-and-personal-items` or this item's four invented designs.
- **Sticky notes.** Square notes of 76 mm sit at an 80 mm pitch. The default word is "HI". The H uses 17 notes and the I uses 11, so 28 in all. The word is 9 columns by 7 rows, or 0.716 × 0.556 m. The other words are "EXAMS", in exam phase only, and a smiling face. If a word does not fit the pane, use "HI". If that does not fit, leave the window alone.

At night the coverings block the room's light. Pass 0.02 of it through foil, 0.25 through a flag, 0.15 through a poster and all of it between notes. These values are chosen. Coverings never switch a lamp on themselves.

These houses have no rooms and no lamp state today. `src/city-windows.ts` and `night-light-rendering` paint the glow in a shader from a fixed seed for each window. Only a seed of 0.653 or more, about 35% of windows, is lit. The covering must hide that glow and emit the same `nightWindow` value times its share. Milestone 1 adds a capture-only control that forces a named pane lit or dark, because none exists. Use a real room light when a room owner supplies one.

### Recycling

Blue boxes belong to `curbside-collection-containers`, and collection to `garbage-collection`. This item sets how full they are and draws what does not fit. Neither owner has a spec or code yet. Until they exist, milestone 2 supplies its own blue box model and the bridge collects every second Tuesday at 07:00, a chosen day counted from 6 October 2026. A house whose set-out draw fails misses that pickup.

- A house has `clamp(ceil(residents ÷ 2), 1, 3)` boxes.- A box is chosen as 0.55 × 0.41 × 0.37 m, which is 83 litres and inside the 60 to 90 litre range.
- Each person present adds a chosen 3 litres a day. Each empty that a resident recycles adds 0.5 litres.
- Overflow is the volume above the capacity of all the boxes, and never below 0.
- Loose pieces number `min(28, floor(overflow ÷ 6))`. They are flat cartons, jugs, tubs, tins and paper.
- Clear bags number `min(4, floor(max(0, overflow − 168) ÷ 60))`. The 168 litres are the 28 loose pieces at 6 litres each.

| Residents | Capacity | After 14 days | Pieces | After one missed pickup, 28 days | Pieces | Bags |
|---:|---:|---:|---:|---:|---:|---:|
| 3 | 166 | 126 | 0 | 252, over by 86 | 14 | 0 |
| 4 | 166 | 168, over by 2 | 0 | 336, over by 170 | 28 | 0 |
| 5 | 249 | 210 | 0 | 420, over by 171 | 28 | 0 |
| 6 | 249 | 252, over by 3 | 0 | 504, over by 255 | 28 | 1 |

A normal cycle therefore leaves no loose pieces without a party. A missed pickup shows from day 17 at a five-person house.

Pieces first heap up to 0.25 m above the rim, 6 to a box. The rest lie within 0.60 m of the boxes. Boxes stand by the side wall nearest the driveway, or beside the front door if the side is not reachable. When the set-out draw succeeds, the container owner moves them to the curb before 07:00 on collection day. The bridge leaves them at the house. After pickup the volume returns to 0, and anything that was not in a box or bag stays.

### Empties

Empties come from recorded parties. `party-system` and `house-party-configuration` will supply the place, guests, start and end. Until then, the bridge gives a house a party on a Friday or Saturday in `classes` with a chance of 8, and on a Thursday with a chance of 3. There is none in other phases. Guests number `8 + hash % 25`, from 8 to 32, and the party ends at 01:30.

Leave `clamp(round(0.75 × guests), 6, 48)` containers outdoors. Draws below 70 are cans and the rest are bottles. Place 40% within 1.5 m of the door, 45% on the lawn within 5 m and 15% beside the couch, or on the lawn if there is no couch. Near the door, use the sill, 0.083 m high and 0.289 m deep, and the ground beside the walk. Today's houses have no porch, step or rail. Half the cans are crushed. Keep 0.60 m between any container and the public sidewalk. `street-litter` owns what lies beyond the lot.

Residents clear them from the day after the party.

| Band | What goes | 6 left | 18 left | 48 left |
|---|---|---|---|---|
| Tidy | All by 14:00 | 0 | 0 | 0 |
| Ordinary | Half, rounded up, at 16:00, and the rest at 16:00 the next day | 3, then 0 | 9, then 0 | 24, then 0 |
| Neglected | A quarter of the first count, rounded up, at 16:00 on each of four days | 4, 2, 0 | 13, 8, 3, 0 | 36, 24, 12, 0 |

A second party adds its containers, up to 48 on the lot. At the cap, the oldest go first into the recycling volume.

When the lot is unseen, apply the result at the set time. While the player is within 40 m and can see the lot, hold the change and apply it when the lot is next unseen. Nothing vanishes in view. No resident can do this work until residents live in these houses and `daily-routine-planner` is built. Then one who is home may clear the lot in view.

Cleared containers go into 24-packs stacked by the back or side door, for the deposit. Show `min(4, floor(count ÷ 24))` cases, each 0.41 × 0.27 × 0.25 m. A full case is worth 24 × $0.10 = $2.40. When at least 48 are stored, they leave for the shop on the next Saturday at 13:00, under the same unseen rule. Tidy and Ordinary houses do this every time, and Neglected houses when a draw is below 40. No code pays a refund today. The `deposit` call in the inventory journal only puts an item in a bin.

### Couches

A successful couch draw picks a home model from `sofas-and-armchairs`: `woodarm-three`, `floral-three`, `floral-two` or `futon-metal`, 25% each. Its wear is Worn for draws 0 to 49 and Hand-me-down otherwise. It is a real item with an owner in the inventory, moved outside and never copied. If the house already has a couch of that kind, move that one.

The sofa item is not built, and the present `sofa-grey` is baked into room geometry. Until the sofa item exists, milestone 3 builds a separate stand-in from the same 1.63 × 0.852 m shape and registers one inventory item for each couch, under a stable ID of house and lease. Taking the couch in moves that item to an indoor anchor and hides it.

It comes out on day `hash % 14` after the first day of classes in the lease's first term, so between day 0 and day 13. It stays until an order, a move-out, a theft or damage removes it. A Tidy house takes it in on the first day when the coming night is below 0 °C. `forecast()` in the weather service reports only storms, so take the lowest `at(t).celsius` at each hour of the next 24.

Try these places in order, using `fit` from the furniture contract.

1. On a porch, with its back to the house wall and 0.05 m clear of it.
2. On the porch, side on to the street, at the end away from the door.
3. On the ground against the front wall, under a window.
4. On the lawn within 3 m of the front wall, facing the street.

Places 1 and 2 cannot apply until `porches-steps-and-stoops` builds a porch. Window trim stands out about 0.13 m, so a couch that reaches it must clear the trim and not only the wall. Tilt the couch to the ground so that all its feet touch.

Keep a path 0.90 m wide from the front walk to the door, and the whole door swing plus 0.10 m clear. No bridge house has a working door today, so reserve a swing of the door's full width. The back must not rise above the window sill by more than 0.20 m. Stay on the lot. If nothing fits, the house has no couch outside, and the audit records why.

A couch weighs more than the 20 kg that inventory lets one person carry in total, so one person can only push it. Walking applies no push to a physics body today, so milestone 3 must supply it. Rain, snow and drying come from the weather layer. Sitting and marks come from the sofa owner.

If `bylaw-enforcement` issues an order, Tidy and Ordinary tenants take the couch in by 12:00 on the day before the compliance date. Neglected tenants do so when a draw is below 50. Otherwise the enforcement owner decides what happens after the date.

### Bikes

Show the residents' real bikes. The bridge gives each resident a bike when a draw is below 30. Put at most four at the front and the rest at the back or indoors. With one in the space a bike needs 1.80 × 0.60 m.

Lock bikes to a railing post first, one on each side of every 1.80 m of rail, with the frame triangle against a post. No bridge house has a railing until `porches-steps-and-stoops` is built, so today every bike leans. `src/cycle-parking.ts` fits bikes only to surveyed racks, so milestone 3 must write the fit to a rail and to a house wall. If there is no free post, lean the bike on the side wall with the lock through its own rear wheel and frame. Never invent a railing. Keep the 0.90 m path clear, as for the couch.

Bikes leave and return with their riders once riders have routines. Until then they stay put. In `between`, the bikes of absent residents stay when a draw is below 33. The lock kinds are a U-lock for draws 0 to 69, a cable for 70 to 94 and none above, passed to `bike-locks-and-theft` when it exists. An abandoned bike has no front wheel, two flat or missing parts and rust on the chain. It stays locked through every term and only a cut lock or an order removes it.

### Notices

Text is part of the object. `sign-face-generator` draws only the faces already in its `catalogue.json`, so it cannot print a new date or name. Milestone 4 supplies a small printer that draws these notices on a canvas texture and keeps the text as data. Letter paper is 216 × 279 mm. Names come from the recorded owner. Until there is one, print "Property manager". The directory in `phone-network-and-numbers` has no landlord. Print a number only when it gives one, and otherwise print "Contact the office". Use an invented licence number. Never copy a real holder, number or address from the city's public licence layer.

| Notice | Where | When |
|---|---|---|
| Notice of entry | Taped to the front door, or the bedroom door of a lodging house, centre 1.50 m above the ground or floor in front of the door | When the owner books a visit. Until that exists, a chance of 2 per house each Monday. |
| Licence copy and handbook | Hall wall, 1.50 m high | Always in a licensed Kitchener lodging house. In Waterloo, the licence copy alone with a chance of 35, which is chosen. |
| House rules and collection days | Kitchen wall or fridge | Every house with rooms let separately. The days come from `garbage-collection`. |
| Rooms for rent | Lawn sign 0.60 × 0.45 m, top at 0.90 m, or a 279 × 432 mm window sign | When the housing registry lists a room. Until then, 1 November to 31 March with a chance of 15. |
| Property order | Beside the front door, 1.50 m high | Only when bylaw enforcement issues one. |

Today's painted doors have a glazed panel centred 1.58 m up, with bars that stand out about 0.20 m from the wall plane. Hang the paper 0.205 m out, in front of the bars, so that it does not cut through them.

A bridge notice of entry goes up on Monday at 10:00 for Wednesday, from 13:00 to 15:00. That gives 51 hours, more than the 24 required. It reads "Notice of entry", the unit, the date and hours, one reason from "furnace inspection", "smoke alarm check" or "repair", the owner's name and the contact line. It comes down after 18:00 that Wednesday, once the lot is unseen. Print a booked visit as the owner wrote it, even if it gives less than 24 hours. The rules owner decides whether it is lawful.

A property order names the lot maintenance rule, the item, the issue date and the date by which work must be done. All paper fades, and wets through from the weather layer. After 10 game minutes at a wetness of 0.8 or more, timed by this item, the tape lets go of one corner.

### Worn carpets

Wear applies to the carpet that `interior-layout-generator` and `room-furnishing-generator` place in halls, stairs and bedrooms. It adds none of its own. Neither is built and the bridge houses have no interior, so until then this wear and the indoor notices show only in the capture hall. Wear w is `min(1, years × residents ÷ 40)`, where years is the carpet's age. Five people for 4 years give 0.50. If the age is unknown, use 2 years for Tidy, 6 for Ordinary and 10 for Neglected.

- Paths run between door centres and along the middle of stairs. They are 0.55 m wide, with a 0.15 m soft edge on both sides.
- Pile height is 9 mm minus 6 mm × w on the path. Off the path it loses a quarter as much.
- On the path the colour moves 35% × w toward grey-brown.
- Stains number `floor(6 × w)` per room, from 0 to 6, and each party adds one, up to 12.
- From w = 0.60 the threshold seam frays by 20 mm and has a strip of tape. From w = 0.90 the backing shows on stair edges in patches up to 60 mm wide.

The carpet does not trip anyone. When the owner replaces it, age and stains return to 0.

## States and edge cases

- **Loading.** A house is `waiting`, `ready`, `failed` or `retired`. Publish all objects of one kind together. A house without its dressing is still a complete house.
- **Failure.** If a model or texture fails, leave out that kind only, log its name once and try again after 5, 20 and 60 seconds. Never show a blank poster, a white sign or a plain box. The state, counts and cases still advance. Catch these errors here: in the feature host an error from `setup` stops every feature and the map, and one from `update` releases this item and its dependents. So `setup` only creates the service, and models load afterwards.
- **Late results.** Each load carries the house revision and host generation. Drop a result that does not match both and release what it loaded.
- **Leaving and returning.** Work out the state from the records and current time. Skipping 30 days gives the same counts as playing through them, except for objects a person moved.
- **Save and restart.** Save only differences. `save-state` writes JSON text, so a row is a short array: the house ID, 20 hexadecimal digits for 80 flags (48 empties, 28 recycling pieces and 4 coverings), revision, last change and carpet state. That is about 54 characters, or 27,648 for the chosen limit of 512 changed houses. Milestone 1 must measure the real size. Inventory saves moved objects, couches and bikes. If `accepts` returns false, the store marks the whole record corrupt and never writes to it again. So `accepts` checks only the outer shape, and the item then drops a bad row and keeps the rest.
- **Full save.** At 512 changed houses, clear the row with the oldest change whose pieces have all been cleared anyway. If there is none, keep new changes for this session and log it.
- **People and small objects.** An empty can weighs 15 g, as in the food catalogue, and a bottle a chosen 0.20 kg. A walker is not slowed, so keep these pieces out of `Physics.blocked`. An ordinary step kicks nothing today. Milestone 2 must detect the foot contact, register the piece with the physics service and call `launch` or `impulseAt`. The piece takes the contact speed, held to 4 m/s. A crushed can slides and a whole one rolls. Bodies need a registered material and are refused if they start more than 20 mm inside another. A bottle that hits a hard surface faster than 3 m/s goes to `breakage-and-debris`, and stays whole until that is built.
- **Picking up.** World pickup in `held-props-and-grips` covers only the phone, dropped orders and the pack. Milestone 2 adds a `KeyE` action through `interaction-arbitration`, with an inventory commit.
- **People and large objects.** The couch, bikes and boxes stop a person. They must be added to both walking collision and the physics service. A push below the friction limit moves nothing. A tipped box spills its heap once. A running fall onto the couch or a bike goes to the ragdoll owner.
- **Vehicles.** A tire flattens a can and breaks a bottle, with no change to the car's speed. A car pushes the couch and boxes with an equal and opposite impulse on the car.
- **Fire, theft and cutting.** Each object keeps its owner, so fire, theft and lock items can act on it directly when they are built.
- **Two actors, one object.** Inventory has no reservations. Each commit names the revisions it expects from `preview`, so the second is refused as `stale` and changes nothing. Fetch new revisions before a retry or batch.
- **Slow listeners.** Inventory calls listeners inside the commit and refuses a new commit from one. This item's listener only queues the ID for the next update.
- **Eviction, fire or demolition.** Retire the dressing when the building's use ends. Leave loose objects where they lie.
- **Lease change.** Clear coverings, couch and notices at the lease end. Pass the couch and bags to `move-in-move-out-season` if it is running, and otherwise return the couch indoors. New draws start on the new lease date.
- **Empty house.** With 0 residents present for a whole phase, add nothing. Flags and foil stay. Today's painted lights ignore who is home, so lights stay off only once a room owner controls them.
- **Date changes.** Schedules use local civil time. On the night the clocks change, 01:30 may come twice, so use the first.
- **Snow.** Cans under more than 0.12 m of snow are hidden by it and come back when it melts. Do not clear them while they are covered.
- **Paused time.** Nothing changes, and motions stop.
- **318 and 308 Lester.** Never dress these from the bridge. A new owner of the household data decides.

## Interfaces

Put code in `src/things/student-rental-dressing/`, Blender recipes, checks and the audit in `tools/things/student-rental-dressing/`, and exports in `public/assets/things/student-rental-dressing/`. Use one `thing.ts` with world scope and save version 1. In `requires`, list only items that are installed, because a missing or circular one stops the host at startup. The host's `get` works only for IDs in that list, so each milestone adds an owner in the change that first uses it.

### Service

Export `StudentDressing` with these calls. Reads return immutable snapshots.

- `house(id)` returns the band, residents, people present, litres, counts by kind, windows, couch, bikes, notices, carpets, state, reasons and revision, or undefined.
- `near(rect)` lists dressed houses in a rectangle.
- `clear(request)` takes a producer, serial, house, kinds and minute. It returns done, repeated or refused. Repeating a serial returns the first result. An unknown kind or house is refused with a reason, never ignored. Clean-ups, orders and move-outs use it.
- `addParty(record)` takes the party ID, building, guests and end. The same ID counts once.
- `post(record)` and `unpost(id)` place and remove a notice. An unknown notice kind is refused.
- `subscribe(filter, listener)` reports `ready`, `failed`, `changed` and `retired` and returns an unsubscribe function. Events are queued and sent in the next update, so a slow listener cannot hold up a commit.

### What this item reads

| Owner | Calls used | Until it is installed |
|---|---|---|
| `student-lodging-houses` | `studentHouse(building)`, bedrooms and entrances | The bridge list |
| `property-condition-and-wear` | `upkeep(property, minute)` and its change event | The bridge value |
| `furniture-asset-contract` | `fit(definition, pose, context)` and `bind(definition, placement, providers)` for the couch, cases and boxes | A local rectangle test against walls, the door swing and the path |
| `sofas-and-armchairs` | `create(id, options)`, `spec(id)`, `subscribe` | A stand-in built from the 1.63 m `sofa-grey` shape in `src/furniture.ts` |
| `game-clock` | `now()`, `at(t, id)`, `calendar(id, first, last)`, `registerSchedule(owner, id, rules)` and `subscribe(owner, fn)` | Installed |
| `inventory-and-ownership` | `register(source, revision, …)` with each revision exactly one above the last, `preview`, `commit`, `at(anchor)`, `subscribe` | Installed |
| `residential-window-family` | `paneSurfaces(key)`, removable layers through `applyWindow(key, revision, patch)` | The pane sizes worked out below |
| `residential-lot-layout` | `query(rect)`, free areas, walks and drives | A strip 5 m deep in front of the front wall, with the walks in `campus.json` |
| `housing-registry` and `building-occupancy-registry` | `licence`, `occupants`, leases and vacancies | The bridge draws |
| `bicycle-family` | The resident's bike | The parked bike in the `racks.glb` file used by `src/cycle-parking.ts` |
| `physics-and-ragdoll`, `held-props-and-grips`, `interaction-arbitration` | Loose bodies, the hand, and the pickup action | Installed, but the kick, push and pickup rules are new work here |
| `food-and-drink-items` | The `short` and `tall` can forms and labels | Installed, but this item must model the beer bottle |
| Weather, wind, materials, surface wetness, night light, detail and streaming | Their published services | Installed |

Register each can and bottle with the inventory only when someone first touches it, because the inventory journal keeps every commit and replays it on load. Until then it is a row in this item's state with a stable ID of house, party and index, so taking one can never create two.

### What others get

None of these is built. The list says what each will call.

- `move-in-move-out-season` calls `house(id)` for the couch, bags, cases and coverings, then `clear` with its own serial.
- `job-recycling-collector` takes empties through inventory. The deposit belongs to the shop that accepts them.
- `bylaw-enforcement` reads the couch, bags and loose pieces, and posts its order here.
- `house-party-configuration` calls `addParty`.
- `window-life` and `window-light-at-night` read the coverings and their light values.
- `soft-furnishings` can supply better flag and foil cloth under the same window record. Only one of the two draws it.
- `street-litter` receives any can that leaves the lot.

### Existing code

- **Keep** `homeFacade`, `homeEntries` and `clearSpans` in `src/city-homes.ts`, and the random draws in them. This item reads their results. It changes no wall, door or window.
- **Keep** `partyNight` and the kitchen party in `src/home-life.ts`, which concern Ryan and Siegfried Halls only.
- **Keep** `src/yard-life.ts`. When a mower or car washer is active, skip empties within 1.5 m of its path at that yard. Of its homes, only 219955608 is in the bridge list.
- **Share** the Canada and Ontario patterns in `src/west-flags.ts`. Its `dye(pattern, u, v)` function is private, with Canada as pattern 1 and Ontario as 4. Export it without changing any colour or shape. `tests/wind-field.test.mjs` covers this file.
- **Keep** the Student Life Centre boards in `src/things/feature-modules/notices/index.ts`, and `homeDoors` in `src/things/exterior-door-family/index.ts`, which opens doors only where a building owner supplies the opening.
- **Change** the night window material only to add the capture control.
- **Delete** nothing. Remove the bridge list and draws in the change that first connects `student-lodging-houses`.

Today's window glass is a painted part of the wall face, so nothing can hang behind it. The bridge draws the covering on an opaque surface 6 mm in front of the pane, with the glass reflection added over it. Remove that when `residential-window-family` supplies a real pane.

## Coverage

The final milestone covers every house that `student-lodging-houses` reports in both cities. It cannot start until that item is installed. Until then the bridge list keeps milestones 1 to 4 reachable in the game. The installed map spans −1,455 to 1,571 m east and −1,411 to 1,467 m south. It holds Northdale and the streets by Laurier. Lakeshore and the Doon streets arrive with wider map data and use the same rules. Purpose-built boxy rentals use the same windows and notices, but only units with their own outside door get a couch, bikes and empties.

The audit prints one row per student house: ID, city, band, residents, every draw, the place chosen for each object and the reason for each absence. It fails if a reported house in either city has no row, if an object leaves its lot, or if any path or door is blocked.

### Test house

The outdoor checks use footprint 219956331, mapped as 326 Lester Street. The forced dressing says nothing about the real house. A script read these values from `campus.json` and `ground.bin`.

| Measure | Value |
|---|---|
| Front wall | (422.12, −774.19) to (427.18, −763.70), 11.65 m |
| Direction out of the wall | (−0.901, 0.434) |
| Door centre | (424.85, −768.54), 6.27 m along the wall, 1.148 m wide |
| Base, and ground just outside the door | 10.75 and 10.87 m |
| Wall height | 6.75 − 3.73 = 3.02 m |
| Left window, seen from the street | Centre (423.29, −771.77), 2.457 m wide |
| Right window | Centre (426.21, −765.72), 2.051 m wide |

The windows follow `src/city-homes.ts`. The spans beside the door are 5.377 and 4.487 m, and each holds one window, 0.457 of the span. The floor is 0.336 m above the base and the storey is 2.684 m. The glass is 0.473 × 2.684 = 1.270 m high, centred at 1.866 m, with its bottom at 1.231 m above the base.

The forced couch is 2.00 m wide and 0.85 m deep, centred under the left window. It spans 1.69 to 3.69 m along the wall, 2.01 m clear of the door opening. Its centre is 0.05 + 0.425 = 0.475 m out, at (422.86, −771.56). The ground there is about 10.80 m, or 0.05 m above the base, so its top is 0.05 + 0.82 = 0.87 m above the base. The stand-in is about 0.93 m high, so its top is at 0.98 m. Both are below the glass. The ground rises about 0.05 m along the couch's length, so it must tilt.

## Art direction

The objects should look used and placed by a person, without even spacing or a comic amount of mess. Give every can, box and flag its own turn and small tilt from the draw.

| Object | Triangles, near | Middle | Far |
|---|---:|---:|---:|
| Can or bottle | 84 | 24 | 8 |
| Recycling piece | 100 | 32 | 8 |
| Flag, foil, poster or notes | 480 | 120 | 12 |
| Notice | 12 | 12 | 2 |
| 24-pack | 44 | 12 | 2 |

- **Materials.** Cans are printed metal with invented labels, bottles are brown glass, and the blue box is scuffed plastic with a faded recycling symbol. Foil is bright at the creases and dull where it is pressed flat. Flags are thin polyester with visible stitching and light coming through. Use the material library for each.
- **Labels.** Reuse the invented LAGER, DARK, CIDER and PALE labels from `src/things/food-and-drink-items/catalogue.ts` and add two soft drinks. No real brand, team, university crest or copied poster.
- **Weather.** Outdoor cloth and foil corners move with the wind service. Coverings behind glass do not. Snow lies on the couch, bike seats and boxes.
- **Sound.** Cans, bottles and paper use `material-impact-sounds` when it is built. Until then they are silent.
- **Assets.** Build every model from a reproducible Blender script and export it as GLB.

### Cost

All limits and distances here are chosen, not timed. Milestone 1 must first measure frame time, draws and memory without this item, then register its cost with `registerCost` in `performance-budget`. If the measured budget is smaller, lower these limits.

On the laptop a house uses the near models within 25 m, the middle ones to 60 m and the far ones to 180 m. On the phone the limits are 12, 25 and 120 m. A can 0.122 m tall is 4.1 pixels at 25 m, 1.7 at 60 m and 0.6 at 180 m on a 900-pixel screen with a 56 degree lens.

The fullest house has 48 empties, 28 recycling pieces, 4 coverings, 4 notices and 4 cases.

- Near: 48 × 84 + 28 × 100 + 4 × 480 + 4 × 12 + 4 × 44 = 8,976.
- Middle: 48 × 24 + 28 × 32 + 4 × 120 + 4 × 12 + 4 × 12 = 2,624.
- Far: 76 × 8 + 4 × 12 + 4 × 2 + 4 × 2 = 672.

A script sampled the centre lines of the six bridge streets every metre. The largest numbers of houses within 25, 60 and 180 m are 6, 15 and 31. With all of them full, the laptop draws 6 × 8,976 + 9 × 2,624 + 16 × 672 = 88,224 triangles. Coverings stay visible to 1,250 m, the camera's far limit, where a flag 0.91 m high is 0.6 of a pixel. For all 88 houses they add at most 88 × 48 = 4,224, for 92,448 of the 100,000 allowed.

On the phone allow 2 houses near, 4 in the middle and 20 far, or 46,112 of 50,000 with the coverings. If more houses qualify, move the furthest to the next level first.

Allow 9 colour batches and 10 shadow draws on the laptop, 19 of 32. The phone has 9 and 5, or 14 of 16. Two 2,048-pixel maps at 1 byte per texel with mip levels use 2 × 4 × 1.333 = 10.7 MiB. Printed notices share one uncompressed 1,024 × 512 canvas, which adds 2 × 1.333 = 2.7 MiB, for 13.4 of the 16 allowed. It holds the eight nearest papers at 198 × 256 pixels, and further ones show grey lines instead of text. Couches, bikes and boxes count toward their own items. State updates run only at scheduled times, at most 8 houses a frame and under 0.5 ms.

## Milestones

```json
[
  {
    "title": "House state, draws and window coverings",
    "goal": "Add the StudentDressing service, the adapters and bridge list, saved differences, the capture adapter and a capture control for painted window light. Put flags, foil, posters and sticky notes in the windows of the bridge houses with their day and night looks."
  },
  {
    "title": "Overflowing recycling and empties",
    "goal": "Fill blue boxes by household and collection, spill what does not fit, and leave cans and bottles after parties. Clear them by upkeep, keep deposit cases, and supply the kick and pickup rules so that the player can kick or take a piece."
  },
  {
    "title": "Couches and chained bikes outdoors",
    "goal": "Place couches as single inventory items by the front wall or on the lawn, and bikes on side walls, with porch and railing places ready for when those are built. Keep every door and path clear, and handle orders, weather, pushing and removal."
  },
  {
    "title": "Notices and worn carpets",
    "goal": "Build the notice printer and post notices of entry, licence copies, house rules, rental signs and property orders. Wear carpets by age, people and paths, shown in a capture hall until houses have rooms."
  },
  {
    "title": "Every student house on the map",
    "goal": "Once student-lodging-houses is installed, connect every house that it reports in Waterloo and Kitchener, remove the bridge, run the full audit, and meet the triangle, draw, memory and detail limits on laptop and phone."
  }
]
```

## Acceptance checks

### Common setup

These checks were worked out from the code and map data. None has been run.

Milestone 1 supplies `tools/things/student-rental-dressing/check.mjs --case N --out DIR`, which runs capture harness cases. Only the harness exists today. Each case has a unique `id` and uses `version: 1`, `device: desktop`, `viewport: [1440, 900]`, `when: 2026-10-06T13:00:00-04:00` (a Tuesday), `sky: Clear` and `seed: 37` unless it says otherwise. It waits on `game`, `fonts`, `terrain`, `pose` and `student-rental-dressing/settled`, and a wait fails after 90 seconds. Cases last 120 ticks at 60 ticks a second, with a still at the last tick. A case that holds a key releases it before its last tick, and a wide view is listed under `cameras`.

Game time stays pinned at `when`, so no schedule fires during a case. Use one case for each time, or a Node test that moves a clock from `createClock` with `skip`. A page reload ends the case with an error, so `restart` calls `walk.things.flush()`, `stop()` and `restart()` on the same page. A failed request also ends it, so `failAt` throws inside this item's loader.

Player poses are metres east, metres south, yaw and pitch. Yaw 0 faces north, positive yaw turns west and positive pitch looks down, both in radians. A wide view is a fixed camera at (east, height, south) with a 56 degree lens. Walking speed is 1.93 m/s. The tolerance is 0.02 m unless stated.

- **Front pose**: 415.84, −764.20, yaw −1.122, pitch 0.05. It is 10 m from the door of the test house, on ground at 10.64 m.
- **Near pose**: 419.45, −765.93, yaw −1.122, pitch 0.15. It is 6 m from the door, on ground at 10.78 m.
- **Wide camera**: (408.63, 16.25, −760.73), yaw −1.122, pitch 0.232, 18 m from the door.

The adapter's `prepare` accepts `houses`, `band`, `residents`, `force`, `party`, `lastPickup`, `missed`, `order`, `rail`, `hall`, `detail`, `failAt`, `restart`, `clear`, `lit` and `off`. The case passes them under the `student-rental-dressing` fixture key. `force` sets any draw. `lit` forces named panes lit or dark, from a stated tick if one is given. `clear` sends a clear request at a stated tick. `restart` names the tick at which to restart the features. After a restart the adapter applies its fixture again but never the saved differences, which must come from `save-state`. `rail` builds a 1.80 m steel test rail and `hall` an open-topped hall with three carpeted steps at the far end. Both exist only in captures. An unknown field is an error. `observe` returns finite JSON with no undefined value: `house(id)`, the measured parts, their positions and the event list.

Each milestone delivers the parts of the adapter that its own checks use. If a tree or car blocks a pose, correct the pose before judging.

### Milestone 1

1. Milestone 1, normal view. At the front pose, force a Canada flag in the left window and foil in the right. Both are upright and inside the glass. The flag is 1.52 × 0.91 m, which is 62% of the 2.457 m pane. The foil has 8 strips and covers the whole 2.051 × 1.270 m pane. With `off`, the same view matches the game without this item, with no changed pixel.

2. Milestone 1, wide view at night. Use the wide camera at 2026-10-06T22:00:00-04:00, with the flag and foil of check 1 and both panes forced lit through `lit`. Repeat with both panes dark, and then lit and dark with no coverings. Measure average linear brightness inside each pane and subtract the matching dark run. The covered result divided by the uncovered one is 0.25 ± 0.05 for the flag and 0.02 ± 0.02 for the foil. With the coverings on, changing `lit` to dark at tick 60 brings each pane to its dark run's brightness at the next rendered frame.

3. Milestone 1, edge cases in the draws. In a Node test on one Neglected house, window draws of 9, 10, 18, 19, 28 and 29 give flag, foil, foil, poster or notes, poster or notes, and none. Upkeep of 70, 69, 40 and 39 gives Tidy, Ordinary, Ordinary and Neglected. Panes of 0.30, 0.58 and 2.051 m need 1, 2 and 8 strips. "HI" returns 28 notes, 0.716 × 0.556 m. Two runs give identical output, and a new lease key changes the draws.

4. Milestone 1, failure and restart. At the front pose set `failAt` to the flag texture. The house stays complete, the foil still appears, one logged warning names the flag, no page error occurs, and no white sheet shows. Every other feature still runs. In a second case without `failAt`, call `clear` for the foil at tick 60 and set `restart` to 90, with 240 ticks in all. After the restart the foil is still gone and the flag is present. In a Node test, a save with one bad row loads the other rows, and `clear` with an unknown kind is refused.

### Milestone 2

5. Milestone 2, normal view the morning after. At the near pose set `when: 2026-10-04T08:00:00-04:00`, a Sunday, with a forced `party` of 24 that ended at 01:30 that day. Require round(0.75 × 24) = 18 containers, all on the lot, with at least one within 1.5 m of the door and one in the grass. None floats or sinks more than 0.005 m, and none is within 0.60 m of the public sidewalk.

6. Milestone 2, clearing by band. In a Node test, use the party of check 5, a clock from `createClock` and a lot marked unseen. Skip to 16:01 on Sunday, Monday, Tuesday and Wednesday, 4 to 7 October. Tidy gives 0, 0, 0, 0. Ordinary gives 9, 0, 0, 0. Neglected gives 13, 8, 3, 0. Skip straight to Wednesday in a second run and require the same final counts and the same number of stored empties. In a third run mark the lot seen until Monday at 17:00 and require 18 until then.

7. Milestone 2, wide view of recycling. Use the wide camera at `when: 2026-10-08T13:00:00-04:00`, with 5 residents and `lastPickup` 28 days earlier with one missed. All 28 days from 10 September fall in classes, so everyone counts as home. There are 3 boxes holding 249 litres, 420 litres in all, 171 over, 28 loose pieces and 0 bags. With 6 residents there are 28 pieces and 1 bag. With 5 residents at 14 days, 210 litres leaves nothing loose.

8. Milestone 2, edge case on touch. Start at the near pose with 48 forced containers. Hold `KeyW` from tick 60 to 230 of 300. That is at most 5.47 m, short of the wall. The player's path and speed match a run with no containers within 0.01 m. Every touched can moves and none passes 4 m/s. In a second case force one can within reach, press `KeyE`, and restart 60 ticks later. Require 47 on the lot and one in hand. In a Node test, two actors prepare commits for the same can from the same `preview`. The first succeeds and the second is refused as `stale`.

### Milestone 3

9. Milestone 3, normal view of the couch. At the front pose force `woodarm-three` outside. Use the 1.63 m stand-in until the sofa item is installed. The couch stands at (422.86, −771.56) with its back 0.05 m from the wall, under the left window, facing the street. It tilts with the ground, and all feet touch within 0.03 m.

10. Milestone 3, path to the door. From the near pose hold `KeyW` from tick 60 to 300 of 360, enough for 7.72 m, with the couch, 2 bikes and 3 boxes present. The player reaches the closed door without sliding round an object and stops within 0.02 m of the place reached with `off`. The measured path is at least 0.90 m wide and the reserved swing, 1.148 m plus 0.10 m, is clear. The door itself cannot open today.

11. Milestone 3, wide view of bikes. Use the wide camera with `rail` beside the door sill, 4 bikes and one abandoned. Two bikes stand on the rail, one on each side, with the lock around both a post and the frame. The others lean on the side wall with the lock through the rear wheel and frame. The abandoned bike has no front wheel. Without `rail`, all lean and no rail appears.

12. Milestone 3, edge cases. In a Node test, use the `order` fixture with a compliance date of 2026-10-20, an Ordinary band and an unseen lot. Skip the clock to noon on 18 October, when the couch is outside, and to 12:01 on 19 October, when it is inside. There is one inventory item throughout. Next, set the front free strip to 0.60 m deep and require no couch and a reason of `no room`. Then capture a push. Start at 421.06, −770.69, yaw −1.122, pitch 0.15, on ground at 10.80 m and 2.0 m from the couch's centre. Hold `KeyW` from tick 60 to 180 of 240. The player stops at the couch, the couch does not enter the wall, and the couch and player never overlap by more than 0.01 m.

### Milestone 4

13. Milestone 4, normal view of a notice. Stand at 423.95, −768.11, yaw −1.122, pitch 0.05, which is 1.0 m from the door. Force the Monday draw and set `when: 2026-10-05T12:00:00-04:00`. The paper is 216 × 279 mm, centred 1.50 m above the ground at the door, and no door bar cuts through it. The date reads Wednesday, October 7, from 1:00 to 3:00 p.m., and every line can be read in the still. In a Node test the notice is present at 17:59 on Wednesday, still present at 18:01 while the lot is seen, and gone at 18:01 when it is unseen.

14. Milestone 4, wide view of a worn hall. Build `hall` centred at 415.84, −764.20, with a level floor at 10.90 m, 1.20 m wide and 6.0 m long, parallel to the test house's front wall and with a door at each end. Put the player at the near pose, outside it. Use a fixed camera 3 m above the floor at the north end, at (414.54, 13.90, −766.90), yaw −2.692, pitch 0.50. Use one case each for carpets 0, 4 and 8 years old, with 5 residents. Wear is 0, 0.50 and 1.00. Path pile is 9, 6 and 3 mm, and stains are 0, 3 and 6. The path is 0.55 m wide with soft edges, and the carpet by the walls stays thicker.

15. Milestone 4, edge cases. In the same hall set wear to 0.59, 0.60, 0.89 and 0.90. The seam frays only from 0.60 and the stair backing shows only from 0.90. In a Node test with made-up house records, a licensed lodging house marked Kitchener posts its licence and handbook in all of 100 forced draws, and a Waterloo house posts its licence for draws 0 to 34 only. An unknown notice kind is refused. No printed text contains an unfilled field, a real licence number or a real phone number.

### Milestone 5

16. Milestone 5, normal walk. Start on the east sidewalk of Hazel Street at 1014.99, −792.21, yaw −2.65, pitch 0.05. Hold `KeyW` from tick 60 to 1,260 of 1,320, with video. The path is at most 38.6 m and ends near (1033.2, −758.2). In the map data it stays within 0.24 m of the middle of the sidewalk and meets no tree, prop, parked car or building. No object appears, disappears or changes level visibly while in view. Not all neighbouring houses are dressed alike.

17. Milestone 5, wide view of the street. Put a fixed camera at (1000, 22, −810), yaw −2.651, pitch 0.25, looking down Hazel Street. Use three cases: Sunday 4 October at 08:00, Tuesday 6 October at 13:00 and Wednesday 14 October at 13:00, in reading week. Force a party of 24 on Saturday 3 October at three Hazel Street houses that are in view, since the draws alone may give none. Sunday has the most empties. Reading week has no container from a party that week, and every flag from Tuesday is still up.

18. Milestone 5, full audit. Run `audit.mjs` over every house that `student-lodging-houses` reports. Until that item exists, milestones 1 to 4 run it over the 87 bridge houses. Each has one row, and there are 0 objects off a lot, 0 blocked doors, 0 paths under 0.90 m, 0 missing houses and, at milestone 5, 0 bridge records. Report houses by city, band and object. Confirm that 318 and 308 Lester Street are unchanged unless their owner reports them.

19. Milestone 5, edge case for a new lease. In a Node test, give the test house a made-up lease that ends on 30 April 2027 and another that starts on 1 September 2027, and skip the clock between them. In May nothing new appears, because nobody lives there. On 1 September all lease draws use the new key. The old couch exists once, either at its indoor anchor or with the move-out owner. Repeat, saving on 1 May and loading that record into a new service. Then capture the test house on 1 May with `restart` at tick 60 and require the same state before and after.

20. Milestone 5, detail comparison. At the test house force the fullest state and render near against middle models from 25 m, and middle against far from 60 m. Put fixed cameras on the door line, 1.6 m above the ground, at (402.33, 11.95, −757.69) and (370.79, 11.06, −742.50). No building stands on that line within 100 m. Count pixels that differ by more than 8 of 255 in any channel. They may be at most 0.10% of the frame, and no cluster may exceed 12 joined pixels. On the phone compare at 12 and 25 m. At 180 m, where loose pieces stop being drawn, compare far pieces against none. A tower 71 m high blocks the door line at that distance, so place that camera at (334.75, 160.75, −725.14), yaw −1.122, pitch 0.983, which is 100 m out and 150 m up.

21. Milestone 5, performance. Put the player at 1014.99, −792.21 with every house forced full, and turn a fixed camera there, 1.6 m above the ground, through 360 degrees in 1,200 ticks with an angle `track`. Compare with an `off` run. This item adds at most 100,000 triangles and 32 draws on the laptop. On the phone it adds at most 50,000 triangles, 16 draws and 16 MiB of textures. The whole game meets the frame limits that `performance-budget` has measured on both reference devices. A separate browser script skips the clock over midnight, because captures pin the time, and state work stays under 0.5 ms a frame. That script also moves the player away and back ten times, and memory returns to within 1 MiB of the first visit.

## Out of scope

- House, rooms, locks and parking: `student-lodging-houses`. Paint, roofs, lawns and boarded windows: `property-condition-and-wear`.
- Porches and railings: `porches-steps-and-stoops`. Ordinary curtains: `soft-furnishings`. Indoor posters: `wall-decor-and-personal-items`.
- Trucks, carts and collection days: `garbage-collection` and `curbside-collection-containers`.
- Parties and the indoor mess: `party-system` and `house-party-configuration`. The March crowd on Ezra Avenue: `event-st-patricks-ezra`.
- Curb piles in late April and August: `move-in-move-out-season`.
- Fines and inspections: `bylaw-enforcement`. Landlord behaviour: `strand-landlord`.
- Bike riding, locks and theft: `bicycle-family` and `bike-locks-and-theft`.
- Holiday lights: `seasonal-home-decorations`.
