# House numbers, mailboxes, doorbells and unit plates

## Summary

Every home in the game gets its real civic number, a place for mail and a bell that a finger can press. Numbers come from the Region of Waterloo's address points and appear as separate metal digits, plastic digits, panels, cast plaques, painted boards or glazed tiles. Each digit is modelled as part of its object. Apartment doors get small unit plates in the same system, and lobbies keep larger numbers. Players and residents can look up an address, walk to it and read the number on the wall. Today 757 house doors on the current map carry a number, all in one style. The rules below give 1,502 of 1,751 doors a civic number and 104 more a real unit number, without inventing any. Only 1,019 of the numbered doors stand inside the walkable area. The others are background houses.

## References

All distances are in metres unless another unit is given. "Search summary" means I could not open the page itself and rely on a search engine's description of it.

- **Region of Waterloo address points**, layer last edited 24 April 2024, queried 24 December 2026: https://services.arcgis.com/ExP11I9o3OS7Krz9/ArcGIS/rest/services/Address/FeatureServer/0/query. Each point has a number, street name, unit label, unit type and status. Take every number and unit label from here. It holds 63,197 active primary building points in Kitchener and 29,209 in Waterloo.
- **City of Waterloo Urban Design Manual, site plan standards, part A, Street Addressing**, read from the PDF text: https://www.waterloo.ca/media/qxfjdr4x/site-plan-review-guidelines.pdf. It asks for a primary address sign at least 150 mm high, within 2 m of the main entrance, in contrasting colours. Take the lobby sizes from it. A search summary adds 300 mm for buildings 30 to 60 m from the street line. These are site plan rules, and I found no evidence that they bind an ordinary house.
- **CBC, 12 June 2026**: https://www.cbc.ca/news/canada/kitchener-waterloo/kitchener-community-mailboxes-mail-door-delivery-replaced-2027-9.7232908. The photo shows a carrier delivering door to door on David Street in Kitchener. Postal areas N2A, N2B, N2C, N2E, N2G, N2H, N2M, N2N and N2P change to community mailboxes by October 2027. So door boxes are still in use in the game's autumn of 2026.
- **Mail Receptacles Regulations, SOR/83-743**, last amended 7 November 2014, search summary: https://laws-lois.justice.gc.ca/eng/regulations/SOR-83-743/FullText.html. A door slot is at least 17.5 by 4 cm and 60 to 125 cm above the floor. A slot in a wall box is at least 13.5 by 4 cm, on or near the top.
- **Gibraltar Townhouse and City Classic wall mailboxes**, undated retailer listings, search summary: https://www.gibraltarmailboxes.com/. The sizes are 8.63 W × 10.13 H × 4.13 D inches and 6.75 W × 11 H × 3.88 D inches. Take the two box sizes.
- **Ring Battery Doorbell 2K**, product page read in December 2026: https://ring.com/support/products/doorbells/battery-doorbell-2k?page=1. The body is 14.68 × 5.36 × 3.58 cm with a 140° view. Take the scale of the video bell, never its shape or marks.
- **Ring mounting height**, search summary: https://ring.com/au/en/support/articles/3j51i/Installing-Ring-Video-Doorbell-3-with-an-Existing-Doorbell. It recommends about 1.2 m above the ground.
- **Vintage Life, Restoring Original Period Features**, read in December 2026: https://vintagelifemagazine.com/restoring-original-period-features-doors-numbers-and-hardware/. It describes painted numerals first, then cast iron and brass numerals screwed to the door or pillar, then ceramic and enamel plaques in Edwardian suburbs. It is a British source. Take the order of materials.
- **The Valid Lifestyle, architectural styles and house numbers**, read in December 2026: https://www.thevalidlifestyle.com/exploring-the-impact-of-architectural-styles-on-house-number-designs/. It links plain sans-serif metal digits with modern houses and brushed aluminium with a 1970s split-level in Laval. Take the postwar styles.
- **Game code read**: `src/city-entries.ts`, `src/city-homes.ts`, `tools/city-address.mjs`, `tests/city.test.mjs`, `src/things/door-handling/mounts.ts`, `src/things/room-plates/`, `src/west-villa-plan.ts`, `src/west-villa-facade.ts`, `src/buildings.ts`, `src/camera.ts`, `src/main.ts`, and the interaction-arbitration, perception, damage-model, audio-system, level-of-detail, building-classification and capture-harness folders.

I found no dated local survey of number styles, and no Kitchener rule on the size of house numbers. The style shares below are therefore chosen. Before milestone 1 is accepted, the builder collects ten dated street-level photographs each from Waterloo and Kitchener, stores their links and dates with the item, and matches each style to at least one of them.

## Player experience

I have a parcel for 264 Shakespeare Drive. There is no arrow over the house. The first house I pass has 260 on a black panel, the next has 262 in black digits, so I know I am going the right way. The next number is cast metal, a little dull, screwed to the brick beside the door under the lamp. As I walk up the path the digits gain edges and shadows, and I can see the wall between them.

There is a black steel box on the other side of the door. I lift the lid, it squeaks, and I look inside. The bell is a small plate with a worn button. My finger pushes it in and I hear the chime through the door. Across the street a video bell wakes and its ring lights as I come close.

In an apartment tower the corridor doors have small plates, 1101 across from 1102. At a duplex there are two boxes and two bells, marked A and B.

**What makes it feel wrong.** A number floating off the brick. The same plate on every house. A digit that turns into a flat picture when I walk sideways. A number that changes between visits. A mailbox on a garden shed. A bell across a window. A made-up number on a real street.

## Behaviour and numbers

### Door frame

Use the frame of [exterior-door-family](exterior-door-family.md): u to the right seen from outside, h up from the step and v out from the wall, with u = 0 at the door centre. The width of the frame is w. The latch side is +u, because `homeDoor` puts its handle at u = +0.315w. The 72 Garden Villas doors in 13 blocks are drawn elsewhere, by `porch()` in `src/west-villa-facade.ts`. They are 1.029 wide inside a casing 1.25 wide, with the handle at u = +0.429, porch posts and sometimes a garage return as near as u = 0.778. Their owner must supply a frame and solid areas through `place`. If a door record says the latch is on the other side, mirror every u below.

A door key is `<city>/<source>/<building id>/<k>`, where k counts doors from 0 along +u. House 264 is `waterloo/campus/220675428/0`. Once [building-occupancy-registry](building-occupancy-registry.md) supplies unit keys, store its key beside this one and keep this one as an alias.

### Which number goes on which door

Fetch every active address point in the map region. Use points with no unit label, `IsPrimary` Yes and `AddressPointType` Building. Then apply these rules in order.

1. **Point inside the building.** Take the points inside one outline, and only one. Sort all pairs of door and point by distance, then by door key, then by address record ID. Give each door at most one point and each point at most one door, nearest pair first.
2. **Loose point.** For a door whose building contains no point, take the nearest point that lies in no outline. Accept it at 15 m or less, and only if that door is also the nearest door to that point. Mark it `inferred`. The 15 m is chosen as roughly one lot width, so a point cannot jump across a street.
3. **Unit label.** If no door of a building has a number, and the active unit points of type Townhouse inside its outline are exactly as many as its doors, pair them as in rule 1. The door shows the unit label at the number's place, with status `unit`. This covers 104 doors in 45 blocks: 32 at 250 Keats Way and 72 at 139 Father David Bauer Drive. The farthest point is 8.7 m from its door.
4. **Otherwise no number.** Leave the wall bare and list the door in the audit. Never guess from the neighbours.

A number is one to four digits with at most one letter A to Z. Show the digits exactly as in the data. Do not add a street name to the wall. Leftover points belong to homes that the current model draws as one door. Keep them in the lookup with status `no-door`, and assign them when a row, semi-detached or duplex item adds the door.

A row can have one civic point and several doors. Then the nearest door shows the number. Another door shows a unit label only if an address point supplies one.

### Styles

Pick a style from the 32-bit FNV-1a hash of `house-numbers-and-mailboxes/number/` plus the door key, modulo 100. Walk along the column for the building's era until the running total exceeds the value. The same key always gives the same style. A dated photo of the actual house overrides the draw.

|Style|Digit height|To 1920|1921–1945|1946–1980|1981–2000|2001 on|
|---|---|---|---|---|---|---|
|Cast metal digits, serif|0.102|38|34|22|20|8|
|Black plastic digits, plain|0.127|14|18|34|32|26|
|Aluminium digits, plain|0.127|4|4|12|14|38|
|Black panel, white digits|0.110|10|10|16|18|20|
|Cast plaque|0.090|18|16|8|10|6|
|Painted wood board|0.100|10|8|4|3|1|
|Glazed tiles in a frame|0.090|6|10|4|3|1|

All shares are percentages and each column adds up to 100. They are chosen: older columns favour metal, plaques and paint, and newer ones favour plain digits, following the two style articles. Heights of 0.102 and 0.127 are the common 4 and 5 inch sizes, and the others are chosen to fit their backing.

The era comes from the first available of these: the house family that owns the block, [kitchener-heritage-districts](kitchener-heritage-districts.md), then `building-classification`. Only the last exists today. Its stored records give 1961–1980 to all 1,599 of these blocks. Read them when the survey is built, not in play, so this item does not need that service. Its bands are `through-1960`, `1961-1980`, `1981-1990`, `1991-2000` and five from 2001 on. Use 1946–1980 for the first two, because the first cannot say how old a house is. So every home currently uses the 1946–1980 column until a better source changes it. Store the picked style with its data revision, so an era correction changes a house only in a new map release and never during play.

### Placing the number

The step from one character to the next is 0.72 of the digit height. A backing panel is step × count + half the height wide. One plain digit takes 0.127 × 0.72 = 0.091. Four take 0.366, the widest house number. The four-digit panel is 0.110 × 0.72 × 4 + 0.055 = 0.372 wide.

Try these places in order and take the first one that fits:

1. **Latch wall.** Centre at u = w/2 + 0.25 and h = 1.50. With the usual w of 1.148 that is u = 0.824. A 0.127 digit covers h 1.4365 to 1.5635. The bottom of today's lamp is at 1.839 − 0.1605 = 1.6785, so 0.115 stays clear. The top of a video bell is at 1.22 + 0.0735 = 1.2935, so 0.143 stays clear.
2. **Hinge wall.** The same at u = −(w/2 + 0.25), above the mailbox. The taller box tops out at 1.16 + 0.140 = 1.30.
3. **Canopy front.** Digits 0.102 high at u = 0, h = 2.326, on the front face at v = 0.692. That face is 0.145 high, leaving 0.0215 above and below. Panels, plaques and tiles become cast digits here.
4. **Porch post or pier** that a house owner offers by name.

A place fits if the whole object lies on solid wall, at least 0.02 from glass, trim, lamps, downspouts and corners. If none fits, use place 3 and draw its small backing block. If there is no canopy either, record `no-place` and draw nothing. Of the 1,679 doors that `homeDoor` draws in home blocks, 82 have under 0.60 of wall on one side of the leaf and 78 on the other, but only 2 are short on both. In a geometry check of all 1,679, every number fits the latch wall. The other places therefore serve later doors, and `solids` in `place` must exercise them in tests.

Seat digits on the real surface. Separate digits stand 4 mm off the wall on two pins and are 6 mm thick. Panels, plaques, boards and tiles touch the wall at their edges with a gap of at most 1 mm. On siding, fit the back to the lap. These depths are chosen from ordinary screw-mounted digits.

### Reading distance

Fixed cameras in the capture harness always use a 56° vertical field. That shows 270 / tan 28° = 507.8 pixels per metre at 1 m on a 540-pixel-high screen, and 1,015.6 at 1080. Taking 7 pixels as the smallest readable digit, a chosen value, the limit is height × 507.8 / 7.

|Digit|540 high|1080 high|
|---|---|---|
|0.090 plaque|6.5 m|13.1 m|
|0.102 cast|7.4 m|14.8 m|
|0.127 plain|9.2 m|18.4 m|
|0.263 lobby|19.1 m|38.2 m|

Measure from the camera, not the feet. The player's camera is third person, 4.85 m behind by default and 2.7 to 7.2 m with zoom, and it moves in near walls. Outdoors its field is 55° with the full arm, or 518.7 pixels at 1 m, and wider up close and when running. So a player normally has to stand within about 2.7 m of a 0.102 number, or zoom in, to read it at 540.

Today's 0.211 digits read to 15.3 m at 540. Real-sized ones read closer, so the player walks up the path or follows the run of numbers. Never enlarge a digit, turn it or draw it over the scene to help. The porch lamp that `homeDoor` draws is two coloured boxes and gives no light, and `night-light-rendering` has no source for it. Until residential-night-lighting adds one, a number at night has only the light already on that wall.

### Mailboxes

Draw from the hash of `house-numbers-and-mailboxes/mail/` plus the door key, modulo 100. These shares are chosen.

|Kind|Share|Size and place|
|---|---|---|
|Flap box|56|0.219 W × 0.257 H × 0.105 D, centre h = 1.16 on the hinge wall at u = −(w/2 + 0.25)|
|Tall slot box|22|0.171 W × 0.279 H × 0.099 D, same centre, slot 0.150 × 0.040 at the top|
|Letter slot in the door|12|Opening 0.175 × 0.040 at h = 1.16, plate 0.300 × 0.075, u = 0|
|None|10|The home uses a community box|

The height of 1.16 keeps the current mailbox height. The slot plate covers h 1.1225 to 1.1975. That fits between the lower panels, which end at 0.63 + 0.48 = 1.11, and the window frame, which starts at 1.58 − 0.3685 = 1.2115. Its opening ends at 1.18, below the 1.25 limit. The slot belongs to the door leaf and moves with it, once a live door exists. House doors are drawn shut and none opens today. A door style without a clear rail there gets a tall box. That covers house 264, whose flat wood face runs from h = 0.892 to 1.828, and courtyard doors, whose panels cover h = 0.688 to 1.242. Of the 198 slots drawn on the 1,679 `homeDoor` doors, 4 change to a tall box for this reason.

If the hinge wall does not fit, put the box on the latch wall below the bell with its centre at h = 0.95. If that fails too, use the letter slot. Mail carriers and couriers can reach all of these from the step.

### Bells

Every home door has one bell. Its centre is at h = 1.22 and u = w/2 + 0.25. If the latch wall does not fit, use the hinge wall and move the mailbox centre down to 0.95. A 0.257 box then tops out at 1.0785, and a video bell ends at 1.1465, leaving 0.068.

[Everyday-pranks](everyday-pranks.md) already chose which houses have video bells, and this item keeps its choice. Door 0 has one when the FNV-1a hash of `everyday-pranks/bell/` plus the building ID, modulo 100, is below 20. For k above 0, add `/k` to the hashed text, so a row does not get the same bell on every door. That gives 359 video bells on 1,751 doors, or 20.5%. Everyday-pranks plans one fallback bell per building, so a row gains bells when this item replaces them.

- **Plain bell.** Body 45 × 90 × 18 mm, button 16 mm wide with 2 mm of travel.
- **Video bell.** Body 53.5 × 147 × 34 mm, lens window 20 mm, button 28 mm, light ring 2 mm. Half angles are 70° and range is 9 m, as everyday-pranks sets them. The ring brightens over 0.2 s when a person comes within 3 m of the lens and fades over 0.5 s after they leave. The 3 m is chosen as the length of a short path.

### Homes with several units

Use active unit points of type Apartment or Unit whose building has one modelled street door. There are 42 such houses: 4 with one unit, 35 with two or three, 1 with four and 2 with more than six. One unit gets the ordinary single box and bell. For 2 or 3 units, stack one bell per unit at h = 1.22, 1.11 and 1.00, each plain bell with its unit label on a 12 mm strip. A 90 mm bell on a 110 mm spacing leaves 20 mm. For 2 to 6 units, draw one tall box per unit in rows of three, spaced 0.19 across and 0.32 down, with the label on each lid. Three boxes are 2 × 0.19 + 0.171 = 0.551 wide. Put the bank's near edge 0.07 beyond the frame, with row centres at h = 1.16 and 0.84. Four to six units share one panel of small buttons, 0.12 W × 0.20 H. Above six units, draw one box and one bell and list the building in the audit, because it needs a real lobby. Three video bells do not fit this stack, so these homes use plain bells.

Side and basement doors from [additional-residential-units](additional-residential-units.md) get the unit letter in the house's own style at the `unit-door` anchor. The number stays at the street door.

### Unit plates in apartment buildings

[Apartment-corridors-and-cores](apartment-corridors-and-cores.md) decides the unit numbers and positions. This item makes the plates. The usual plate is 0.12 × 0.06 with digits 0.035 high, centred at h = 1.50 and 0.12 beyond the latch side of the frame. Buildings from before 1980 use separate brass digits 0.05 high on the leaf at h = 1.62. Plates come in black with white digits, brushed metal with dark digits and white with black digits, one kind per building by hash in equal shares, which is chosen because a building buys its plates together. Labels hold one to five characters, for example `7B` or `PH B`. Five characters at 0.035 × 0.72 take 0.126, so a five-character plate is 0.15 wide.

### Lobby numbers

Lobby digits keep today's height of 0.263, above Waterloo's 0.150. Use 0.300 where the entrance is over 30 m from the road line. That applies to 4 of the 155 lobbies with a single address point, one of which is over 60 m away. They sit where the current plate sits, centre h = 2.517, as separate metal digits on the frame. The Icon and the west office tower draw their plate inside a shifted frame, so use the frame the adopter receives and never a fixed height. 308 Lester keeps its 0.348 digits on the white front at h = 2.96.

### Pressing the bell and lifting the lid

Both use E with the crosshair on the object, through [interaction-arbitration](interaction-arbitration.md) at priority 160. Each offer sets `directOnly: true`, because otherwise it could win with the crosshair up to a quarter of the screen height away. It also sets `layer: 'exterior'` and `reach: 1.20`, which the service measures horizontally from the feet. The view must be clear from the lens to the object, and from 1.374 m above the feet to the contact point. The labels are localized text: "Ring bell" and "Open mailbox".

|Moment|Bell|Mailbox lid|
|---|---|---|
|Press E|Reach starts, at most a 0.75 m step once reach-and-press exists, no step before|Same|
|Release before contact|Changes nothing|Same|
|Hold|Still one ring|Still one lift|
|E again during the reach|Ignored, not stored|Ignored, not stored|
|Contact|0.30 s in place, up to 0.60 s with a full step and 0.63 s with a half turn. Button moves 2 mm, chime starts|Same times. Lid opens 70° in 0.25 s|
|After|Hand free 0.26 s later|Stays open until E again, or until the player is over 1.20 m away. Closes in 0.35 s|
|Cancel|Being hit, losing focus or being over 1.20 m away at contact: no ring. Walking away is too slow to do this in 0.30 s|Same: lid stays shut|
|Miss|Hand meets something else: no chime|Lid stays shut|

The bell times are those of [reach-and-press](reach-and-press.md) and everyday-pranks. The lid angle and times are chosen so the slot is visible and the movement is short. One contact gives one ring event with one serial number. A second press after recovery is a second ring.

The chime is audible to 48 m in the open as everyday-pranks sets it, and the lid clank to 8 m, chosen as the width of a front yard. Walls and shut doors between the bell and a listener shorten this. A letter slot opens inward by 60° while the finger pushes it and springs back in 0.15 s.

### Looking up an address

`find("264 Shakespeare Dr")` returns the door key and the point in front of the door. Ignore case, extra spaces and the difference between Street and St, Drive and Dr, Avenue and Ave, Road and Rd, Place and Pl. An address with a unit returns the unit door or its lobby. No match returns `unknown`. The current map gives 1,502 house addresses on 82 streets and 104 unit addresses, with no duplicates. A result also carries `walkable`, which is false for a door outside the world edge (`insideWorld(x, z, .42)`). Of the 1,502, 483 are outside. A job must not send the player to one. Jobs and maps show the address text and the street. They do not mark the door unless the player set a pin.

## States and edge cases

A door's address is `pending`, `assigned`, `inferred`, `unit`, `unnumbered` or `no-place`. A lid is `shut`, `opening`, `open` or `closing`. A bell is `ready`, `pressed`, `silent` or `broken`.

- **Sheds.** 66 current blocks are sheds with a person-sized door, and `homeDoor` gives each wide one a mailbox today. They get no number, box or bell, and `bell(key)` returns `none`.
- **Two people at one bell.** The person whose finger touches first rings. The other waits up to 0.26 s, as reach-and-press decides.
- **Bell without power.** A wired bell moves and stays silent. A video bell runs on its battery. No service reports power for a house today, so power is on unless the test control or a later owner calls `power(key, on)`.
- **Broken parts.** Use [damage-model](damage-model.md): the number, box, lid, bell and lens are separate parts with 100 condition points, registered with `registerPart` and kind `fixture`. Use a profile the model knows, because an unknown one becomes masonry with only a warning. At 50 or below a lid hangs open and a bell stays silent. At 0 the part falls and leaves its screw holes. A fallen digit leaves the others in place, and `find` still knows the address. Owners replace parts after 7 game days, chosen so that one weekend always falls in between. The model repairs nothing by itself, so this item keeps the due time and makes the repair with `beginRepair`, `advanceRepair` and `finishRepair`.
- **Digits never mislead.** No random wear may remove, swap or turn a digit. Only a recorded event can.
- **Enclosed porch.** [Porches-steps-and-stoops](porches-steps-and-stoops.md) moves the number, box and bell to the outer wall at the same heights. The door key stays.
- **The door model changes.** When a house item replaces a door, it sends the new frame. Remove the old parts and place the new ones in one update. If the new frame is invalid, keep the old parts.
- **Player's own plate.** A plate from [laser-cutting-and-cnc](laser-cutting-and-cnc.md) replaces the number on the player's home. Removing it restores the original.
- **Address data fails to load.** Keep the old plates for that area and try again at the next area load. Never show a half-loaded number. An error thrown from `setup` stops every feature in the game and the map, so `setup` must catch missing or invalid address data, meshes and textures itself, and then run without the adopter.
- **Unloading during a press.** Cancel the reach and remove the control. A late answer carries an old generation number and is ignored.
- **Fast travel.** Lids close at once without a sound.
- **Buildings already drawn.** The first buildings are drawn before features start, and `Architecture` redraws one only when its near level changes. It has no redraw request today. Milestone 1 adds `Architecture.redraw(ids)`, which queues live buildings in the existing 3 ms update loop. Show a door's new number only when its building has been redrawn without the old plate, so the two never overlap. The cost of redrawing all near buildings has not been measured.
- **Stop and restart.** `walk.things.stop` and `restart` act on every feature together. Stopping removes controls first, then meshes, clears the adopter and calls `redraw` so the old plates return. Restarting claims them again. Two starts never leave two sets of numbers.
- **Saving.** Damage-model already saves the condition of every registered part, so do not save it again. Save only the repair due times and the player's plate, in version 1 of this item's own record. Everything else is recalculated from the data. Older versions go through `migrations`. If `accepts` returns false, save-state rejects the record as corrupt and the defaults are used for that session.

## Interfaces

Put the code in `src/things/house-numbers-and-mailboxes/`, the Blender source, survey and checks in `tools/things/house-numbers-and-mailboxes/`, and exports in `public/assets/things/house-numbers-and-mailboxes/`. Export one Thing from `thing.ts` with this ID. Features are found by folder, so no list needs an entry. Require only built services: `interaction-arbitration`, `perception`, `audio-system`, `damage-model`, `game-clock`, `world-streaming`, `level-of-detail`, `material-library` and `save-state`. `ctx.get` throws for a service that is not required, and material-library gives no service when graphics are missing, so catch that case. An unbuilt owner registers itself with this item later. Load address rows by area as a `world-streaming` layer, as building-classification does.

### Provided

- `door(key)` returns the address, status, style, frame, revision and the positions of its number, box and bell.
- `find(text)` and `addresses(area)` return immutable rows.
- `bell(key)` returns `{control, video, lens, health}` or `none`. `lens` has position, direction, half angles and range.
- `mailbox(key)` returns kind, inner size, slot size, lid state and a world position for a letter, or `none`.
- `subscribe(filter, listener)` publishes `rung`, `lid-opened`, `lid-shut`, `broken`, `repaired` and `address-changed`, once each with a serial number and generation. Listeners run at the end of the update, each in its own error handler. An unknown event kind in `filter` throws. A listener must only store the event and do its work later, because a slow one delays the frame. Report any that takes over 0.1 ms, a chosen limit, in the audit.
- `place(key, frame, revision, solids)` lets a house or porch owner supply a door frame and free wall areas. An older revision returns `stale`.
- `plate(label, kind, size)` returns a plate for another item to put on a door. An unsupported character returns `bad-label`, and an unknown kind or size throws an error that names it.
- `replace(key, object)` and its undo handle the player's plate. They accept only a door that the player's home owns, not every numbered door.
- `power(key, on)` lets a later electricity owner switch a wired bell.

### Used, with the fallback until each exists

|Owner|Used for|Fallback|
|---|---|---|
|building-occupancy-registry (spec only)|Unit keys, mail slot anchors, public address view|Door keys and address points from this item|
|exterior-door-family (service built, live houses not bound, no bell or number mount in its code)|Door frames and reserved mounts|Frames calculated from `homeEntries` and `lobbyDoor`|
|reach-and-press (spec only)|Finger, step and contact|An interaction provider with contact at 0.30 s and the hand free at 0.56 s|
|apartment-corridors-and-cores (spec only)|Unit labels and positions|No corridor plates in ordinary play, only in the test bay|
|additional-residential-units, stacked townhouses, low-rise walk-ups (spec only)|`anchors`, `entryPoint`, `entryPoints`|The street door only|
|mail-and-parcel-delivery (no spec)|Letters, ownership and taking mail|The box opens and is empty|
|everyday-pranks (spec only)|Who answers|The chime plays and nobody comes|

### Items that depend on this one

- **job-parcel-courier** uses `find`, `door` and `mailbox`.
- **everyday-pranks** uses `bell` and `rung`. It removes its own bell for any door this item knows, including those that return `none`.
- **real-estate-and-rental-states** uses `door` and `addresses` for listings.
- **cctv-and-recorded-evidence** uses `lens` and owns all recordings. This item records nothing.
- Snow-on-objects can use the top faces of the boxes, and home-state-follows-life can show uncollected mail through `mailbox`.

### Who decides

- The address data decides the number, the house owner decides the wall and this item decides the style and exact position.
- Corridor and lobby items decide unit numbers inside. [Apartment-lobbies-and-mailrooms](apartment-lobbies-and-mailrooms.md) owns lobby boxes and intercoms.
- This item plays the chime. Register the sound with audio-system as `register(owner, key, {point, R: 48, asset, ...})` once per nearby door, and call `start()` on its handle at contact. If everyday-pranks is running, it alone reports the sound to residents. Otherwise this item sends one perception event with `sound: {kind: 'doorbell', R: 48, x, y, z}`. Perception has no default range for this kind, so leaving out `R` fails its validation. Residents may hear the ring, but none has an answer to it, and no gossip carries it.
- If a registry address and an address point disagree, show the registry's and list the conflict.

### Existing code touched

- **`addressPlate`** receives no building or door today. Add an optional last argument, the door key, and one optional adopter at the top. When set, the adopter receives the key, world frame, label and `lobby` flag, and returns true to skip the old drawing. Pass the key from all callers: `city-entries.ts`, `city-homes.ts`, `city-albert-towers.ts`, `city-icon.ts`, `west-heights-drive.ts`, `west-luther-facade.ts` and `west-office-tower.ts`. Two places draw digits without `addressPlate` and need the same check: 308 Lester in `vestibule`, and 239 Albert in `city-albert-towers.ts`. `vestibule` is also reached through `streetEntry` in `city-mkv-shell.ts`.
- **`homeFacade`** calls `addressPlate` only for a building that has `city.number`, at the nearest detail level. The other 745 numbered doors would never reach the adopter. Add a second hook beside `homeDoor` that reports the key, frame and wall limits of every person door, numbered or not. The hook needs k, so number the doors along +u over the whole building and not within one edge.
- **`homeDoor`** skips its mailbox boxes for a claimed door. Its lamp, canopy, leaf and `fixed` mount stay.
- **`west-villa-facade.ts`** gets the same hook in `porch()`, which has neither a number nor a mailbox today.
- **`buildings.ts`** gets `Architecture.redraw(ids)`. `Architecture` is not in the feature context, so `main.ts` must pass `redraw` to `createHost`. The test control needs a line in the `walk` object of `main.ts`, or its own window object made only with `?qa` on a loopback host, as level-of-detail does with `window.detailQA`.
- **`city.number`**, `tools/city-address.json` and `tools/city-address.mjs` stay unchanged. `city-access.mjs`, the building-classification builder `first.mjs`, and `tests/city.test.mjs`, `tests/city-retail.test.mjs` and `tests/west-office.test.mjs` read the number. The new survey writes its own files. On 872 buildings where both have a number, they agree every time.
- **`tools/signage.mjs`**, `signs.json` and `tests/exterior-signs.test.mjs` keep working, because without an adopter the old digits are still drawn and baked. The tests must never set one globally.
- The name `walk.city.numbers` belongs to phone numbers. Do not reuse it.

## Coverage

I ran a script on 24 December 2026 over `public/assets/campus.json` and the live address layer. It calls the real `homeEntries`, `homeFacade` and `villaDoors` outside a browser. Its output, shortened:

```text
address points in map region 12316, usable building points 4064
house blocks 1602, one point inside 1379, several 57, none 166
doors 1751   inside 1449   mutual loose 53   total 1502   left 249
by style { terrace: 79, home: 1423 }   surplus points 134
left { terrace: 97, home: 48, villas: 72, courtyards: 32 }
unit labels 104 in 45 blocks   still bare 145
characters { 1: 50, 2: 554, 3: 895, 4: 3 }   unit labels 190
sheds 66   numbered house blocks today 757
other fronts 273, one point 155, numbered today 121
number styles, all doors { black: 625, cast: 359, panel: 271, aluminium: 197, plaque: 155, painted: 74, tile: 70 }
number styles, numbered { black: 546, cast: 307, panel: 226, aluminium: 169, plaque: 136, painted: 63, tile: 55 }
mail { flap: 976, tall: 393, slot: 204, none: 178 }   video bells 359
inside the walkable area: 1019 numbered, 201 others
```

The numbered styles add up to 546 + 307 + 226 + 169 + 136 + 63 + 55 = 1,502. These doors hold 50 + 2 × 554 + 3 × 895 + 4 × 3 = 3,855 characters. The mail row counts the raw draw before the fit rules, so counts may shift slightly. Sheds are not in the 1,751. The 145 bare doors are 97 in terraces and 48 in houses, where the data has no point that fits the rules.

Why so many more than today: of the 622 houses with one clear point and no number, 313 have a front more than 37 m outside the world edge, where the old tool stops. Another 295 have a point that is not in the saved address file at all. The other 14 are rows with several doors.

Inside other buildings there are 4,513 unit points in 121 blocks. Corridor plates follow the number of modelled doors. Of the house blocks, 53 have points of type Apartment or Unit, and 42 of those have one modelled door.

Kitchener is not in `campus.json`. Run the same survey for each Kitchener area as its buildings load. The two cities have 63,197 + 29,209 = 92,406 primary building points. At a chosen limit of 40 bytes per packed row they need at most 3.7 MB on disk, stored by area so that only nearby rows load.

## Art direction

**Silhouette.** Separate digits show wall between and behind them. The flap box has a sloped lid that overhangs by 15 mm. The tall box is narrow with a slot shadow at the top. Bells look like small objects, not stickers. Each kind must be recognisable at 5 m.

**Text.** Build digits 0 to 9, letters A to Z, a hyphen, a slash and a blank in two designs. The plain design uses the Inter outlines already in `public/assets/things/room-plates/inter.json`, under its included licence. The serif is an original drawing with high contrast and flat feet. Extrude the outlines for loose digits, raise them 2 mm on plaques, cut them 0.8 mm into metal unit plates, and follow the board's grain with paint. Lay the tile digits under the glaze. The text shares the wear, light and damage of its object. No maker's name or logo appears.

**Materials.** Use the material library: brass going brown at the edges, black plastic fading to dark grey, brushed aluminium, painted steel and glazed ceramic. Boxes are 60% black, 20% white, 10% dark green and 10% brass-coloured, chosen from common stock colours. Bells are white plastic, black plastic or brushed brass in equal shares.

**Wear.** Strength runs from 0 to 1 by hash. At 1, brass is 60% darkened, plastic has lost 25% of its contrast, and steel has rust within 6 mm of the lid seam. A digit always keeps a contrast of at least 3 to 1 with its backing or wall, a chosen floor for reading. If a wall is too close in colour, draw the panel style.

**Detail levels.** L1 differs from the full shape by at most 1.5 mm, and L2 by at most 10 mm. Change level where that error is 0.25 pixel, chosen so the change is hard to see. The distance is error × pixels per metre / 0.25.

|Part|L0|L1|L2|
|---|---|---|---|
|One digit or letter|160|56|2, using the letter mask|
|Backing|120|20|2|
|Mailbox|320|120|12|
|Bell, video or plain|400 / 160|120 / 60|10|
|One door, four characters, all parts|1,480|484|32|
|Starts at, 540 high, 56° field|0|3.05 m|20.3 m|
|Starts at, 1080 high, 56° field|0|6.1 m|40.6 m|

Compute the distance from the real projection in every frame, because the player's field changes. At its narrowest, 55°, the changes move out by 2%.

**Worst case.** On a 10 m grid over the map, at most 4 doors lie within 12 m of a point and 32 within 60 m. At 1080, use 4 doors at L0, 28 at L1 and all others at L2. That is 4 × 1,480 + 28 × 484 + 1,719 × 32 = 5,920 + 13,552 + 55,008 = 74,480 triangles. A corridor of 40 plates at L1 adds 40 × (4 × 56 + 20) = 9,760, for 84,240 together. Allow 85,000 triangles. These are planned counts, not measurements.

**Draws.** Use instances in five calls: solid parts, moving lids and buttons, glass, light rings and the L2 set. Unit plates share them. Only parts within 12 m cast shadows, in one more call, because a 10 mm digit casts no readable shadow beyond that.

**Textures.** One 512 × 512 letter mask holds 2 designs × 39 characters = 78 tiles. Tiles of 48 × 64 pixels give 10 columns and 8 rows, or 80 places in 480 × 512. One 512 × 512 wear and normal texture serves all parts. In ASTC 4×4 each takes 262,144 bytes, or 349,525 with smaller copies, so both take 0.70 MB. Instances take about 8,000 × 80 bytes = 0.64 MB. Allow 2 MB in total with geometry.

**Reference.** Render every model beside the approved brick window `bay` in [art-reference-set](art-reference-set.md) and the collected photographs. If the approval is missing, record that and use the pipeline's calibration only.

## Milestones

```json
[
  {
    "title": "Real numbers on real houses",
    "goal": "Survey the address points, assign them to doors, and replace the flat plates on houses with all seven number styles seated on the wall. Provides door, find, place, the adopter with a door key, the hook for every house door including Garden Villas, Architecture.redraw, the test control, the audit and all detail levels for numbers. Mailboxes stay as they are."
  },
  {
    "title": "Mailboxes and bells that work",
    "goal": "Add flap boxes, tall boxes, letter slots, plain bells and video bells. The player can press a bell, hear the chime and lift a lid. Sheds lose their mailboxes, and other items can use the bell, lens and mailbox interfaces."
  },
  {
    "title": "Unit plates, shared homes and lobbies",
    "goal": "Add unit plates for corridor doors, stacked bells and labelled boxes for homes with several units, and raised lobby digits at every existing addressPlate caller, plus 308 Lester and 239 Albert, which draw their own."
  },
  {
    "title": "Every address across the map",
    "goal": "Finish coverage in Waterloo and in each loaded Kitchener area, with damage, saving, restart, a full audit, and time and memory within budget."
  }
]
```

## Acceptance checks

**Shared setup.** Run on Ralph in Chrome at 960 × 540, scale 1, Metal, with `?qa` and empty storage. For stills and video, use capture-harness cases with `when` 2026-10-06T13:00:00-04:00, `seed` 12345 and `sky` Clear. These fields set the game clock and the random numbers. Replacing `Date.now` alone does not. Fixed cameras always have a 56° vertical field. Give the player a pose near the camera, because a far camera draws its own copy of the city without this item. The harness stops on any failed request, page error or second navigation. So checks that reload the page or withhold a file need a separate Playwright checker, `tools/things/house-numbers-and-mailboxes/check.mjs`, which milestone 1 delivers. It waits for `walk.things.ready` and pins the clock and sky with `walk.clockQA.pin(instantMs, 'Clear')`. Coordinates are metres east and south. Heights are world metres.

**Test control.** Nothing of it exists today. Milestone 1 delivers `walk.addressQA`, only with `?qa`. It has `door(key)`, `find(text)`, `audit()`, `force(key, choices)`, `detail('full' | 'auto')`, `enable(on)`, `settled()`, a promise that ends when the parts near the player are drawn, and `cost()`. Milestone 2 adds `events()` and `power(key, on)`, and milestone 3 adds `bay(labels)`, a row of test doors. Forced choices are not saved and end at the next page load.

**Pose H** is `walk.go(-626.195355, 705.733436, -0.587558, 0.095)` at 264 Shakespeare Drive. It loads the area. It does not frame the number, which sits 43° to its right. Feet are at 6.016, the step is at 6.063 and the door centre is (−625.50, 704.96). The wall's u direction is (0.8323, 0.5543) and v is (−0.5543, 0.8323). **Row R** is building 155037257 on Westcourt Place, a row of six doors with u (0.4278, 0.9039) and v (−0.9039, 0.4278), 7.69 m apart. Door 0 is at (68.79, 874.84) and door 5 at (85.24, 909.60).

Allow 0.005 m on positions and 0.02 s on times unless a check says otherwise.

1. **Milestone 1, normal view.** With the player at H, wait for `settled()`. Put a fixed camera 2.0 m straight out from the number, at (−625.922, 707.081, height 7.563), looking at it. Expect number 264, `assigned`, in cast metal, because its hash value is 13 and cast covers 0 to 21. The number's centre is at u = 0.824: x = −625.50 + 0.8323 × 0.824 = −624.814 and z = 704.96 + 0.5543 × 0.824 = 705.417. Its height is the step, 6.063, + 1.50 = 7.563. Digits are 0.102 high, and the old black plate is gone. Move the camera 1 m sideways to (−625.090, 707.635), still looking at the number: brick must show between the digits, and no digit may slide on the wall.
2. **Milestone 1, wide view.** With the player at (65.52, 877.29), look at row R from (57.03, 906.10), 24 m out and 3 m above the ground there, or 4.23 high, towards (77.0, 892.2) at height 1.7. From left to right expect 288, 284, 282, 280, 276 and 272. Their hash values are 84, 3, 22, 41, 60 and 79, which give plaque, cast, black, black, aluminium and panel. Digits are only 2 to 3 pixels high here, and a tree at (70, 886) may hide 284. So also take one still of each door from 4 m straight out: (65.52, 877.29), (68.81, 884.25), (72.11, 891.20), (75.40, 898.15), (78.69, 905.11) and (81.98, 912.06), at the number's height. A 0.090 digit is then 0.090 × 507.8 / 4 = 11.4 pixels high. All six doors carry the correct number and no digits overlap a window.
3. **Milestone 1, edge cases.** Call `find` with `264 shakespeare drive`, ` 264  Shakespeare Dr` and `9999 Shakespeare Dr`. Expect the same key twice and then `unknown`. Force the label `139A` at H: the text is 4 × 0.102 × 0.72 = 0.294 wide and clears the frame by 0.25 − 0.147 = 0.103. Mark both walls as glass through `place`: the digits move to the canopy at h = 2.326. In the Playwright checker, answer the area's address file with status 404 and load the page: the old plate stays, `walk.things.ready` becomes true and every other feature runs. Ask `find` for a Garden Villas door, `139 Father David Bauer Dr 56`: it returns `waterloo/campus/156064988/0` with status `unit`, and the label 56 clears the porch posts.
4. **Milestone 1, reading distance.** With the player at H, put the camera at (−627.973, 710.160, height 7.563), 5.70 m straight out from the number, looking at it. A digit is 0.102 × 507.8 / 5.70 = 9.1 pixels high. Three people who were not told the number must each read 264 from the still image. Repeat at 20:30 local. The number must be lit like the wall around it and must not glow. Reading it then is required only once residential-night-lighting lights this porch, and until then the result is recorded.
5. **Milestone 1, reduced against full detail.** From the cameras of checks 1 and 4, capture `auto` and `full` in two runs of the same case. Repeat straight out from the number at the same height, at 3.0, 3.1, 20.2 and 20.4 m, on both sides of each change: (−626.477, 707.913), (−626.532, 707.996), (−636.011, 722.228) and (−636.122, 722.395). An edge that moves by 0.25 pixel can change a pixel on it by a quarter of its contrast. So allow 64 of 255 in any channel within 1 pixel of an edge of the item, and 8 elsewhere on the item. Pixels outside the item must be equal. Both limits are chosen.
6. **Milestone 2, normal view.** Stand at u = 0.55, v = 0.55, which is (−625.347, 705.723), with the crosshair on the bell. Its centre is at h = 1.22, or 7.283 high, and 0.61 m from the feet across the ground. It is plain because the house's hash value is 53. Press E for 0.05 s. Expect contact at 0.30 s with the fallback, or 0.30 to 0.63 s with reach-and-press, then 2 mm of travel, one chime and one `rung` event, and the hand free 0.26 s later. Hold E for 2 s on a new press: again one event. Press three times during one reach: one event. Press again and, 0.15 s later, use `walk.go` to stand 1.25 m from the bell: none.
7. **Milestone 2, wide view.** Return to row R's cameras. Expect tall boxes at 288 and 284, flap boxes at 282 and 280, a letter slot at 276 and a flap box at 272, from hash values 58, 77, 20, 39, 82 and 1. Doors 288 and 284 have video bells, from values 16 and 0, and the other four plain ones. Every box is on the left of its door, seen from the street, and every bell on the right. The audit lists no shed with a box, number or bell.
8. **Milestone 2, edge cases.** Stand at u = −0.55, v = 0.55 at 264, which is (−626.263, 705.113), and open its flap box, whose hash value is 19. The lid reaches 70° at contact + 0.25 s. Walk until 1.25 m away: it shuts within 0.35 s. At 276 in row R the letter slot's opening is centred at h = 1.16. No house door opens today, so set its leaf to 45° with `force`: the slot turns with it. Force a letter slot at 264: a tall box appears, because that door has no clear rail. Force a video bell there and walk from 3.5 m to 2.5 m from the lens: the ring is fully lit within 0.2 s of crossing 3 m. Call `power(key, false)`: a plain bell moves without a chime. Use `walk.go` to leave the area during a reach: no event arrives.
9. **Milestone 3, normal view.** Go to 308 Lester with `walk.go(461.62, -688.55, -0.32, 0.17)`. The three raised digits 308 are 0.348 high on the white front, dark on white, in the old position within 0.01 m. From a fixed camera at (453.55, −684.45), 10 m straight out from the digits, they are 0.348 × 507.8 / 10 = 17.7 pixels high. Then open `bay(['1101', '1102', '7B', 'PH B', '12345'])`. Plates are 0.12 wide for the first four and 0.15 for the last. Digits are 0.035 high with their centre at 1.50.
10. **Milestone 3, wide view.** Use the camera (459, 15.229, −685) looking at (462.8, 13.4, −689.15), written as east, height, south. The number belongs to the front, casts a soft edge and has no flat black plate behind it. Repeat the audit for all seven files that call `addressPlate`, and for 239 Albert: each reports an adopted number, and none draws two.
11. **Milestone 3, edge case.** At 322 Lester Street the data has units A and B behind one door. Stand 3 m straight out from it, at (432.85, −750.02): expect two bells and two boxes marked A and B. In the bay, force units A and B on one door. Expect bells at h = 1.22 and 1.11, 0.11 − 0.09 = 0.02 apart, and two boxes 0.19 apart, each marked A or B. Three units give bells down to 1.00. Seven units give one box, one bell and an audit entry. The label `7é` returns `bad-label` and draws nothing.
12. **Milestone 4, normal view.** Walk along Shakespeare Drive with ordinary controls past 260, 262, 264 and 266. Pass each door 5 m straight out: (−580.64, 732.30), (−607.49, 722.07), (−628.27, 709.12) and (−647.34, 697.32). Go around anything between these points. Expect a panel, black digits, cast and cast, and all four numbers match the address data. No part appears, vanishes or jumps in the recorded frames.
13. **Milestone 4, wide view and coverage.** With the player at (−150, 780), look straight down from 40 m above the ground there, or 51.06 high. This area has the most doors. Run `audit()`. It counts from the data of the whole map, not only the loaded part. With the address data of this spec expect 1,751 doors, 1,502 numbers, 53 of them `inferred`, 104 unit labels, 145 bare doors, 134 leftover points and 66 sheds without parts. All 1,502 addresses are different, and 483 are marked not walkable. A newer data revision may change these numbers, and then each difference must be listed with its record ID. No Kitchener buildings are in `campus.json` today. For each Kitchener area loaded by then, assigned, bare and leftover counts must add up to the area's doors and points.
14. **Milestone 4, edge cases.** Use the Playwright checker, because the harness does not allow a reload. Break the first digit at H through damage-model, flush the save with `walk.things.flush` and reload: the 2 is still gone, its screw holes show, 6 and 4 have not moved, and `find` still works. Advance 7 days with `walk.clockQA.live().skip`: the digit is back. Stop and restart all features ten times with `walk.things.stop` and `restart`: one set of numbers remains, and from the second restart on, the geometry and texture counts in `walk.info()` do not grow. Damage this item's saved record and reload: the page starts, and no other feature loses its save.
15. **Milestone 4, performance.** At (−150, 780), at eye height and from the camera of check 13, compare the same build with the item on and off through `walk.addressQA.enable(on)`, at 1920 × 1080. Read `walk.info()` directly after each render. First measure and record the frame without the item, and the time that `redraw` takes for all near buildings. The item adds at most 6 draw calls and 85,000 triangles. `cost()` reports at most 2 MB. Over 600 updates the item's own work takes at most 0.05 ms on average and 0.20 ms at the 95th percentile. These time limits are chosen, and nothing has been timed. Repeat check 5 here.

## Out of scope

- Lobby mailbox banks, intercom panels and mailrooms: apartment-lobbies-and-mailrooms.
- Community mailboxes, street letter boxes and parcel lockers: mailboxes-and-parcel-lockers.
- Letters, parcels, delivery and theft: mail-and-parcel-delivery, job-parcel-courier and crime-package-theft.
- Who answers the door, and pranks: everyday-pranks. Camera recordings: cctv-and-recorded-evidence.
- Doors, storm doors, locks and porch structure: exterior-door-family and porches-steps-and-stoops. Porch lamps: residential-night-lighting.
- Unit numbering inside buildings: building-occupancy-registry and apartment-corridors-and-cores.
- Street name signs, shop signs and campus building names.
- Lawn signs, lockboxes and seasonal door decorations.
