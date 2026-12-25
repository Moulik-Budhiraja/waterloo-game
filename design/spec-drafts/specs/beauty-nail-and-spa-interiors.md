# Nail, beauty, massage and tattoo studios

## Summary

This item fits out every nail salon, lash bar, skin and laser clinic, massage clinic, day spa, tanning salon and tattoo studio in Waterloo and Kitchener. Every studio keeps an appointment book with its own practitioners, regular clients, walk-ins, late arrivals and empty hours, and the people in the chairs come from that book. Pedi N Nails and Skin 101 Medical Spa, the two studios already in the game, keep their shells and counters and are rebuilt inside. The list holds 113 studios found on 24 December 2026. Only six stand in buildings on today's map, so the others are fitted out as the map gains their units.

## References

I opened all web sources on 24 December 2026. Dates in brackets are those of pages or photos.

**Studios**

- [OpenStreetMap](https://www.openstreetmap.org/), extract of 24 December 2026 for Waterloo (relation 2062154) and Kitchener (relation 2062153). Shops tagged `beauty`, `massage` or `tattoo` number 45 in Waterloo (36, 7 and 2) and 70 in Kitchener (51, 11 and 8). The total is 115.
- [OpenStreetMap wiki, Key:beauty](https://wiki.openstreetmap.org/wiki/Key:beauty) (edited 11 May 2026) defines the service tags.
- Kitchener Business Directory, edited 29 January 2026, lists several studios missing from OpenStreetMap, such as tattoo studios at 326 King Street West and 24 Charles Street West.

**Rooms**

- [Perfect Image, Waterloo](https://www.perfectimage.ca/waterloo) (photos 13 July 2023). The tattoo station is an open-ended bay between white partitions with a strip of frosted glass along the top in brown wood frames. It holds a black chair with split leg rests, a stool, a steel trolley, a clamp lamp and drawers with a sink. The floor is dark brown diagonal tile. Reception has a white counter lit blue from below and a glass jewellery case.
- [Ink Den](https://inkdenkw.com/about-us) (photos December 2024), in a basement at 238 King Street North, has white walls, a black dado shelf, small framed prints, a moss wall on brick and a flower wall. Its [tattoo page](https://inkdenkw.com/tattoos) says flash is sold first come, first served, with no edits and no repeats.
- [Sugar Sugar by Laura](http://sugarsugarbylaura.com) (photos July 2021). Reception has whitewashed planks, a live-edge wood top and a beige settee in the window. A treatment room has one wall of leaf wallpaper, a cream bed, a ring lamp and wax warmers.
- [Luna Aesthetics](https://www.lunaaesthetics.ca/our-space) (December 2026) rents out a room.

**Times and prices**

- [The Waters spa menu](https://www.thewatersspa.com/services/spa-menu/): massage of 30, 45 and 60 minutes at $88, $108 and $130, eyebrow wax $28, lash lift and tint $110, express facial $105.
- [Luxe Nail Bar](https://www.luxenailbar.ca/services): signature manicure $35, gel manicure $45, bio gel set $75, fill $60, signature pedicure $50, gel pedicure $60.
- Bardot Lash House: a natural lash set takes 1 hour and costs $100.
- [Body Beautiful Clinic](https://bodybeautifulclinic.com/): electrolysis sessions of 15, 20, 30, 40 and 60 minutes, from $55 to $100.
- [Velvet Nails, etiquette page](https://velvetnailsandbeautylounge.ca/velvet-etiquette): arrive 5 minutes early, more than 10 minutes late may count as a missed visit, walk-ins welcome.
- [Perfect Image questions page](https://www.perfectimage.ca/faq): tattoo clients are 18 or older unless a parent consents, and large pieces take several sittings at least two weeks apart.
- Ink Den: a full day costs $1,000, piercings $65, laser removal $80 to $200 a session.

**Hygiene and equipment**

- [Public Health Ontario, Guide to Infection Prevention and Control in Personal Service Settings, third edition](https://www.publichealthontario.ca/-/media/documents/g/2019/guide-ipac-personal-service-settings.pdf) (July 2019). It asks for a hand sink near the work area, a separate sink for tools, a sharps box, clean tools at least 1 m from the sink or closed away, and exhaust for nail dust. A recirculating foot basin runs 5 minutes with detergent and then holds disinfectant, 10 minutes for bleach, after every client. Records stay on site for one year and on file for two more.
- [Continuum data sheets](https://www.continuumpedicure.com/sales-sheets) (May 2024 to November 2026). The Echo pedicure chair is 1.57 m long, 1.13 m wide with trays up and 1.41 m high. The Luma nail table is 1.22 by 0.46 m and a technician stool has a 0.48 m base.
- [Wikipedia, Flash (tattoo)](https://en.wikipedia.org/wiki/Flash_(tattoo)) (edited 30 March 2026). Flash is commonly printed on 11 by 14 inch sheets, which is 0.279 by 0.356 m.

**The game now**

- [src/shops-west.ts](../../src/shops-west.ts) builds Pedi N Nails with five dining tables, five grey benches and five plain blocks as foot baths. [src/city-lester-service.ts](../../src/city-lester-service.ts) builds Skin 101 with a reception and three painted doors that lead nowhere. Two product shelves block the third door.
- [Shop layouts](shop-layout-generator.md), [commercial tenancy](commercial-unit-tenancy.md), [furniture interactions](furniture-interactions.md) and [business hours](business-hours-and-staffing.md) are specs without code. `salon-and-spa-fixtures` has only a wishlist entry.

I found no published size for massage tables, lash beds or tattoo chairs, and no length for a manicure or pedicure, so those are chosen. OpenStreetMap puts Skin 101 in unit 102, not 101, and Gauntlet Tattoo at 150 King Street West, not 976. Tenancy decides both.

## Player experience

I walk past Pedi N Nails at one in the afternoon. Through the glass I see two people in the big pedicure chairs and a technician on a low stool leaning over one of them. Inside, a small fan hums under a nail table, and one wall is a grid of polish from pale pink to black.

Somebody comes in without a booking and waits by the door until a technician waves them over. Three weeks later I recognise the same client.

At Skin 101 the doors behind reception now open into real rooms. One is ajar and shows a made bed and a trolley. The next is locked with somebody inside. If I break in, the client is under a sheet from the collarbones to the ankles, the practitioner shouts at me, the session ends, and both of them remember my face.

In a tattoo studio I hear a machine buzz behind a low partition. The walls are covered in flash. One design has a red dot beside it because someone got it yesterday and that studio never repeats one. If I ask for a tattoo, the artist names a real time from the book.

On a Tuesday morning a massage clinic may have one client in three hours. On Saturday the nail salon has people on every seat by the door. I read the board, press E on a chair or talk to the desk.

## Behaviour and numbers

### Room types

Assign one of six room types from the branch's confirmed trade and tags. With several services, take the type with the most stations and add rooms of the others.

|Type|Studios in the 2026 list|Open floor|Closed rooms|
|-|-:|-|-|
|`nails`|42|pedicure bays and nail tables|0 to 2 treatment rooms|
|`lash`|6|0 to 4 lash beds between curtains|0 to 3 treatment rooms|
|`skin`|34|reception, product shelf, consultation chair|1 to 8 treatment rooms|
|`massage`|18|reception and waiting|1 to 10 treatment rooms|
|`tanning`|4|reception and lotion shelf|2 to 10 tanning rooms|
|`tattoo`|9|2 to 10 tattoo bays, jewellery case|0 to 2 piercing rooms|

These counts add up to 42 + 6 + 34 + 18 + 4 + 9 = 113, from my reading of the names and tags. Teame Hair and Beauty Supply and Central Beauty Supply are ordinary shops for the retail items. Removery is tagged as a tattoo shop but only removes tattoos, so it counts as skin. If tenancy classes a studio as a hairdresser, `hair-salon-and-barber-interiors` owns the main floor and this item only its treatment rooms.

### Station sizes

ShopLayouts places the largest whole number of these envelopes that fits, up to the staff and room limits.

|Station|Envelope, width × depth|How it adds up|
|-|-|-|
|Pedicure bay|1.30 × 2.60 m|1.13 m chair with trays up plus 0.17 m chosen gap. Depth is 0.10 + 1.57 + 0.90 m for the technician = 2.57 m, rounded up.|
|Nail table|1.50 × 2.30 m|1.22 m table plus 0.28 m chosen gap. Depth is 0.90 + 0.46 + 0.90 = 2.26 m, rounded up.|
|Treatment room, for skin, lash or massage|2.40 × 3.00 m|Chosen bed of 0.70 × 1.90 m with 0.90 and 0.80 m at the sides, 0.60 m at the head and 0.50 m at the foot.|
|Open lash bed|2.00 × 2.80 m|Chosen. The same bed with one working side and a curtain.|
|Tattoo bay|2.60 × 3.00 m|Chosen 0.70 × 1.90 m chair, 0.90 m on both sides, 0.10 m of partition, a 0.60 m counter and 0.50 m clear.|
|Piercing room|2.40 × 2.70 m|Chosen. A 0.70 × 1.80 m chair, one counter and a door.|
|Tanning room|2.20 × 2.40 m|Chosen. A 1.00 × 2.20 m bed with 1.20 m to stand.|
|Tool cleaning room|2.00 × 2.40 m|Chosen. Its own sink, 1.20 m of counter and cabinets.|

For a nail salon with free wall length L, the pedicure count is `min(12, floor(L / 1.30))`. A wall of 1.29 m gives 0 and one of 20 m gives min(12, 15) = 12. Nail tables follow the same rule with 1.50 m. The limit of 12 is chosen. Every station needs a 0.90 m route for staff and 1.20 m for the public.

Put one hand sink in every treatment, piercing and tool cleaning room, one on every open nail or lash floor and one for every four tattoo bays, rounded up, so 10 bays have three. No open station may be more than 6 m on foot from its sink, chosen. Keep clean tools 1.00 m from the sink edge or in a closed drawer.

If a unit cannot hold one station, a waiting seat and a 0.90 m route, report `noFit` with the shortage. A practitioner alone in a shared suite gets one room.

### Pedi N Nails

The room frame has its origin at the centre of the footprint, (376.833, 871.286) m east and south. Local z increases toward the street door and local x to the right when looking out to the street. The outline is ±4.904 m in x and ±9.776 m in z. The clear wall faces are 0.086 m inside it, at ±4.818 and ±9.690 m. The counter is at (2.53, 7.223) m and the door at (−1.216, 9.776) m.

- Keep the five rows at z = −5.044 + 2.422j for j from 0 to 4.
- Place five pedicure chairs with their backs 0.10 m off the clear left wall face, from x = −4.718 to −3.148 m, facing the centre. Put the client seat at x = −3.95 m, chosen, and centre each technician stool at x = −2.87 m. Trays up leave 2.422 − 1.13 = 1.292 m between chairs.
- Place five nail tables 1.22 m wide centred at x = 0.987 m. Clients sit on the street side and technicians on the back side.
- The public route between stools and tables runs from −2.87 + 0.24 = −2.63 to 0.987 − 0.61 = 0.377 m, which is 3.007 m wide.
- Replace the generic stock on the right wall with the polish wall and retail shelf over the same 11.233 m.
- Move the back partition and its sign 0.10 m toward the street, from z = −7.262 to −7.162 m. The rooms behind are then 9.690 − 7.239 = 2.451 m deep and hold the 2.40 m envelopes, which the old 2.351 m did not. From left to right build a washroom 1.90 m wide, a tool cleaning room 2.00 m, a staff room 2.40 m and a treatment room 3.00 m, with three walls of 0.10 m. That is 9.60 m in 9.635 m. The treatment bed lies along the 3.00 m side.
- Put the washroom door at x = −3.40 m, the cleaning room door at −1.60 m and the treatment door at 4.35 m, each 0.80 m wide. The staff room opens only from the cleaning room. With 0.064 m jambs the treatment door spans 3.886 to 4.814 m, clear of the wall sign that ends at 1.379 + 4.882 / 2 = 3.82 m and of the side wall at 4.818 m. The way to it passes behind the last table's stool, where 7.085 − 5.83 = 1.255 m is clear.

Record these back rooms as inferred, so a later survey can replace them.

### Skin 101 Medical Spa

The room frame has its origin at (533.174, −573.256) m. Keep the shell, reception, waiting seats, mirror and its light switch. The three painted doors stand at x = −2.769, 0.214 and 3.197 m on the partition at z = −2.226 m. Replace each with a working door 1.127 m wide in the same finish. The two product shelves at x = 2.089 and 3.714 m block door 3. Move the first to x = 1.70 m, where it spans 0.94 to 2.46 m between doors 2 and 3. Turn the second against the right wall at (4.36, −0.85) m, spanning z = −1.61 to −0.09 m. Both places are chosen.

Put walls 0.10 m thick at x = −1.28 and 1.71 m. The rooms then measure 3.62, 2.89 and 3.19 m wide and 6.853 − 2.303 = 4.55 m deep. The left and middle rooms are treatment rooms, with beds against the back wall. The right one is for staff and tool cleaning and holds the staff washroom. The door numbers stay. These rooms are inferred.

### Look of each studio

Build each studio from its branch key and world seed 12345 with `hash` from `src/things/material-library/catalog.ts`. Process branches in key order. Choose one option from each list, then redraw if a studio within 500 m already has the same first three. The densest such circle holds 14 studios.

1. Eight finishes: white and pale wood, warm grey and brass, blush and cream, black and walnut, sage and oak, charcoal and brick, beige and gold, white and teal.
2. Eight feature walls: leaf wallpaper, preserved moss on brick, paper flowers, vertical slats, dark slate with an edge light, a painted mural, framed mirrors, plain colour.
3. Six reception counters: plank front with live-edge top, white waterfall top, tiled front, curved front, slatted front, plain laminate.
4. Four floors: large pale tile, diagonal dark tile, wood-look plank, sealed concrete.
5. Five waiting sets, five lamp families and four window treatments.

The first three lists give 8 × 8 × 6 = 384 combinations. Redraw at most 32 times and then accept the least used result. Branches of one chain (Pedi N Nails, Nails for You and Massage Addict) share the finish set and counter. Evidence beats every draw, so Perfect Image, Ink Den and Sugar Sugar get the features listed under References.

Aim for 500 lux on nail floors and in tattoo bays, 300 in skin and lash rooms and 50 in a massage room in use. Task lamps add 1,500 at 0.40 m. Use 2,700 K for massage and 4,000 K elsewhere. These are chosen art targets, since the game has no lux value.

The game lights each room from a baked map in `public/assets/lights/`, and residents see by its red channel. Today that reads 0.65 to 0.78 on the public floors but only 0.04 to 0.10 behind the partitions. Give every new room a `LIGHT` fitting, rebake both maps with `npm run lights` and require at least 0.50, chosen, at each station. No room dimmer exists. Milestone 1 adds a multiplier for the drawn light: 1 when open, 0.35 during setup and 0.10 when closed, from the [business hours spec](business-hours-and-staffing.md).

### Services

|Service|Minutes in the chair|Clean-up minutes|Price, cents|
|-|-:|-:|-:|
|Manicure|35|5|3500|
|Gel manicure|45|5|4500|
|Gel set|75|5|7500|
|Gel fill|60|5|6000|
|Pedicure|45|5 with a liner, 20 without|5000|
|Gel pedicure|60|5 with a liner, 20 without|6000|
|Natural lash set|60|10|10000|
|Lash fill|45|10|6000|
|Lash lift and tint|60|10|11000|
|Eyebrow wax|15|10|2800|
|Express facial|30|10|10500|
|Electrolysis or laser session|15 or 30|10|5500 or 7000|
|Massage|30, 45 or 60|10|8800, 10800 or 13000|
|Tanning|12|5|2000|
|Flash tattoo|60 or 120|20|15000 or 28000|
|Custom tattoo, half day|180|20|55000|
|Custom tattoo, full day|360|20|100000|
|Piercing|20|10|6500|
|Tattoo removal session|20|10|14000|

The lash set, massage and electrolysis lengths are published and the others chosen. Prices come from the menus above except lash fill, tanning, flash and half days, which are chosen. Removal is the middle of $80 to $200. Register them with Economy's `registerPrices(branch, rows)`. Each row needs a source URL, a start, an end and a tax class. Use `ordinary`, which adds 13% HST, and set `comparable` and `basis` on every price that is not the branch's own. A recirculating basin takes 5 minutes with detergent, 10 with disinfectant and 5 to drain. Half of the basins use liners, chosen by seed.

A booked slot is the chair time plus clean-up, rounded up to 15 minutes. A pedicure with a liner takes 50 minutes and books 60, or 65 and 75 without. A full-day tattoo takes 380 and books 390, so a studio open less than 6 hours 30 minutes does not offer it.

### How full the book is

For each practitioner on shift, the target share of time in use is

`U = min(0.95, base × day × hour)`

- `base` is 0.55 for nails and lash, 0.50 for skin and tattoo, 0.60 for massage and 0.35 for tanning.
- `day` is 0.70 on Monday, 0.75 Tuesday, 0.85 Wednesday, 1.00 Thursday, 1.20 Friday, 1.30 Saturday and 0.90 Sunday.
- `hour` is 0.70 before 11:00, 1.00 from 11:00, 0.80 from 14:00, 1.20 from 16:00 and 0.80 from 19:00.

All are chosen. Values run from 0.35 × 0.70 × 0.70 = 0.17 to 0.60 × 1.30 × 1.20 = 0.94. Pedi N Nails on a Tuesday at 13:00 has 0.55 × 0.75 × 1.00 = 0.41.

Fill a day by walking each practitioner's shift in 15-minute steps. At a free step start an appointment with chance

`q = U / (U + L × (1 − U))`

where L is the average booked slot of the services that practitioner offers, in steps. The share in use is then L / (L + (1 − q) / q) = U. For U = 0.4125 and L = 4, q is 0.149. Then draw the service from the menu weights, skip it if it would end after closing or no matching station is free, and jump past the slot. Seed with the branch key, date and practitioner, so a day always gives the same book.

Menu weights are equal within a type, except that by choice tattoo studios draw 50% flash, 20% piercing, 20% half days and 10% full days, and nail salons 40% pedicures and 60% nail table services.

A day is drawn 14 days ahead. The share booked in advance is 60% for nails, 95% for lash, 90% for skin, 85% for massage, 70% for tattoo and 50% for tanning. The rest are walk-ins, hidden from the desk until they arrive. When the weather system reports `rateMmH` of 2 or more, or snow, each walk-in stays home with a chance of 0.25. All these shares are chosen.

### Clients

- Every client is a numeric city resident. Use 8,000,000,000,000 + 10,000 × branch number + n, a chosen block above every patron number in use (the highest is near 2,136,000,000,000). Practitioners take n from 0 to 99, regulars 100 to 4,999 and other clients 5,000 to 9,999. [Residents](resident-model.md) gives such a person a stable name and an age from 18 to 65 when a body is first bound. Once `customer-demand` and the [routine planner](daily-routine-planner.md) exist, take adults who live within 5 km and are free, or leave the slot empty.
- Regulars fill 60% of visits. Return times are 21 ± 7 days for nails, 21 ± 3 for lash fills, 28 ± 7 for massage, 35 ± 7 for skin, 7 ± 2 for tanning and 21 ± 7 for tattoo sittings, never under 14. The tattoo minimum is published and the others are chosen.
- Each practitioner keeps `ceil(V × 0.6 × I / 7)` regulars, limited to 1 through 120, where V is visits per week and I is the return time in days. So 19 nail visits give ceil(19 × 0.6 × 3) = 35. Regulars see the same practitioner four times in five.
- Of booked clients, 70% arrive 0 to 10 minutes early, 22% arrive 0 to 10 minutes late, 5% arrive 10 to 20 minutes late and 3% never come. These shares are chosen.
- Hold a chair for 10 minutes after the booked time. Then give it to the next person waiting and offer the late client the next gap.
- A walk-in waits up to 25 minutes for nails or a tattoo and 10 elsewhere, then leaves. At most two people stand while they wait. These limits are chosen.
- Tattoo and piercing clients are at least 18.

### A visit

1. The client enters and checks in at reception for 20 to 40 s.
2. They sit if the station is not ready, or go straight to it.
3. The practitioner leads them there and the client sits or lies down.
4. The session begins at contact with the seat and runs on `GameClock.now()`. That clock runs at real speed, so 45 minutes take 45 real minutes unless skipped. If the player has pinned the time of day, every session stands still.
5. The station goes through `prepare` for 3 minutes, `work`, then `finish` for 3 minutes. The sum is the chair time in the table. For tanning, `work` is 12 − 3 − 3 = 6.
6. The client gets up, pays and leaves. Economy keeps every sale in its save for good, so a resident's payment is only a line in the book.
7. The station shows clean-up for its listed time.

A practitioner serves one client at a time. Only a nail technician may start a second while the first dries for the final 10 minutes of a gel service, chosen.

### Privacy

A treatment, piercing or tanning room has an opaque door that latches before the session starts and unlatches after the client is ready. Frosted film covers any window of such a room to 1.80 m. A treatment client is dressed or lies under an opaque sheet from the collarbones to the ankles, and the model beneath stays clothed. The game never renders or implies nudity. It has no lying pose, so Milestone 3 adds one named `lie` to `src/people.ts`.

The latch refuses everyone while the two people are inside. Build each door with `swingDoors` from `src/room-door.ts` and lock it through [door handling](door-handling.md) `access`, which holds one policy for the whole game. Return `undefined` for every door this item does not own. `swingDoors` also opens by itself for anyone near while door handling is not driving it, so give that fallback the same lock. Nothing can force an interior door today, so Milestone 3 registers a `breakage` provider for its own doors. Then the practitioner stops, stands between door and bed and shouts. The session ends as `interrupted` without a charge.

Report the break-in once with [perception](perception.md) `emit`, action `studio-intrusion`, the player as actor and both people as participants. Perception decides who saw it and writes each observation itself. It knows only standing and seated heads, so pass the client as seated. Gossip carries only the station shove story, so nobody else hears of this.

Tattoo bays are open at one end, so a visitor can see work on an arm or a calf. A torso or thigh piece gets a folding screen.

### Flash art

Draw 48 original flash sheets with six designs each, 48 × 6 = 288 in all, in eight drawing hands of six sheets: bold traditional, fine line, blackwork, botanical, lettering, small animals, ornamental and storybook. Include local subjects such as a goose and a covered bridge. Do not copy real flash, known characters, logos or a living artist's work.

Each artist in a studio has one hand. A studio hangs only its artists' sheets, 8 to 40 of them, on walls and in a flip binder. A studio may repeat a sheet only on differently coloured paper with different designs marked as gone. Studios within 500 m share no hand while any is unused.

A design is available until a client or the player takes it at that studio. At the end of that session a red dot 8 mm across appears beside it and stays. When all six are gone, another sheet from that hand replaces it the next morning on a new paper colour. A used-up hand starts again after 365 days, chosen.

### The player as a client

The player books by talking to the person at the desk, who is a room patron in `crowd.selected`, so talking works today while the player stands near. Milestone 2 adds the booking choices in `src/connections.ts` beside `devices.conversation(r, choices)`. Booking by call waits for the [phone services](phone-shell.md), though both shops are already in the phone's directory. The desk reads real gaps for up to 14 days. Asking for "now" gives the next free station or an honest time. The visit stays in this book.

On arrival the player sits or lies down with E. The clock may then be skipped with `city.elapse`. If that refuses, for example on duty, the session keeps running. Standing up early ends the visit and charges the price times the finished share, rounded to the nearest cent. A pedicure left after 9 of 45 minutes costs 5000 × 9 / 45 = 1000 cents before tax. Post it as one line at 5000 with a `discount` of 4000. HST adds 130, so the player pays 1130.

`jewellery-tattoos-and-makeup` and `haircuts-tattoos-and-beards` own the visible result on the player's body. Until a result owner accepts a service, the practitioner declines it. A plain pedicure without polish, massage and tanning have no lasting visible result and are always possible, so the player can book at Pedi N Nails from Milestone 2.

## States and edge cases

- **Station states.** `ready`, `held`, `occupied`, `cleaning`, `blocked` and `broken`. Only `ready` accepts a new hold. A hold names one person, one practitioner and one slot.
- **Two requests for the same slot.** The first command wins. The other gets `taken` and the nearest two gaps. In a batch, read the revision again before each command, because the last one raised it.
- **Practitioner absent or dead.** Move their clients to a colleague free within 30 minutes, or cancel and offer a new time.
- **Client dies or is arrested.** Release the slot and remove future visits.
- **Session runs late.** A delay moves the next start. End a session 15 minutes after closing at the latest and charge the finished share.
- **Tenant or hours change.** Keep past visits and cancel future ones that no longer fit. A new tenant starts an empty book.
- **Power failure.** No power service exists. Take supply changes through `setSupply`. Powered fixtures stop. Nail and massage sessions finish by daylight or emergency light. Tattoo, laser and tanning sessions pause and are rebooked after 15 minutes without power.
- **Water off.** Pedicure stations become `blocked` after the current client. Other services stop taking clients after 15 dry minutes.
- **Damage.** The [damage model](damage-model.md) finds room parts from their collision barriers. Lamps, frames, sheets and door leaves have none, so call `registerPart`. A cracked basin closes its station and leaves a drawn wet patch, since no indoor water service exists. A broken pane leaves an open bay.
- **Collisions.** Chairs, tables, beds, counters and partitions are fixed and stop a body. Until Milestone 3 stools and trolleys are fixed room barriers too, like all shop furniture now. Then a loose stool of 6 kg or a trolley of 12 kg is a body in the physics solver. It rolls when a body of 75 kg walks into it, stops against walls and slows that body to 0.8 of its speed in contact. Raised chair trays collide and fold down before the client gets up. These values are chosen.
- **Glass and walls.** Front glass, clerestory glass and jewellery cases use the glass owner's collision and breakage. `swingDoors` gives sight and sound only the frame. Milestone 3 adds a removable leaf to the room's `sight` grid while a door is closed. Perception counts it as a wall, which hides the room and takes 16 m off a sound's range. A normal voice of 12 m never passes and a shout of 32 m reaches 16 m.
- **Player in the way.** Staff ask them to move after 20 s, then seat the client elsewhere.
- **Violence or a drawn weapon.** The session ends as `interrupted` and clients who can leave do so. Staff stand still until [fight or flight](fight-or-flight-response.md) is built.
- **Theft.** Polish, jewellery, a tip jar and a framed sheet are inventory objects with an owner. Taking one is theft and leaves a gap.
- **Room not loaded.** The book advances from the clock without bodies. When the room loads, each person appears at the station and phase the book gives. A person in view never jumps.
- **Late load.** Each room load has a generation number. Late results for an older one are released. If a dressing file fails, use the plain material, keep the station usable, log the key and retry twice at 2 s and 8 s.
- **Startup.** One feature whose `setup` throws stops every feature and the game does not start. An `update` that throws removes this feature and everything that requires it. So `setup` never throws for a missing model, bad price, unreadable book or absent service, but reports it and starts without that part. Plain builders draw the rooms, so furniture stays.
- **Fixture missing.** Omit a station whose model is missing and report it. An unknown station kind, service or event name returns `unknown` and is logged.
- **Clock skip.** Settle every boundary in order. Each visit finishes once, is charged once and marks at most one flash design.
- **Restart and save.** Save changed bookings, checks-in, session starts, clean-up, damage links, claimed designs and book cursors under version 1 through the feature's `save()` and `ctx.checkpoint()`. Derive untouched days from the seed. A restart in the middle of a session keeps its end time. Drop closed records after the guide's 3 years.
- **Failed save.** Keep the state in memory, read its status from `SaveState.snapshot`, mark it as not durable and retry at the next checkpoint. Repeat the same Economy producer and serial. It answers `duplicate` and charges nothing.
- **Unknown hours or trade.** Build the room but show no staff and no bookings. Report the missing evidence. The game holds no posted hours for either current studio, so until tenancy does, both use 10:00 to 19:00 daily, chosen and labelled inferred.

## Interfaces

### Files and service

Put TypeScript in `src/things/beauty-nail-and-spa-interiors/` (`thing.ts` and `index.ts`), Blender scripts, flash drawings, survey data and checks in `tools/things/beauty-nail-and-spa-interiors/` and exports in `public/assets/things/beauty-nail-and-spa-interiors/`. Use [feature modules](feature-modules.md) for setup, cleanup and saving.

Expose a service called `Studios`. None of its calls exists yet. Every write takes a producer, its next serial and the expected revision. An identical retry returns the first receipt.

- `room(branch)` and `stations(branch, observer)` return the room type, station keys, kinds, states and sinks. A station key is `branch/level/kind/number`.
- `menu(branch, instant)` returns services, minutes, price keys and who offers them.
- `quote(request)`, `book(command)`, `move(command)`, `cancel(command)` and `checkIn(command)` run the book. A quote names practitioner, station, start, end and up to two alternatives.
- `begin(command)`, `phase(session)`, `finish(command)` and `interrupt(command)` run a session.
- `day(branch, date, observer)` returns the book. Staff see their own rows and visitors only gaps, never a client's name.
- `visits(person, observer)` returns their past and next visits to that person or their practitioner.
- `flash(branch, observer)` and `claimFlash(command)` return sheets with free and gone designs and claim one.
- `registerBook(owner, provider)` lets another trade use the same book with its own menu and stations. `setHours(branch, windows)` and `setSupply(branch, kind, available)` stand in until their owners exist.
- `attachPerformer(provider)` accepts the worker and client actions. `attachResult(provider)` accepts the visible body result.
- `subscribe(filter, listener)` reports `booked`, `moved`, `cancelled`, `arrived`, `missed`, `started`, `phase`, `finished`, `interrupted`, `cleaned`, `stationChanged` and `flashClaimed`. Commit first, then call each listener in its own `try`. Log a listener that takes over 1 ms, chosen.
- `audit(city)` lists every branch with its type, station counts, evidence and reasons for anything missing.

### What it needs from others

The wishlist puts the first three below before this item. On 24 December 2026 none has code. Services marked *not built* are not promised, so each has a fallback.

- **ShopLayouts.** Pass room types, envelopes, counts, privacy classes and fixed observations in `prepare(request, signal)`. Read stations with `station(unit, role, id, observer)`. The back rooms of both current studios go in as fixed observations marked inferred. Those two stay in their hand-written builders and only check themselves against the plan.
- **CommercialTenancy.** Use `find`, `branch`, `atAnchor`, `hours`, `staff` and `subscribe`. Concessions keep their own books, so Hush Lash and Fabutan have two in one unit.
- **salon-and-spa-fixtures.** It must supply these kinds with parts and points: `pedicure-chair` with basin, trays and liner states, `nail-table` with dust collector, `technician-stool`, `treatment-bed` with raised back and sheet, `massage-table`, `tattoo-chair` with split leg rests, `tattoo-trolley` with machine, and `tanning-bed`. Each needs client and practitioner points, a powered state and running sounds. Its wishlist line omits the tanning bed, stool and lash bed. This item makes any it leaves out and offers them through `define`.
- **Furniture and Furniture Interactions, not built.** Use their `reserve`, `contact`, `release`, `register` and `request`. Without them use today's `Activity.seat` points, which have a position but no key.
- **BusinessHours and Employers, not built.** Later use `status`, `roster`, `duties` and `windows`, then `forBranch`. Until then use `setHours` and the smaller of the number of stations and 4 workers, the Employers spec's fallback for a shop bay.
- **Room people.** Shop people are fixed rows in `room.patrons`, numbered by position in that list. Add an optional `resident` number to a row and use it instead in `src/crowd.ts` `find`, `src/things/perception/rooms.ts` and `src/things/perception/population.ts`. All three must agree. Change the list in place, because perception keeps the original array. Two random patrons sit at Pedi N Nails today, and the book takes their place. Patrons do not walk, so Milestone 2 moves a client from the door with [navigation](navigation.md) and adds the seated row on arrival. At most 43 people are drawn, 26 on a phone, nearest first.
- **Residents and GameClock, built.** Use `GameClock.now` and `participate`, and give `due` so the book is not copied every tick. Commit to Residents only what the player took part in. Each commit stays in the save forever.
- **Economy, built.** Use `registerPrices`, `quote` and `settle`. Quote again just before settling, since a moved price gives `stale`. The branch needs a till, which only the actor `world` may open. [Checkouts](checkout-counters-and-tills.md) are not built, so the desk talk takes the payment.
- **Radio, not built.** Later, nail, lash and skin studios register a visible receiver on 91.5, the [radio spec's](radio-broadcast-system.md) choice for salons. Tattoo studios use 107.5, chosen. Massage rooms have none.
- **Rendering, built.** Use [material library](material-library.md) families, [level of detail](level-of-detail.md) `registerPart` and the [performance budget](performance-budget.md) `registerCost`.

### Existing code to replace

- In [src/shops-west.ts](../../src/shops-west.ts) the function `salon`, reached from that file's `westInterior` through the `PEDI` key, gives up its table, bench, basin and stock loops. Keep the rest, and `PEDI` in [src/shops-west-plan.ts](../../src/shops-west-plan.ts). `tests/world.mjs` and `tools/lightmaps.mjs` build rooms in Node without any feature, so barriers, seats, light fittings and plain furniture must come from this function. The feature adds models later.
- In [src/city-lester-service.ts](../../src/city-lester-service.ts) the function `spa` gives up its `roomDoors` call and moves its two shelves. Keep `roomDoors` for `truwell`, and the mirror action and its text key.
- The 15 seat points free at Pedi N Nails today are 10 at tables, 3 on benches and 2 for waiting. Patrons hold the other two benches. Keep a seat within 0.30 m of each. The five new stools make 20. `tests/shops-seats.test.mjs` needs 0.50 m between seats, and client seat and stool are 3.95 − 2.87 = 1.08 m apart.
- Callers and tests to keep working are `src/interiors.ts`, `src/shops.ts`, `src/shops-plan.ts`, `src/shops-portico.ts`, `src/city-retail-rooms.ts`, `src/city-lester-plan.ts`, the rows for both shops in `src/things/phone-network-and-numbers/v1.ts` and `src/things/map-icon-set/campus.ts`, `tools/things/map-icon-set/map-check.mjs`, `tools/shops.mjs`, `tools/shops-westmount.mjs`, `tools/shops-check.mjs`, `tests/shops.test.mjs`, `tests/shops-seats.test.mjs`, `tests/shops-art.test.mjs` and `tests/city-retail.test.mjs`. Both baked light maps go stale and must be remade.
- City Style Salon & Barber Shop stays with `hair-salon-and-barber-interiors`.

### Hooks for dependent items

- **personal-service-workers** uses `attachPerformer`, `stations`, `day`, `phase` and the gap list. It supplies motion, talk and idle actions. Until then a practitioner holds the work pose with a slow 4 s hand loop and the client keeps still and breathes.
- **haircuts-tattoos-and-beards** uses `quote`, `book`, `begin`, `finish`, `attachResult`, `flash` and `claimFlash`. A finished tattoo returns the design key, body site, practitioner and instant.
- **jewellery-tattoos-and-makeup** receives the same finished result for residents, plus polish colour keys.
- **hair-salon-and-barber-interiors** and **job-hairdresser** use `registerBook`. Clinics may use it too.
- **personal-agenda** and the phone calendar subscribe to the player's rows, and websites read `menu` and gaps.
- **inspect-and-read** reads flash sheets and price boards.

## Coverage

Take all studios in the two cities from CommercialTenancy. Check them against a dated list of the 115 premises committed under `tools/things/beauty-nail-and-spa-interiors/survey/`. Report 113 studios, two excluded supply shops and each later change with its evidence. Add the Kitchener directory's extra studios after matching addresses.

I compared the 115 points with the building outlines in `public/assets/campus.json`. Six fall inside a building: Pedi N Nails at Westmount, Skin 101, Mader's Massage Therapy Clinic on Albert Street, and Sunshine Cosmetic Clinic, Enjoy Beauty and Jenny Nail and Beauty in one building on Larch Street. Only the first two have a room. The other 109, with all 70 in Kitchener, have no building yet. Give every studio its type, look and book now. Until its unit exists the audit lists it as `noBuilding` or `noUnit`.

- **Cities.** Waterloo has 45 premises, among them Ink Den, Perfect Image and Luxe Nail Bar. Kitchener has 70, many on downtown King Street.
- **Levels.** Ink Den is below ground. Oak & Acorn and four others are one floor up. Use the real stairs or lift.
- **Shared places.** Cover therapists in clinics, studios in malls and gyms, rented rooms and concessions.
- **Homes.** The provincial guide bars using a personal service setting as a dwelling, so a home studio appears only with a confirmed separate workspace.
- **Mix.** Two tattoo studios are in Waterloo and seven in Kitchener. All four tanning salons are in Kitchener.
- **Unknown interiors.** Mark them `inferred` and photo-based ones `observed`.

## Art direction

The place should look used and looked after, with polish bottles not all turned the same way. The nail floor is bright and busy, the massage room quiet and plain, and the tattoo studio dense with drawings and dark furniture.

Signs, price boards, certificates and room numbers are printed objects in the room, worded through [localized text](localized-text-system.md). Do not copy a real company's logo, labels or photographs.

### Models

Make these in Blender from a repeatable script. Station furniture belongs to the fixtures item.

|Dressing set|Variants|Triangles at full detail|
|-|-:|-:|
|Polish wall with 120 instanced bottles|4|1,200 rack + 120 × 48 = 6,960|
|Pedicure trolley and used towels|4|1,500|
|Nail table tool set|4|1,200|
|Treatment room set: trolley, warmers, ring lamp, bottles|6|3,000|
|Tattoo counter set: inks, caps, gloves, sharps box, printer|6|3,000|
|Partition bay with frosted clerestory|4|1,000|
|Curtain and folding screen|4|900|
|Feature wall|8|up to 6,000|
|Reception counter front|6|2,500|
|Frame, flash sheet, binder and price board|12|60 each, binder 600|
|Sink with soap, towel and bin|3|1,800|
|Coat stand, plant, magazine table|8|1,500 average|

A bottle is 0.075 m high and 0.030 m wide. Its cap, neck and glass must read apart at 0.60 m. Use 60 polish colours, two bottles each.

The heaviest nail room has 12 pedicure chairs and 12 nail tables: 6,960 for polish, 12 × 1,500 = 18,000 for trolleys, 12 × 1,200 = 14,400 for tools, 24 folded towels × 200 = 4,800, 6,000 for the feature wall, 2,500 for the counter, 2 × 1,800 = 3,600 for sinks, 6 × 1,500 = 9,000 for loose pieces and 1,000 for boards and frames. The sum is 66,260 triangles, under the 100,000 allowed on a laptop. On a phone three stations stay at full detail and nine use a quarter. That is 3 × 2,700 + 9 × 675 = 14,175 in place of 32,400, which leaves 48,035, under 50,000.

The heaviest tattoo room has 10 bays: 10 × 3,000 = 30,000 for counters, 10 × 1,000 = 10,000 for partitions, 40 sheets × 60 = 2,400, 3 × 1,800 = 5,400 for sinks, 6,000 for the feature wall, 2,500 for the counter and 9,000 for loose pieces. The sum is 65,300. On a phone three counters at full detail and seven at a quarter, 9,000 + 5,250 = 14,250, replace 30,000 and leave 49,550.

### Textures

- **Dressing atlas, 2048 × 2048.** Eight feature panels of 512 px fill 2048 × 1024, sixteen cells of 256 px fill 2048 × 512 and sixty-four of 128 px fill the rest. It has colour, normal and surface maps.
- **Flash atlas, 2048 × 2048, colour only.** Cells of 256 × 336 px, including a 4 px edge on each side, give 8 columns and 6 rows. Six rows use 2,016 px. The 48 sheets fill it exactly. A sheet has 248 × 316 px for 0.279 × 0.356 m, close to 888 px per metre. A lens 0.60 m away with a 68° view and 540 rows needs 540 / (2 × 0.60 × tan 34°) = 667 px per metre, so the sheet stays sharp. To read one, press E for the existing close view, an action point with `inspect`. `src/close-view.ts` stops 0.82 m away at 34° or more and needs up to 540 / (2 × 0.82 × tan 17°) = 1,077 px per metre. Load an 800 × 1,020 px copy for that sheet only.
- **Memory.** BC7 and ASTC 4×4 both take 1 byte per pixel. One 2048 map with its smaller levels is 4 × 4 / 3 = 5.33 MiB. Four maps are 21.3 MiB, inside the chosen 32 MiB laptop limit. Phones use 1024 maps at 1.33 MiB each, which is 5.3 MiB inside 16. All studios share the same two atlases.

Batch a room's dressing into at most 15 material and 15 shadow draws on a laptop, within 32. On a phone use the same 15 and one combined shadow draw, which is 16. Fixtures count against their own item.

### Sound

Use real recordings through the [sound asset pipeline](sound-asset-pipeline.md). At 1 m a dust fan is 45 dBA, foot jets 55 and a tattoo machine 60. A closed treatment door cuts a sound by 25 dB. All are chosen. The fixtures item owns the running sounds and this item sends start and stop.

### Comparison for review

Show every new model beside the bench from the [art reference set](art-reference-set.md) in the standard render rig, with its source photograph. Until that set is built, use the Milestone 1 pedicure chair. Show the Pedi N Nails room beside the current Lazeez Shawarma interior in the same light, with at least as many small objects and as much wear.

## Milestones

```json
[
  {
    "title": "Turn Pedi N Nails into a real nail salon",
    "goal": "Rebuild the Westmount salon with five pedicure chairs, five nail tables, a polish wall, back rooms, finishes and sinks while keeping its shell, counter and seat positions."
  },
  {
    "title": "Run a studio on an appointment book",
    "goal": "Fill the salon from a saved book with practitioners, regular clients, walk-ins, late arrivals, clean-up times, payment and empty hours, and let the player book."
  },
  {
    "title": "Open the treatment rooms",
    "goal": "Build lash, skin, massage and tanning rooms with private doors, a lying pose and sheets, and replace the three painted doors at Skin 101 with working rooms."
  },
  {
    "title": "Build tattoo and piercing studios with original flash",
    "goal": "Deliver partitioned tattoo bays, piercing rooms and 288 original flash designs that are claimed once per studio and marked as gone."
  },
  {
    "title": "Fit out every studio in Waterloo and Kitchener",
    "goal": "Give all 113 listed studios and later additions a type, look and book, fit out each one whose unit exists on the map, and list every one still waiting with its reason."
  }
]
```

## Acceptance checks

### Common setup

No check has been run. I traced each through the code. Its milestone delivers any new call or control it names.

Milestone 1 delivers `node tools/things/beauty-nail-and-spa-interiors/check.mjs --through 1 --out DIR`. Later milestones raise the number. It drives the built game in Chrome on the Mac mini at 960 × 540 pixels, scale 1, on a loopback page with `?qa`, saves images, state and events, and fails on a browser error or missing event.

Use `prime` and `settle` from `src/things/capture-harness/browser.mjs` with a case of `when: 2026-10-06T13:00:00-04:00`, which is a Tuesday, `seed: 421` and `sky: Clear`. Start with fresh storage and book seed 12345. Use an unarmed standing student. `settle` calls `walk.go` with the pose and fails if the student was moved. Then wait for `studiosQA.inspect().ready`.

Milestone 1 also delivers the loopback object `walk.studiosQA` with `reset`, `book`, `setHours`, `setPerson`, `advanceTo`, `fault`, `inspect`, `mount` and `drain`. `reset` sets both studios' hours to 10:00 to 20:00 and gives the player $100.00. `advanceTo` uses the game clock's `skip`, because `waterloo.set` changes only the displayed time. A reload keeps only the saved book, so set the case, hours, faults and mounted rooms again. Unless a check gives inputs, press nothing.

Poses are in metres east and south.

- **P1, normal view at Pedi N Nails.** `go(371.608, 874.203, −0.894, 0.15)`, local (−1.0, 5.9), looking to the back of the room.
- **P2, wide view from the street.** `go(365.159, 879.109, −0.894, 0.08)`, 14 − 9.776 = 4.224 m outside the door.
- **P3, normal view at Skin 101.** `go(529.840, −571.222, −1.074, 0.12)`, local (0.2, 3.9), looking at the three doors.
- **P4, in the left treatment room, just past its door.** `go(534.404, −577.072, −1.074, 0.15)`, local (−2.769, −2.9).
- **P5, wide view from outside Skin 101.** `go(521.751, −571.247, −1.074, 0.08)`, 11 − 6.94 = 4.06 m outside the door.

In Node I ran the game's collision and camera classes on these points and swept 0.90 and 1.20 m routes through the new Pedi N Nails plan to all three back doors. No point is blocked, and the camera arms are 3.35, 4.85, 2.76, 0.43 and 4.85 m. P4 is behind the painted wall until Milestone 3. Nobody has rendered them.

Two test rooms have no place in the city. `mount` puts them in an isolated space with (0, 0) at the front left inside corner, x to the right and depth inward. A 1.20 m street door is in the middle of the front wall. The ceiling is 3.0 m.

- **T, tattoo room, 9.0 × 14.5 m.** The front 4.0 m is reception. Three bays of 2.60 m stand on the left, and two bays and a piercing room of 2.70 m on the right, which needs 5.20 + 2.70 = 7.90 m. A 0.10 m wall leaves 14.5 − 4.0 − 7.9 − 0.1 = 2.5 m at the back for service rooms. The middle route is 9.0 − 3.0 − 3.0 = 3.0 m wide.
- **M, treatment room set, 7.6 × 12.0 m.** The front 3.5 m is reception. Two rooms of 2.40 × 3.00 m stand on each side, with walls of 0.10 m. The corridor is 7.6 − 6.0 − 0.2 = 1.40 m. The rooms take 2 × 2.5 = 5.0 m and leave 3.5 m for service rooms.

For the detail comparison, capture the same frozen pose with all dressing at full detail, then with the automatic levels. No pixel may differ by more than 1 of 255 in any channel. For performance read `walk.info()` with this item off and on, taking the median of 600 frames after 120 warm ones. It counts calls, triangles, textures and geometries for the whole frame, so take the difference and add up texture bytes from the files. The phone profile is an 844 × 390 touch page on the same Mac, so it proves counts and not phone speed. This item may add at most 1 ms, 32 calls, 100,000 triangles and 32 MiB in the laptop profile, and 16 calls, 50,000 triangles and 16 MiB in the phone profile. All are chosen and none was measured, so the Milestone 1 builder first records today's figures at P1 and P3.

### Checks

1. Milestone 1, normal view P1. Expect five pedicure chairs on the left, five nail tables right of the centre aisle, the polish wall on the right and three closed doors in the back partition, one partly behind the counter. `inspect` must report 5 + 5 = 10 stations, eight `ready` and two `occupied` by the two seated patrons the room has today. The chairs must stand within 0.01 m of z = −5.044, −2.622, −0.200, 2.222 and 4.644 m. No old furniture remains. The rebaked light map must read at least 0.50 at all ten stations and in the four back rooms. A reviewer compares it with the Continuum sheets.

2. Milestone 1, wide view P2 at 13:00 and, after `advanceTo`, at 21:00 the same day. At 13:00 chairs, colour wall and counter show through the glass. At 21:00 it is closed and `inspect` reports a light multiplier of 0.10. No room geometry shows outside the walls. Run the detail comparison here and at P1.

3. Milestone 1, edge case. In Node, use `walk` from `tests/routes.mjs` to go from P1 to every client point, waiting seat and the washroom and back. Require 5 + 5 + 2 + 1 = 13 arrivals and no jump. In the game press E at the cleaning room door and require the `refusal` event and the word Locked. Run `tests/shops.test.mjs`, `tests/shops-seats.test.mjs` and `tests/city-retail.test.mjs`. Each of the 15 old seat points must have a seat within 0.30 m, and 20 free seats must exist while the two patrons sit.

4. Milestone 1, layout limits. Ask this item's own function for pedicure counts on walls of 1.29, 1.30, 7.80 and 20.00 m. Expect 0, 1, 6 and 12. Offer a unit of 2.0 × 2.0 m and expect `noFit` with the shortage, and no room. Withhold the `pedicure-chair` model and expect five reported missing stations, five usable nail tables, no substitute and a game that still starts. Ask for a station kind called `sauna` and expect `unknown`.

5. Milestone 1, performance at P1. Mount the 12 and 12 nail room as well. Expect dressing of at most 66,260 triangles in the laptop profile and 48,035 in the phone profile, textures of at most 21.4 and 5.4 MiB, and the common limits.

6. Milestone 2, normal view P1. Replace the day with these rows at 13:00, on seated patron rows with `resident` numbers. Client A has a pedicure on chair 3 without a liner and client B one on chair 1 with a liner. Expect both seated, two technicians working and eight stations free. `walk.crowd.selected` must hold the four numbers from the book. Advance to 13:45 and wait for both `finished` events. Chair 1 must be `ready` at 13:50 and chair 3 at 14:05. A quote for chair 3 at 14:00 must be refused with 14:15 as its first alternative. A quote for chair 1 at 14:00 must succeed.

7. Milestone 2, wide view P2. Use the seeded Tuesday and step through 10:30, 13:00, 15:00 and 17:45 with `advanceTo`. At each stop the occupied stations in `day` must equal the seated clients in the room. Reload at 15:00, set the case again for 15:00 and expect the same people, stations and end times. Reopen the page twice and require identical rows for the whole day.

8. Milestone 2, edge case for late and missed visits, at P1. Client C holds table 1 at 13:15 for a manicure and arrives at 13:24. Client D holds table 2 at 13:15 and arrives at 13:26. Walk-in E waits from 13:10. Give all other stations to blocked rows. C starts 9 minutes late, finishes at 13:24 + 35 = 13:59 and the table is ready at 14:04. Table 2 is released just after 13:25 and E starts there. D is 11 minutes late and is offered a later real gap. Expect one `missed`, no double booking and no charge to D.

9. Milestone 2, book arithmetic. Run one practitioner for 100,000 steps without closing, with every service four steps long. For U = 0.4125 require a share in use from 0.4025 to 0.4225, and for U = 0.936 from 0.926 to 0.946. Generate 52 weeks for Pedi N Nails. Require a regular who returns to the same technician 21 ± 7 days apart, zero overlaps, zero visits outside opening hours and no person in two places.

10. Milestone 2, the player and failure. At P1 walk to the counter, talk to the person there and book a plain pedicure at 13:15. `advanceTo` 13:15 and press E at the offered chair. Advance 9 minutes and stand up. Require one sale with a subtotal of 5000 × 9 / 45 = 1000 cents, 130 tax and 1130 in total. Repeat with `fault` holding the save at payment, reload and require one charge. Ask for a gel manicure and require a spoken refusal and no booking, because no result owner exists.

11. Milestone 2, performance at P1 with 10 clients and 10 workers supplied by the test. Subtract the cost of the same bodies in an empty room. Creating one branch day must take at most 2 ms, and an idle book at most 0.05 ms per frame. Both limits are chosen and not measured.

12. Milestone 3, normal view P3 at 14:00. Expect three working doors in the old places with their old numbers and a clear 1.20 m approach to door 3. Set room 1 free and room 2 in session. Door 1 stands 0.30 m open and shows part of a made bed. Door 2 is shut and refuses the player. Open door 1 with E, go to P4 and expect a bed, sink, trolley, lamp on an arm and finished walls. The mirror's light switch must still work at local (3.86, 2.28).

13. Milestone 3, wide view P5 at 14:00 and at 19:30, both inside the test's opening hours. Reception and the doors show through the front glass. No treatment client is visible from the sidewalk. Run the detail comparison at P3 and P5.

14. Milestone 3, edge case. Start at P3 at 14:00 with room 2 in session. At 14:10 use `fault` to force its door through this item's `breakage` provider. Within 1 s require the practitioner between door and bed, the opaque sheet in place in every frame of a 5 s capture, one `interrupted` and no charge. Require one perception event, an observation of it for both the practitioner and the client, and no gossip. Repeat with the door left alone. A 12 m conversation sound outside it must reach nobody inside. Then cut the power for 15 minutes with a massage in room 1 and a laser session in room 2. The massage continues and the laser session is rebooked.

15. Milestone 3, all room uses. Mount M as `lash`, `skin`, `massage` and `tanning`. Each has four rooms, a sink in every lash, skin and massage room, a 1.20 m route and a cleaning room. The tanning envelope of 2.20 × 2.40 m fits inside each room. View each from (3.8, 1.0) looking inward and from (3.8, 6.0) looking back. Dressing in M must stay within the common limits.

16. Milestone 4, normal view in T from (4.5, 2.5), looking inward with pitch 0.12. Expect five bays, a piercing room, two bay sinks because 5 / 4 rounds up to 2, a jewellery case and framed flash. Press E at one sheet and read all six designs. A reviewer compares the bays with the Perfect Image photographs and confirms that no design copies one there.

17. Milestone 4, wide view in T from (4.5, 9.0) looking back to the street, with 40 sheets hung. The service wall at 11.9 m leaves the camera 2.9 m. The contact sheet of all 48 must show 288 different drawings in eight clearly different hands. A reviewer checks every pair that an image hash finds close. Run the detail comparison here.

18. Milestone 4, edge case. Two clients ask for design 7 in the same tick. One wins and the other gets `taken`. Afterwards expect one red dot beside design 7 and none elsewhere. Reload, mount T again and expect the same. Tear that sheet, reload and expect it still torn. Skip three days and expect each finished flash visit to have claimed exactly one design. A request from a person aged 17 is refused.

19. Milestone 4, performance in T and in a mounted room with 10 bays. Expect dressing of at most 65,300 triangles in the laptop profile and 49,550 in the phone profile, with one flash atlas loaded. After the room has left `walk.rooms.live`, textures and geometry return to the counts before entry.

20. Milestone 5, count. Run `audit('waterloo')` and `audit('kitchener')` on the committed list. Require 45 and 70 premises, 113 studios of types 42, 6, 34, 18, 4 and 9, two excluded supply shops and no duplicate key. Later changes appear as separate lines. Today's map gives 6 premises with a building and 109 `noBuilding`. The first number may only grow. Every studio with a unit has a station and a sink, and every other has a printed reason.

21. Milestone 5, normal view. Visit Pedi N Nails, Skin 101, Mader's, Sunshine, Enjoy Beauty and Jenny Nail and Beauty at Friday 16:30 local time. List any of the last four that tenancy has not given a unit and check the rest. Add T as Ink Den, T as Perfect Image and M as `tanning`, because no such studio stands on today's map. Stand 1 m inside each door and look inward with pitch 0.12. Each must match its evidence and show the clients its book lists then. No two within 500 m share finish set, feature wall and counter unless they are one chain.

22. Milestone 5, wide view. Stand outside, 8 m from the front door of each visited studio that has a building, or at the building entrance for one upstairs or below ground. If `settle` reports a displaced pose, move along the front. Repeat with `sky: Rain` at 20:30, with half of them open by `setHours`. Open studios are lit and closed ones dim.

23. Milestone 5, edge case and performance. Walk from 12 m outside to the counter of Enjoy Beauty and of Jenny Nail and Beauty, which stand about 5 m apart, then turn and leave. If they have no unit yet, use Pedi N Nails and list the gap. Only rooms in `walk.rooms.live` may hold dressing. Hold one dressing file for 5 s and leave first. It must be dropped. Generate both cities for 7 days and require zero overlapping people. With nobody near a studio, all 113 books may use at most 0.05 ms per frame, chosen, and the common limits hold.

## Out of scope

- The chairs, tables, beds, basins, dust collectors and machines as models belong to `salon-and-spa-fixtures`.
- Hair salons and barbers belong to `hair-salon-and-barber-interiors`, and working motions, skill and careers to `personal-service-workers`.
- Marks and make-up on bodies belong to `jewellery-tattoos-and-makeup` and `haircuts-tattoos-and-beards`.
- Unit outlines, identity, hours, wages and payment rules belong to the services named above, and street signs, storefront glass and doors to their own items.
- Medical procedures, infections and allergic reactions are not simulated. Beauty supply shops are not covered.
