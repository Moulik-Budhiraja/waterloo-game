# Standalone fast food buildings with drive-thrus

## Summary

This item builds the freestanding burger, coffee, chicken and pizza restaurants of Waterloo and Kitchener, with the order station, service windows, mobile order stalls and patio that make a drive-thru work. Every building uses one of our own brands, so no real chain name, logo, colour scheme or trade dress appears on it. The first pad is the coffee shop at 151 Columbia Street West, the only freestanding drive-thru restaurant inside the current map. Four building families, fitted to surveyed footprints, then cover the other 53 pads that OpenStreetMap (OSM) shows today, plus any the coverage audit finds. The item also publishes the path, stop points and window states that `drive-thru-queues` needs to run the breakfast line.

## References

All pages and data were read on 24 December 2026. No footage was timed. Figures marked "chosen" are design choices, not measurements.

- [OpenStreetMap through the Overpass API](https://overpass-api.de/api/interpreter), data timestamp 2026-12-24T10:28:06Z. The query took `amenity=fast_food`, any `drive_through` tag and `service=drive-through` ways, and split them by municipal boundary. It shows which outlets are pads, their footprints and their lane lengths. Take the inventory in Coverage and the family sizes.
- [Kitchener Zoning By-law 2019-051, section 5](https://app2.kitchener.ca/appdocs/Zonebylaw2019/PublishedCurrentText/SECTION%205%20-%20Parking,%20Loading,%20and%20Stacking//Section%205.pdf), section 5.11 and Table 5-7, current text. It requires 13 stacking spaces for a restaurant, each at least 2.6 × 6.5 m, no stacking lane within 3 m of a street line, and normally none in a front yard. Existing lanes are exempt. Take these for Kitchener pads and for the test site.
- [Waterloo Urban Design Manual, supplemental guidelines](https://www.waterloo.ca/media/vjuhjmwt/supplemental-guidelines.pdf), section 3.1.7. It recommends 10 to 13 spaces of 6.0 m, measured from the last pickup window to the lane entrance, and lanes 3.5 to 4.5 m wide. Its photographs, several from Kitchener, show pickup canopies and planted screens. Take the lane width, the planted strip and the canopy over the window.
- [Waterloo Zoning By-law 2018-050, general regulations](https://www.waterloo.ca/en/government/resources/Documents/Zoning-bylaw/Web-PDFs/2018-050/2018-050_General_Regulations.pdf), section 3.D.4. It limits noise from an intercom order station within 100 m of a dwelling. It sets no minimum number of stacking spaces. Take the rule that speakers point away from homes.
- [Ottawa Urban Design Guidelines for Drive-Through Facilities](https://documents.ottawa.ca/sites/default/files/documents/con029023.pdf), May 2006. It asks for clear customer doors, 2.0 m walkways, an escape lane, and 3.0 m of planting beside a street. It also shows staff rooms with windows and detail on the back wall. Take the finished rear elevation.
- [26th Annual Intouch Insight Drive-Thru Study](https://go.intouchinsight.com/hubfs/website/intouch-insight/resources/reports/drive-thru/2026-intouch-insight-drive-thru-study-report.pdf), 2,145 visits in June and July 2026. The visits were in the United States, so treat its times as a starting point for Ontario. It gives station counts, times, and the share of digital boards.
- [Starbucks sign plan, Whitewater, Wisconsin](https://mccmeetingspublic.blob.core.usgovcloudapi.net/whitewatwi-meet-e5309aa1146e4d16a54ac3aab6adc954/ITEM-Attachment-001-10d4beb4d46b48c18d9307a07e201aa9.pdf), a municipal planning file. It lists real equipment sizes for a two-lane site: a pre-menu board, a three-panel board, clearance bars and three pickup signs. Take the sizes and ignore the branding.
- [Quikserv drive-thru guide for architects](https://www.quikserv.com/designing-an-effective-drive-thru-an-architects-guide-part-i-of-iii/) and the [Covenant window guide](https://covenantsecurityequipment.com/blogs/news/drive-thru-window-dimensions-costs-common-questions). They give a window bottom 32 to 36 inches above the lane, a lane 10 to 12 feet wide and 9 feet of clearance. Take the sill height.
- [Quikserv pass-through window specification](https://www.arcat.com/specification/quikserv-40879/08_56_19qsv). A search summary of this and dealer pages gave a self-closing single slider with a rough opening of 47 7/8 × 43 7/8 inches. Take that opening after confirming it on the sheet.
- [Passenger vehicle 180 degree turning path](https://www.dimensions.com/element/passenger-vehicle-180-degree-turning-paths-radius). A search summary gave a minimum inner radius of 4.39 m. Take 4.5 m.
- [Samsung OH55A-S outdoor display](https://www.samsung.com/lb/business/smart-signage/outdoor-signage/outdoor-signage-oh55a-s-fhd-4k-3500nit-ip5x-lh55ohaesgbxen/). A search summary gave 1254.2 × 725.6 × 85.3 mm, 31.5 kg and 3,500 cd/m². Take the size of a digital menu panel.
- [Up-n-Atom Burger in Grand Theft Auto V](https://gta.fandom.com/wiki/Up-n-Atom_Burger). A fictional chain with its own slogan, menu and architecture reads as a real one. Take that approach to identity, and make our buildings more useful up close.
- In this repo: `src/city-retail-front.ts`, `src/city-retail-plan.ts`, `src/city-retail-rooms.ts` and `src/city-fuel.ts` draw the current coffee shop. `tests/city-retail.test.mjs` holds its photographed west wall sign positions. `stationTrim` in `src/city-retail-front.ts` already draws a painted drive-thru window, shelf, awning and sign on the east wall, but gives no source or date for them.

## Player experience

The player walks south on Phillip Street before eight in the morning. A low building with a lit sign stands by itself behind its cars. A lane bends around its east side. The menu board glows beside the lane, and a pickup window slides open under a small canopy. A staff member leans to the sill, and the glass closes by itself once the opening is clear. The game has no staff member at this window today, and this item does not add one, so the alcove is empty until the staff owner places somebody there. The player can follow the lane on foot, read the prices on the board, stand by the speaker post and look through the pickup window at the counter. In a car, the lane fits, the speaker is within reach of the driver's window, and the sill is level with the driver's arm.

In the good version, each pad explains itself without any prompt. The public door faces the parking, the walkway crosses the lane where drivers can see it, and the back of the building has a service door, a meter, vents and stained concrete. Two coffee shops from the same brand share materials and signs but have different footprints, because each follows its own survey. At night the dining room can be dark while the drive-thru stays lit. Hitting the menu board with a car breaks it, and it stays broken.

In the bad version, one box is stamped across both cities, the lane passes through the wall at the corner, the window is painted on, and the board shows blurred filler text. A car stops 1.7 m from the window. A familiar chain logo has been changed by one letter. From the fast-travel camera the pads vanish or change colour.

## Behaviour and numbers

### What counts as a pad

A **pad** is a building that meets all of these rules:

1. Its footprint is 60 to 700 m² (chosen, because it admits every small freestanding outlet in the survey and excludes the seven buildings from 714 to 2,920 m²).
2. No other building is within 0.30 m of its outline (chosen, because OSM party walls match within that distance).
3. It holds one food branch, or two that share a kitchen.

A drive-thru on the end of a plaza or in a larger building is an **end cap**. It uses this item's order station and windows on a wall owned by `storefront-kit`, and this item draws no building there. If footprint and photograph disagree, the newer dated source decides. If neither has a date, the municipal footprint decides.

### Four families

The survey footprint always sets the plan. The family sets how that plan is massed, clad and glazed. The template sizes below are used only on the test site and where no footprint exists.

| Family | Template, m | Source of the size | Main height | Raised part | Service |
|---|---|---|---|---|---|
| Coffee | 19.8 × 14.8 | Medians of 33 coffee rows, taken separately | 4.6 m parapet | 5.8 m entry block | One window |
| Burger | 25.1 × 14.6 | Medians of 18 burger rows, taken separately | 4.8 m parapet | 6.2 m corner block | Two windows |
| Chicken | 16.4 × 12.6 | The Kitchener outlet on way 153995018 | 4.5 m parapet | 6.0 m hipped lantern | One window |
| Pizza | 16.0 × 10.5 | Chosen, near the smallest tenth of coffee pads, because pizza needs little dining space | 4.3 m eaves | 6.4 m gable | One walk-up window |

Heights are chosen from a 3.0 m ceiling, 0.6 m for ducts and structure, and a parapet that hides rooftop units. When a survey height exists, as it does for the Columbia Street pad at 4.042 m, use the survey height and scale only the raised part. Omit the raised part if it would exceed the surveyed height by more than 0.25 m.

OSM shows no freestanding pizza place with a drive-thru. The pizza family therefore has no lane unless a record has evidence of one.

### Lane path

This item owns the **path**, which is a centre line, a width and named stops. `drive-through-lanes` owns the pavement, curbs, arrows and clearance bars that follow it. If that item has its own surveyed centre line for a site, its line wins and the stops are projected onto it again.

- Traffic goes counter-clockwise, so the driver's left side faces the building.
- Width is 3.5 m, the lower end of the Waterloo guideline. An existing surveyed width wins.
- The inside curve radius is at least 4.5 m, so the centre radius is 4.5 + 1.75 = 6.25 m.
- A corner needs 0.60 m of clear space from the building to the lane edge (chosen, for a 0.15 m curb, a bollard and body overhang). With a centre line offset of `o` from both walls, the building corner is √2 × (6.25 − o) from the arc centre. At o = 3.5 m this is 3.889 m, which leaves 4.5 − 3.889 = 0.611 m. The default offset is therefore 3.5 m. At o = 3.4 m the space is only 0.470 m, so validation rejects it.
- The lane edge is then 3.5 − 1.75 = 1.75 m from the wall. That strip holds planting and the order station.
- A service window sits in a bay that projects 1.45 m, so the lane edge is 0.30 m from the glass. Where a straight surveyed lane already passes within 0.60 m of the wall, the window is flush and there is no bay.
- Overhead objects within the lane width stay at least 2.90 m above it. This clears the 2.59 m (8 feet 6 inches) sign and the common 2.74 m (9 feet) limit.

### Stops

| Stop | Rule |
|---|---|
| `entry` | The start of the path |
| `order` | 12.2 to 40 m of path before the first window. The lower limit is the 40 feet in trade guidance. The upper limit is chosen to hold no more than six cars |
| `pay` | Only at sites with two windows, 6.5 m before `pickup`, one Kitchener stacking space |
| `pickup` | The last window |
| `exit` | The end of the path |

At a window, the near side of the car stops 0.45 m from the glass (chosen, an easy arm's reach that still allows for steering error). For a car 1.85 m wide, the car's centre is 0.45 + 0.925 = 1.375 m from the glass. At `order`, the near side is 0.67 m from the speaker post. Stops give the glass or post point, the near-side line and the heading. The vehicle's owner turns these into a pose from its own width and driver socket. Cars wider than 2.20 m, including mirrors, are refused by `fits`.

Use two stations, one speaker and one window, unless evidence shows otherwise. In the study, 1,743 of 2,145 visits (81%) used two stations, 206 (10%) used three and 193 (9%) used one. Burger pads of at least 320 m² use three, which is chosen because their longer kitchens can support a separate pay window.

Stacking capacity is the path length from `entry` to the last window, divided by the city's space length and rounded down: 6.5 m in Kitchener and 6.0 m in Waterloo. The value is reported, never forced. Existing Kitchener lanes are exempt from the 13-space rule, and Waterloo has only a guideline.

### Order station

- **Main menu board.** The cabinet is 2.44 m wide, 1.08 m high and 0.25 m deep, with its top 1.56 m above the lane. Its centre is 1.8 m past the speaker and 0.85 m from the lane edge, turned 30 degrees towards the arriving driver. In the 1.75 m strip it takes 0.85 ± (1.22 × sin 30° + 0.125 × cos 30°) = 0.85 ± 0.718 m, which fits from 0.132 to 1.568 m.
- **Digital version.** Three 0.726 × 1.254 m portrait panels stand on one frame 2.30 m wide, with the top at 1.90 m. The strip needs 0.85 ± 0.683 m by the same formula. When there is no evidence, a stable hash of the branch key makes the board digital at the study rates: 58.8% for burger, 57.4% for coffee and 32.3% for chicken. Pizza uses the static board.
- **Pre-menu board.** It is 1.05 × 0.74 m with its top 1.55 m above the lane, and it stands 6.5 m before `order`. Leave it out when the path has less than 8 m before `order`.
- **Speaker post.** It is 1.07 m high, 0.35 m from the lane edge. The head is 0.28 m wide, 0.30 m high and 0.22 m deep, enough for a common 8 × 10 × 11 inch drive-thru speaker laid on its side. The grille centre is 0.92 m high.
- **Confirmation screen.** A 0.30 × 0.20 m screen sits on the speaker head at coffee and burger pads. The study found one on 58.6% of beverage and 58.7% of classic visits, so assign it by a second stable hash. The chicken rate is 12.4%.
- **Order canopy.** Coffee and burger pads built or rebuilt since 2015 get a cantilever roof of 2.4 × 1.6 m with its underside at 2.90 m (chosen, because newer sites shelter the speaker). Older or undated pads have none.

`menu-boards-and-food-displays` owns the printed and lit faces, prices and readable items. This item owns the cabinet, frame, post and mounting plane. Without that owner, a simple face lists four to eight items from the branch's existing `src/shops-menu.ts` entry.

### Service window

The rough opening is 1.216 × 1.114 m, from the 47 7/8 × 43 7/8 inch unit. The sill is 0.86 m above the lane, inside the 0.81 to 0.91 m (32 to 36 inch) range, so the head is at 1.974 m. One leaf slides sideways over a fixed leaf. A steel shelf 0.25 m deep sits inside the glass line, so it cannot hit a mirror.

The leaf opens in 0.45 s and closes in 0.90 s (chosen, a quick push and a slower self-closing track). It starts to close 0.6 s after the opening is clear. If an arm, item or body enters while it is closing, it stops within one physics step, reopens and waits again. It cannot trap anyone. A closed window has no player interaction in this item. Knocking belongs to `staff-door-and-window-access`, which has no spec yet, so a knock does nothing until that item is built.

At Columbia Street the new window centre is (225.221, −772.511), 5.305 m further along the lane than the painted one at (227.624, −767.781). This position is chosen. The painted window is only 15.874 m along the lane, so the 12.2 m order rule would push the order stop back to 3.674 m or less, almost onto the bend at 3.005 m. Milestone 1 deletes the painted frame, both leaves, shelf, awning and sign, and closes the wall behind them. The old awning's underside is about 2.50 m above the lane and overhangs its edge by 0.457 m, which breaks the 2.90 m rule. Milestone 4 checks the position against dated imagery and moves the window and both stops if the imagery disagrees.

The lane beside the new window is at about y 8.12 and the floor is at 8.172. The sill is therefore about 0.81 m above the floor and the canopy underside about 2.85 m. The drive-thru brand sign is 1.60 × 0.40 m, centred 3.275 m above the floor, between the canopy and the fascia that starts at 3.60 m (chosen, because it is the only free band of wall). The builder reads the lane height with `ground.at` and does not copy these rounded values.

A small canopy projects 0.90 m over the window with its underside at 2.90 m, and it stays clear of the 2.20 m vehicle limit. Two yellow pipe bollards, 1.0 m high and 0.114 m across, stand 0.15 m outside the lane edge and 0.30 m beyond each end of the bay. `bollards` owns them. If it is absent, this item draws plain ones with the same collision.

### Doors, glass, walkway and patio

- One public entrance faces the parking, with a pair of 1.00 × 2.284 m leaves from `storefront-kit`. Its threshold is step-free. A second public door is added only with evidence.
- A solid service door, 1.10 × 2.16 m, stands on the wall furthest from the public entrance that is not under a window. If all walls qualify equally, use the longest, then the lowest edge index.
- Glazing fills 55% to 70% of the public front and 25% to 40% of the side with seating. The kitchen side has none except the service window. These are chosen from the plain kitchen and open dining room split that the guideline photographs show.
- The walkway from the public pavement is at least 1.5 m wide, or 2.0 m on a new site. If it crosses the lane, the crossing is at least 6.5 m from a building corner, measured along the path, so drivers can see it.
- The **patio** is used when OSM, a photograph or a site plan shows one. An inferred patio needs a free rectangle of 6.0 × 4.0 m on a public side, clear of the lane, the 1.5 m walkway and the parking. It has a concrete slab, a 1.07 m steel rail and one 1.2 m gap on the entrance side. Furniture belongs to `patio-and-outdoor-furniture`. Without it, the slab and rail stay empty. An inferred patio's furniture is stored from 1 November to 14 April (chosen for local frost), and the slab and rail remain.

### Mobile order stalls

`surface-parking-lots` has no mobile order type, so these are its `reserved` stalls with the holder `pickup:<branch>`. Choose stalls by the shortest walk to the public entrance, then the lowest record number. Never use accessible, EV or hatched cells. Without evidence, a lot with 20 or more ordinary stalls gets three, matching the count in the Whitewater file. A lot with 10 to 19 gets two, and a smaller lot gets none (both chosen, to keep at least 80% of stalls open). The Columbia Street lot has 12 stalls in `campus.json`, 11 of them ordinary, so it gets two. Each has a 0.457 × 0.305 m sign on a post, with its lower edge 1.5 m high. The words are "Mobile order pickup" and the brand's mark.

An active mobile order may hold one stall for 15 minutes from arrival (chosen, about three times the study's 5 minute 24 second drive-thru visit). When time runs out, the lot's own rules apply. An ordinary driver who parks there is treated by the lot as using someone else's reserved stall. No order service exists yet, so until one calls `holdStall`, the stalls stay empty of arriving traffic and the player can still drive into them.

### Hours and lighting

The commercial tenancy record has a separate drive-through channel. The lane is open only when that channel is open. If it is unknown, use the branch's hours and mark the result `inferred`. If both are unknown, show the site as open in daylight, print no hours and mark it `unknown`. Hours include the opening minute and exclude the closing minute.

| State | Dining room | Board and speaker | Window |
|---|---|---|---|
| Open | Lit, door unlocked | Lit | Works |
| Drive-thru only | 20% of normal light, door locked | Lit | Works |
| Closed | Security light only | Board off | Shut and dark |
| No power | Dark | Off | Shut, can be moved by staff |

A lit static board is 350 cd/m². A digital board is 3,000 cd/m² in sun and 300 cd/m² at night, below the Samsung maximum of 3,500. All are chosen to keep white menu text readable without bloom. `night-light-rendering` supplies light cast on the ground, and `exposure-and-tonemapping` supplies the camera response.

### Impacts and damage

Each part is separate, with its own material and collision. The breaking energies below are chosen to match an ordinary slow parking hit.

| Part | Mass | Leaves its base at | What happens |
|---|---|---|---|
| Menu board | 120 kg | 23.1 kJ | Tilts on its feet, then falls away from the hit. The lights go out |
| Speaker post | 18 kg | 6.0 kJ | Shears at the base. The wire keeps it within 1.2 m |
| Patio rail panel | 32 kg | 5.0 kJ | Folds and drops |
| Mobile order sign | 9 kg | 1.5 kJ | Bends flat |
| Window canopy | 45 kg | 12.0 kJ | One bracket fails first and it hangs |

A 1,500 kg car reaches 23.1 kJ at 5.56 m/s (20 km/h), because ½ × 1,500 × 5.56² = 23,185 J. It reaches 6.0 kJ at 2.83 m/s, about 10 km/h.

The game has no breaking energy, part mass, bending or shearing for fixed parts today, so this item adds the rule itself:

1. Register each part with `DamageModel.registerPart` under a stable key, with kind `fixture` and profile `metal`, and bind it to this item's damage owner with `bindOwner`. An unknown profile silently becomes masonry with only a warning, so the check tool fails on one.
2. Listen to `on('impact')` from `physics-and-ragdoll`. The energy is ½ × the other body's mass × the square of the event's `closing` speed. Do not use the event's own `energy` field, which is the solver's contact figure.
3. Below the limit, the part stands and the existing damage model gives it ordinary impact points. A 1,500 kg car at 5.4 m/s gives a dose of floor(5 × 5.4) = 27, so a metal part loses 13 of its 100 points and shows a dent or scrape. The car stops or slides along it.
4. At or above the limit, wait for the next `beforeStep`. Then set the part to 0 points with one `applyBatch` operation of cause `explicit` and dose 200. Metal loses half the dose, so this removes all 100 points at once; steel would lose only 50, which is why the profile is `metal`. Remove the fixed shape, set `breached` on its barrier so its static world body goes too, and register a loose body with the mass in the table. `applyBatch` is refused while damage events are being delivered and when the revision is old, so read the part again just before each call.
5. The solver has already stopped the car against the fixed part. Give back the speed it should have kept, √(v² − 2E ÷ m), along its old direction with `impulseAt`, in the same step.
6. A part that reaches 0 points through several smaller hits also leaves its base.

Bending, folding, hanging and the 1.2 m wire are this item's own finished poses or joints made with `joint`. The car's damage comes from the impulse that the solver reports, through `vehicle-damage-and-deformation` once that item is built. A 75 kg person at 6 m/s, a chosen upper test speed, carries 1.35 kJ, which is below every limit in the table. The game also skips damage from contacts between a person and a fixed part, so a running player neither marks nor moves one. They take their normal impact reaction. Glass follows the existing `damage-model` pane rules, and walls follow `building-destruction-layers`. That item and the vehicle damage item are not built, so until they are, walls do not break and cars show only the damage they show today. Broken parts stay until their repair owner replaces them, never while the player is within 60 m or can see them.

### Budgets

| | Under 35 m | 35 to 120 m | Beyond 120 m |
|---|---|---|---|
| Triangles, this item's parts per site | 14,000 | 3,500 | 800 |
| Colour draws, this item's parts per site | 10 | 6 | 3 |

The shell and storefront keep their owners' budgets. Triangle error stays under half a pixel at each change. The harness cameras have a 56 degree vertical field, but the player camera is 55 degrees outdoors, which is stricter. In a 900-pixel view, 55 degrees gives 450 ÷ tan 27.5° = 864 pixels for each metre at 1 m. Half a pixel is then 20.3 mm at 35 m and 69.4 mm at 120 m, so the limits are 20 mm and 69 mm.

All triangle, draw, time and memory limits here are chosen. None has been measured in the game. Milestone 1 first records the frame time, triangles and draws of the current building in the Columbia window and Columbia wide views, and saves them with the check results.

The densest group in the survey has three food drive-thru buildings within 120 m of one of them, four within 300 m and five within 600 m, on King Street North in Waterloo. Its worst case for this item is one near, two middle and two far sites: 14,000 + 2 × 3,500 + 2 × 800 = 22,600 triangles and 10 + 12 + 6 = 28 draws.

All families share one set of 2048 × 2048 colour, normal and packed material maps at 8 bits per texel. Each is 4 MiB, or 5.33 MiB with mipmaps. One 2048 brand sheet makes four, for 21.3 MiB in total with ASTC 4×4 or BC7. There are no textures per site.

## States and edge cases

- **Loading.** The old building stays until the new shell, storefront, signs, parts and collision are all ready, then they change in one frame through `Architecture.live` in `src/buildings.ts`, which holds one group for each building. After a failed load, retry once after 2 s. At 18 s, keep the old building and report `failed` (both times are chosen). A result from an older revision is thrown away.
- **Failure at startup.** In `src/things/feature-modules/index.ts`, one `setup` that throws stops every feature and the map with it. This item's `setup` therefore registers its calls and returns at once, loads assets afterwards, and turns every asset or record error into `failed` for that pad. Its `update` must not throw either, because that releases this item and everything that depends on it.
- **Cancelled or restarted.** Leaving the area during a load cancels it and releases its assets. Coming back starts a new revision. Only the newest can publish.
- **Rollback.** Restoring the old site restores its drawing and its physics walls and barriers together. Resident sight reads those walls directly, so it needs no separate step. The building has no skyline range, because `src/city-skyline.ts` skips buildings lower than 12 m. Two versions are never solid at the same time.
- **Player in the new geometry.** If the player, a resident or a vehicle overlaps a new solid part, hold that part's collision until the space is clear. If this lasts 5 s, publish without the part and report it.
- **Lane too tight.** If a surveyed path misses the 4.5 m radius or 0.60 m corner space, keep the survey line, set `fits` from its true width, and flag the record. Never move a real wall. For an inferred path, move the lane out by 0.1 m at a time, up to 6 m from the wall. If it still fails, the pad has no lane.
- **Blocked lane.** Fallen boards, wrecks and people make `laneState` return `blocked` with the first blocked distance. `drive-thru-queues` decides what drivers do.
- **Closing with cars waiting.** At closing time the order stop shuts. The windows keep serving until every car already accepted at `order` has passed `pickup`, or for 20 minutes (chosen, about four study visits), whichever is first.
- **Power failure.** The board, speaker and lights go off together. A leaf in motion finishes closing under its own spring. When the power returns, the window stays shut until staff open it.
- **Window broken.** It returns `broken`, stops serving and has no moving leaf. Glass on the sill does not block the car.
- **Pay window lost.** If `pay` is broken and `pickup` works, the site becomes a two-station site until repair. If `pickup` is broken, the lane closes.
- **Two brands in one building.** Way 264542375 holds a chicken and a Tex-Mex branch. It has one shell, one lane and one kitchen, with both signs. The branch with the lower OSM ID holds the lane record. The other shares it.
- **Tenant changes.** A new branch swaps signs, colours and menus, and keeps the building. If the new use is not food, windows and lane parts are removed and the wall is closed with a patch in matching material.
- **Snow and rain.** The stop points stay the same. The surface owners change grip and cover. Boards and signs keep their print and take streaks and rime from `surface-weather-layer`.
- **Saving.** Broken parts save in the damage model by stable part key. After a reload, a part shows as broken only once it has been registered and bound again, so register all parts of a pad, read each with `readPart`, and only then draw and collide it. A fallen part returns at its last resting pose, which this item saves beside the key. Stall holds save the holder and the end time. Window motion is not saved. A window reloads shut.
- **Animals and people at the window.** Anyone in the opening stops the leaf. A person who climbs onto the 0.86 m sill can go in if the leaf is open, and the staff and access owners respond.

## Interfaces

Code goes in `src/things/fast-food-pad-buildings/`, Blender scripts, records and checks in `tools/things/fast-food-pad-buildings/`, and exports in `public/assets/things/fast-food-pad-buildings/`.

### What this item offers

| Call | Result |
|---|---|
| `pad(id)` | Family, brand, building, branches, evidence, revision and state |
| `padsIn(bounds)` | Pads and end caps, ordered by ID |
| `laneOf(id)` | Centre line, width, stops, capacity and the owner of the line |
| `laneState(id)` | `open`, `closed`, `blocked` or `none`, with the reason |
| `fits(id, vehicle)` | Whether width, height and turning radius fit the path |
| `window(id, stop)` | `shut`, `opening`, `open`, `closing` or `broken`, and the hand-over point |
| `claimWindow(id, stop, holder)` | A lease to open, hold and close it. One holder at a time |
| `holdStall(id, holder, until)` | A mobile order stall, or `none-free` |
| `brandOf(branch)` | The approved name, colours, marks and slogan |
| `subscribe(filter, listener)` | `padReady`, `padChanged`, `padFailed`, `laneChanged`, `windowChanged`, `stallHeld`, `stallReleased` |

An unknown pad, stop, holder or event name returns `{ok:false, reason:'unknown'}` and logs one error. It never does nothing in silence. Listeners run after the change is complete, each inside its own catch, so one that throws does not stop the others. They must only record the change and leave slow work for their own `update`. `holdStall` can hold only stalls reserved as `pickup:<branch>` and refuses every other stall, including other reserved ones.

A lease ends when its holder releases it, disappears or is cancelled. If two callers ask in the same step, the car furthest along the path wins, then the lower holder ID.

`drive-thru-queues` is the only item that depends directly on this one. It should use `laneOf`, `laneState`, `fits`, `claimWindow` and `windowChanged`. It owns every car, the order of the line, ordering, paying, overflow to the street and the player's place. Pass it the study's average times for two stations as a starting point: 1:19 waiting, 2:32 from order to window and 1:40 at the window, a total of 5:31. The study's beverage visits were all made between 5:00 and 10:29 a.m. and averaged 5:41.

### What this item uses

None of the five dependencies is built; each has only a spec. Until each one is, a small wrapper in this item's folder gives the same result. This item imports the wrapper directly. It must not list the missing item in `requires`, because the feature host then throws "Missing or cyclic dependency" and nothing starts, and `ctx.get` works only for listed items. When the real item is built, one code change adds it to `requires`, switches the import and deletes the wrapper. There is no switch while the game runs.

| Owner | Used for | If it is missing |
|---|---|---|
| `building-shell-generator` | Walls, roof, cuts and structure through `planShell` and `stageShell` | A plain shell from this item's Blender script with 0.24 m walls and the same cuts |
| `storefront-kit` | Public front, glass and doors through `bind`, `frontage` and `apply`, with separate public and drive-through reservations | The existing `streetGlass` and the exterior door family |
| `business-signage-family` | Wall signs through `bindFrontage`, 4.80 × 0.72, then 3.20 × 0.60, then 1.60 × 0.40 m | The existing `signs.sign` call |
| `commercial-unit-tenancy` | Branch, hours and approved public name through `unit`, `branch` and `hours`, which has a drive-through channel | A checked table in this item's records |
| `surface-parking-lots` | `aislesOf`, `stallsOf`, `blockStalls`, `claimStall` and outline exclusions | The rows in `campus.json`, read only |

`damage-model`, `night-light-rendering`, `level-of-detail`, `sign-face-generator`, `material-library`, `world-streaming`, `save-state` and `game-clock` are already built and are used through their public modules.

### What changes in the current game

The Columbia Street pad is shop 143670689, `PETRO_TIMS` in `src/city-retail-plan.ts`. Milestone 1 affects these places:

- `gasFront`, `stationTrim` and `stationSteps` in `src/city-retail-front.ts` also draw the Shell shop next door. Split off only this shop, and leave Shell unchanged.
- `src/shops-front.ts` calls `streetFront` to draw the front and `streetProps` for its collision, and `streetProps` calls `stationSteps`. Both callers must reach the new builder for this shop, or the drawing and the collision will differ.
- Keep the internal shop key `Tim Hortons`, `b.shop` and shop 143670689, so food, inventory and saved IDs do not change. Everything the player reads goes through `brandOf`.
- Change the drawn name in `src/city-retail-plan.ts` (the tenant row), `src/city-retail-front.ts`, the forecourt pylon in `src/city-fuel.ts`, `src/things/map-icon-set/campus.ts` and `tools/map.mjs`. `tools/city-marks.mjs` draws the real logo and needs the new mark.
- In `src/city-retail-rooms.ts`, change the zone caption, the wall label and the drawn title of the three menu boards. `title()` in `src/interiors.ts` shows a zone caption or `b.shop` to the player, so map that result too. The room keeps its Petro-Canada store and that name.
- `src/shops-menu.ts` keeps its key, but this shop's board needs its own product names, because some of the current ones are real product names, such as "Iced Capp". Add a new entry for this shop's board and leave the old one alone, because the campus kiosks use the same name.
- `src/things/phone-network-and-numbers/v1.ts` lists this shop under its old name. That file is a frozen survey whose rows fix the phone numbers, so do not edit it. Map the name where `network.ts` in that folder looks up a listing for display, and leave the key alone.
- The `blocks` and `shops` rows in the generated `campus.json` also hold the old name. Leave them as source data and map the name wherever it is shown.
- Sign text comes from a prebuilt atlas. A name that is missing from it logs "Missing sign" and draws a blank. After adding the brand names, run `npm run signs`, which rewrites `signs.json`, `signs.webp`, `posters.webp` and the `campus-building-registry` copy, `signage.json`.
- Coffee kiosks on campus in `src/davis-atrium.ts`, `src/languages.ts` and `src/slc.ts` use the same words and stay as they are.
- `tests/city-retail.test.mjs` calls `streetFront` with a mock and looks for the old sign words. Point the west wall test at the new builder and find the sign by role. Keep both of its position checks: the coffee sign centre at (285 − 238) ÷ 173 of the west wall with width 58 ÷ 173, and the convenience store sign at (349 − 238) ÷ 173 with width 36 ÷ 173, each within 0.026. Three other tests in the file call `streetFront` for other shops and must keep working.
- The four walk-in tills, the three pump lanes and the check that `l.b.shop` is the old key pass unchanged. The file's 17 customer stalls are the total of this lot and the Shell lot. The forecourt signs for Shell, Petro-Canada, drive-thru and car wash must still appear twice each.
- The food directory anchors for this shop in `src/things/food-and-drink-items/directory.ts` stay in place because the room does not move.
- Rebuild the drawing and wall barriers for this building only. It has no skyline range, resident sight reads the walls directly, and world-streaming pages hold ground, not buildings, so none of those needs a rebuild while the ground stays the same.

The Petro-Canada canopy, pumps, pylon frame and fuel marks belong to `gas-stations`. Do not redesign them here.

## Coverage

### What the data shows

| Measure | Waterloo | Kitchener | Total |
|---|---|---|---|
| `amenity=fast_food` inside the city limits | 179 | 215 | 394 |
| Those tagged with a drive-thru | 9 | 20 | 29 |
| Cafés tagged with a drive-thru | 13 | 25 | 38 |
| Food outlets with a drive-thru | 22 | 45 | 67 |
| Drive-thru lane ways, all uses | 48 | 169 | 217 |
| Freestanding pads among the 67 outlets | 16 | 38 | 54 |

The wishlist gives 255 for Waterloo and 215 for Kitchener. Kitchener matches. The Waterloo count is lower inside today's municipal boundary, and the older search area is not recorded. The audit must print both numbers and explain the difference by element ID, without adding outlets to reach 255.

The 67 outlets are in 64 mapped buildings, and two have no mapped building. The 64 divide into 54 pads, three that touch a neighbour and seven larger than 700 m². Pad footprints run from 129 to 699 m², with a median of 279. Mapped lane ways lie near 44 pads. Among the 31 with one lane, the median mapped length is 90 m. Thirteen pads have more than one lane way, which can mean two lanes or one lane split into parts, so each needs a look at current imagery.

Of the other fast food outlets, 326 are points outside any footprint in the query. The data cannot say whether they are pads. Three with a footprint look freestanding without a drive-thru tag and need review: ways 7868641733 and 1626379693, both pizza, and 4955527245, a sandwich shop.

### Where they are

Only one pad is inside the current map: 151 Columbia Street West, node 648487908, on footprint 143670689. The burger and pizza shops in University Shops Plaza, the ice cream and chicken shops at Westmount Place and the burger shop on University Avenue all share a wall with a neighbour, so `storefront-kit` owns them. No Kitchener site is in the playable area. Those pads are built as complete records and checked as detached copies until the map reaches them.

### Finishing both cities

For every food outlet in both cities, the audit records one result: `pad`, `end-cap`, `unit`, `kiosk`, `closed` or `needs-evidence`. Each record has the element ID and version, city, footprint, family, brand, lane, stops, windows, patio, stalls and hours. Every field is `surveyed`, `photographed`, `tagged` or `inferred`, with its source and date. The final milestone allows no `needs-evidence` results among tagged drive-thrus. It lists the others by name.

The city comes from the municipal boundary, never the postal address. Hundreds of variations come from the footprints, four families, 15 brands, build period, window and station layouts, patio and wear. No footprint is copied to add variety.

## Art direction

### Our own brands

Each real chain among the surveyed drive-thrus maps to one fictional brand, so its sites match one another as they do in life. The map from factual branch to public brand is data that tenancy approves. The factual name stays out of the game's visible text and asset names.

| Brand | Food | Colours | Building feature |
|---|---|---|---|
| Tolbeck Coffee | Coffee | Moss green, oat, dark walnut | Slatted entry block |
| Dunmere | Coffee | Slate blue, cream | Tall corner window |
| Ferrin & Oat | Coffee | Ochre, charcoal | Brick chimney shape |
| Brannock's | Burger | Navy, butter yellow | Folded canopy edge |
| Big Otis | Burger | Teal, white | Round-cornered block |
| Fennimore's | Burger | Forest green, copper | Standing-seam mansard |
| Torvo Burger | Burger | Black, lime | Flat box with a light slot |
| Hobb Grill | Burger | Rust, pale grey | Zigzag parapet |
| Carver Dell | Sandwich | Plum, wheat | Timber posts |
| Pell's Chicken | Chicken | Sky blue, sand | Hipped lantern |
| Hen & Ladle | Chicken | Mustard, ink | Gable with a round vent |
| Sunday Coop | Chicken | Barn grey, coral | Board and batten |
| Crackle Barn | Chicken | Indigo, straw | Double gable |
| Verdillo | Tex-Mex | Turquoise, terracotta | Stepped parapet |
| Ovenline Pizza | Pizza | Tomato, olive, white | Steep front gable |

A web search on 24 December 2026 found no restaurant with these names. That is not a trademark search. Before the art is final, record a check of the Canadian trademarks database for each one. If a name conflicts, use the next reserve, Quillby, Tamber's or Oldeck, after the same check. Reject any brand that combines a real chain's main colours with a similar shape, letter or mascot. In particular, avoid arches, a red script coffee name on beige, a green round figure, pigtails and a striped bucket.

### Looks and wear

Fronts use fibre cement panels, brick veneer, stucco or standing-seam metal from `material-library`. Joints line up with windows and doors, and panels are no more than 1.22 m wide. Every parapet has a metal cap with a visible drip edge. Channel letters have real depth and returns. The kitchen side has a door, a grease vent stain below the exhaust, conduit, a gas meter and a hose tap. Bollards have scraped yellow paint. The wall by the pickup window has tyre marks on the curb and hand marks on the frame.

Brick, stucco and concrete age by building period. A pad rebuilt within five years is clean. An older pad has faded panels on its south and west sides, a patched sign outline and salt marks up to 0.4 m. Wear is stable for each building and does not change between loads.

The look of the inside comes from `quick-service-restaurant-interiors`. Until it is built, the public front shows the existing room. Behind each service window there is a finished alcove 1.6 m deep and 2.4 m wide, with a shelf, cup rack, wall tile and closed back. It is part of the wall, and the room owner may replace it.

For review, render every family and part next to the approved brick house window bay from `art-reference-set`, in the same light. Render the order station beside the approved street light. Compare brick scale, edge wear and metal with the approved exports, not with an earlier version of this item.

## Milestones

```json
[
  {
    "title": "Finish the coffee pad on Columbia Street",
    "goal": "Deliver the pad record, brand data, order station, sliding pickup window and check tool. Rebuild the outside of the shop at 151 Columbia Street West on its surveyed footprint with our own coffee brand, keeping its room, tills, parking and pump lanes."
  },
  {
    "title": "Build the four restaurant families",
    "goal": "Deliver coffee, burger, chicken and pizza buildings on a test site with the full lane path, one and two windows, static and digital boards, patio, rear walls, all 15 brands and matching reduced detail."
  },
  {
    "title": "Make the pads work and break",
    "goal": "Connect hours, night states, window leases, mobile order stalls, blocked lanes, impacts, saving and failed loads, and prove every hook that the drive-thru queue item needs."
  },
  {
    "title": "Cover both cities",
    "goal": "Classify every food outlet in Waterloo and Kitchener, build all surveyed drive-thru pads and end caps with evidence, and pass the full audit, detached site views and dense-group performance check."
  }
]
```

## Acceptance checks

### Shared setup

These checks were worked out from code and data. None has been run. The capture harness, its `game-clock` fixture and the damage and physics services exist now. The tools named in the next paragraph do not.

Milestone 1 delivers `node tools/things/fast-food-pad-buildings/check.mjs N OUT` for Ralph, an adapter registered with `registerCapture`, and `walk.padQA` on localhost with `?qa`. The controls are `reset`, `view`, `inspect`, `window`, `car`, `clock`, `fault` and `settled`. Milestone 2 adds `fixture` and `detail`, and milestone 3 adds `power`, `stall` and `lease`. They are off in normal play. A fault that must act during startup is read from the page address, because `walk.padQA` does not exist until the page has loaded. The adapter has `prepare(params, seed)`, `ready`, `target`, `observe` and `dispose`, and `dispose` removes the test site and every body and part it registered.

Use a fresh Chrome Metal page at 1,440 × 900, scale 1. The harness's fixed and follow cameras have a vertical field of 56 degrees; the player camera has 55 degrees outdoors and widens when running. Each capture case sets `when`, `sky` and `seed`, with seed 713. Unless a check says otherwise, `when` is `2026-10-06T13:00:00-04:00`, a Tuesday, with a clear sky and no wind. Seconds in `when` must be 00. Replacing `Date.now` alone does not set the game's clock. `walk.padQA.clock` calls the existing clock control's `pin`, which sets a time and stops it there, so a check that crosses a minute pins each moment in turn. Freeze traffic, residents and weather. Wait for `padReady` at the current revision and for loaded fonts, not for a fixed delay. A console error or a failed asset fails any check that does not inject it.

Positions are metres east and south, and angles are radians. The recording camera is separate from the player's aim. The normal player camera is 4.633 m behind and 2.813 m above the feet with a pitch of 0.30. The wide camera is 48 m above and 24 m south of its target, with yaw 0 and pitch 1.107149.

| View | Feet or target | Yaw | Eye |
|---|---|---|---|
| Columbia window | 231.016, −775.455 | 2.040796 | 235.147, −777.553 |
| Columbia order | 236.621, −762.735 | 2.062510 | 240.706, −764.923 |
| Columbia corner | 238.000, −752.000 | 0.896055 | 241.618, −749.106 |
| Columbia wide | 219.500, −766.800 | 0 | 219.500, −742.800 |

In the collision and map data, all four points are clear, the first three stand on walkable ground at about y 8.49, 8.46 and 8.40, and no tree is within 3 m of the first three view lines. The data does not settle whether a sign, a parked car or traffic blocks a view, so confirm them in the game before saving a baseline. If one is blocked, move it along its view line and record the new position.

`fixture(family)` hides the map and puts a flat test site 5 m above the ground with its centre at (588.2, 172.3), the site that the parking spec and the physics lab also use, so `prepare` refuses to run while another fixture is there. The site vanishes on reload. A check that reloads must build it again with the same stable part keys before it reads saved damage. The template is centred there with its long side east to west and its public door facing south. The site is 56 m wide, from 20 m north to 36 m south of its centre. In local metres, the burger path starts at (16.05, 32), goes north, west along z = −10.8, and south at x = −16.05. The order stop is (6, −10.8). The pay window is at z = −1.5 and the pickup window at z = 5.0.

1. Milestone 1, normal view. Use Columbia window, then Columbia order. See a real sliding window with a shelf, frame and alcove, then the speaker post in front of a readable menu board. Read the window centre on the wall at (225.221, −772.511) within 0.02 m, the sill 0.86 m and the head 1.974 m above the lane surface that `ground.at` gives at the `pickup` stop, both within 0.01 m. The painted window, shelf, awning and sign centred at (227.624, −767.781) are gone, and the wall there is solid. No staff member is expected. Read the speaker at (231.817, −760.162) and the board centre at (230.526, −761.513), within 0.05 m.
2. Milestone 1, lane arithmetic at the same site. The existing lane is 3.005 + 23.108 + 10.780 = 36.893 m long and 4.5 m wide. Pickup is at 21.179 m and order at 7.179 m, exactly 14.0 m apart, within the 12.2 to 40 m rule. Capacity is floor(21.179 ÷ 6.0) = 3. The lane centre is 2.584 m from the glass and its edge is 0.334 m away, so the window is flush. A 1.85 m wide car at `pickup` has its near side 0.45 m from the glass, within 0.02 m.
3. Milestone 1, wide view and old content. Use Columbia corner and Columbia wide. The outline matches all six vertices of footprint 143670689 within 0.05 m, and the height matches 4.042 m within 0.05 m. No visible text on the building, pylon, map icon, room caption, menu boards or phone listing for this shop uses the old chain name, and the console has no "Missing sign" message. Campus kiosks still show it. The Shell shop and both fuel canopies have the same meshes as before; compare them with a dump that this milestone saves before its first change. Run `tests/city-retail.test.mjs` and pass every test, with only the west wall test's builder and sign lookup changed. The test needs the installed `three` package.
4. Milestone 1, window timing. At Columbia window, call `window('pickup','open')` at 0 s. The leaf is fully open at 0.45 ± 0.02 s. Put a test arm in the opening from 0.50 to 2.00 s. Closing starts at 2.60 ± 0.02 s and would end at 3.50 s. Put the arm back at 3.00 s. The leaf stops within one physics step, touches the arm with no more than 0.001 m of overlap and reopens. Clear it, and the leaf shuts.
5. Milestone 1, edge case. Block the brand sheet twice with `fault`, then load the page. The old building stays drawn and solid throughout, one retry occurs 2 s after the first failure, and `padFailed` arrives by 18 s. This check waits for `padFailed`, not `padReady`. The map and every other feature still start, because `setup` did not throw. Reset during a third load, then release its late result. The late result changes nothing. Walk into the south and east walls. The player stops at one surface, not two.
6. Milestone 2, normal view. Show each family from local feet (0, 20), yaw 0. Read the names, doors and glazing without a prompt. Public glazing is 55% to 70% of the front. Then stand at local (9, −15), yaw π, looking south at the order station and the rear wall. See the service door, vent, meter and finished cladding. The board does not touch the wall or enter the lane.
7. Milestone 2, burger lane. In the wide view, trace the path. From entry to order it is 36.55 + 9.817 + 3.8 = 50.167 m. From order to pay it is 15.8 + 9.817 + 3.05 = 28.667 m, and pay to pickup is 6.5 m. The total is 85.334 m, so Kitchener capacity is floor(85.334 ÷ 6.5) = 13. The clear space at both rear building corners is 0.611 m within 0.02 m. A reference sedan driven along the path at 2 m/s touches nothing. `fits` accepts a width of 2.20 m and refuses 2.21 m.
8. Milestone 2, brands and patio. Render all 15 brands on their families, front and side, beside the approved window bay. A reviewer who has not seen the table can tell each pair apart and names no real chain. Show the patio on 31 October and 1 November. The furniture is gone in the second image, and the slab and rail are the same. Test an inferred patio with a free area of 5.99 × 4.0 m, and none is built.
9. Milestone 2, detail. From the same camera pose at 35 m, then at 120 m, render the near form and the reduced form with `detail`. Each differs from the near form by at most 2 of 255 in every channel of every pixel. Repeat in the wide view and at 22:00. Move through both distances at 1.5 m/s and see no pop. The parts stay within 14,000, 3,500 and 800 triangles and 10, 6 and 3 draws.
10. Milestone 3, hours and night. The repo has no stored hours for this shop's lane, so the check loads a fixed test record that closes at 23:00. At Columbia order, pin the clock to 22:59:50 on the same Tuesday, which the `game-clock` fixture takes as minute 1379 and second 50. The board is lit. Pin 22:59:55 and add a car accepted at `order` with `car`. Pin 23:00:00. The order stop closes, and `claimWindow` still works for that car. Release it past pickup. The board and window are dark on the next step. On the test site, close only the dining room. The room dims to 20%, its door locks and the window still works.
11. Milestone 3, impacts. On the test site, use `car` to register a test chassis of exactly 1,500 kg, because the game's own cars have other masses. Send it coasting straight into the menu board at 5.4 m/s, which is 21,870 J. The board stands, is dented and reads 87 of 100 points. Reset and use 5.7 m/s, which is 24,368 J. The board reads 0 points and falls, and its lights go out. The car keeps 24,368 − 23,100 = 1,268 J, which is 1.30 m/s. The energy it loses is 23.1 kJ within 5%, so its speed just after the hit is between 0.39 and 1.80 m/s. Move the player at the speaker post at 6 m/s. It stands with 100 points. Save, reload and build the test site again with the same part keys. The board is still down, and the lane reports `blocked` if the board lies in it.
12. Milestone 3, leases and stalls. Ask for the same window from two cars in one step. The one further along the path gets it. Delete that car, and the other can claim it on the next step. With `stall`, hold a mobile order stall at 13:00:00 for 15 minutes. Pin 13:14:59 and it is held. Pin 13:15:00 and it is released once. Ask `holdStall` for a stall reserved for another holder type and for an unknown pad. Both are refused with a reason. The Columbia Street lot has two pickup stalls. In test lots made by the fixture, with 19 ordinary stalls find two pickup stalls, with 20 find three, and with 9 find none. No accessible, EV or hatched cell is used.
13. Milestone 3, dependent hooks. A test client follows `laneOf`, claims `pay` and `pickup`, hears each `windowChanged` once, unsubscribes and hears nothing more. Break the pay window. The site changes to two stations. Break pickup, and the lane closes. Turn the power off during closing. The leaf shuts and stays shut when power returns.
14. Milestone 4, data audit. No OSM extract is stored in the repo today, so this milestone first saves one, with its query and timestamp, in `tools/things/fast-food-pad-buildings/`. Rebuild from it in two different input orders. The two outputs are identical. They contain 394 fast food elements, 67 drive-thru food outlets, 64 mapped buildings and 54 pads, or a list of reviewed changes by element ID. The Waterloo and Kitchener totals add up to each row in Coverage. No tagged drive-thru has the result `needs-evidence`. No record contains a real chain name in a field that the game draws.
15. Milestone 4, site views. Render detached copies of ways 192027101 in Waterloo and 156271434, 264542375 and 153995018 in Kitchener or Waterloo as their records state. Use the player view 12 m from the public door, the pickup view and the wide view. Each outline matches its record within 0.05 m, and the lane follows its survey line. The shared building has two signs and one lane. Compare each with dated municipal imagery and record the reviewer. Where no dated image can be found, compare with the OSM geometry and mark the record `inferred`. Compare the Columbia Street window position with imagery in the same way.
16. Milestone 4, far and fast travel. Start a fast-travel trip of at least 1 km from Columbia window at 22:00, with its three pulls up, cloud wait and three steps down, then make the return trip. The first two holds, 17 m and 72 m up, draw the real scene, and there the pad keeps its outline, colours and lit sign. Higher than 160 m, `src/aerial.ts` blends to a separate overview built from `campus.json` blocks, which has no signs and uses fixed colours for low buildings. At the third hold the outline and height match footprint 143670689, and no sign is expected. This milestone gives `src/aerial.ts` this building's average roof and wall colours to use there, and each is within 8 of 255 per channel of the near form's average under the same light (chosen). There is no flash or missing roof in any frame.
17. Milestone 4, performance. Place detached copies of the five King Street North sites at their true spacing. At a near site in the player view, draw 20 frames after warm-up with this item's parts on, then 20 with them hidden. Time `walk.render()` and a one-pixel readback, and compare the 10th and 19th sorted samples. The parts add no more than 1.0 ms and 2.0 ms. These limits are chosen and not timed, so report them beside the baseline that milestone 1 recorded. They use at most 22,600 triangles and 28 draws, and their textures use at most 21.3 MiB. Repeat at the Columbia window view without the copies.

## Out of scope

- Cars in line, ordering, paying, breakfast demand and lines that reach the street belong to `drive-thru-queues`, `customer-demand` and `traffic-driver-ai`.
- Lane pavement, curbs, arrows, words on the road and clearance bars belong to `drive-through-lanes`. Until it is built, the Columbia Street lane keeps its current pavement, and test sites use a plain asphalt strip with no arrows or bar.
- Kitchens, counters, dining rooms and washrooms belong to `quick-service-restaurant-interiors` and the furniture and equipment items.
- Menu faces, prices and food pictures belong to `menu-boards-and-food-displays`. Pole and ground signs belong to `pylon-and-monument-signs`.
- Patio furniture, bollards, garbage enclosures and planting belong to `patio-and-outdoor-furniture`, `bollards`, `service-lanes-and-loading` and the vegetation items.
- Speaker voices and window sounds belong to `ambience-uptown-and-commercial` and the audio items. This item supplies the speaker position and window events.
- Plaza units, food courts, campus kiosks, bank and pharmacy drive-thrus, gas pumps and car washes are not pads and are not built here.
