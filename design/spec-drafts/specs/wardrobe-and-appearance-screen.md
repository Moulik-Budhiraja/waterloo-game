# Wardrobe and appearance screen

## Summary

One screen lets the player change how the character looks at home, in a fitting room and in a barber's or salon chair. The camera turns around the body, in the real room, beside a panel that lists what can be worn there. Clothes are changed by layer, ten whole outfits can be saved, and shop clothes and haircuts are seen on the character before any money is spent. Nothing is final until the player presses Wear, Buy or Confirm. What the character wears becomes a plain description, such as "orange hoodie, dark blue trousers", that each witness keeps as they saw it. A witness who did not see the face can still name the player by clothes seen earlier, and a change made out of sight breaks that link.

## References

I read the web pages below on 24 December 2026, without playing video or running the game. My own values are marked "chosen" and need confirmation in the running game. Existing code was traced in the source, and room clearances were computed in Node with the project's own `Physics`, `Life` and `resolve`. No check below has been run in the game.

- [Clothing in GTA V](https://www.grandtheftwiki.com/Clothing_in_GTA_V), revision of 29 October 2013. Clothes are tried on at a rack, and bought ones appear in the wardrobe at home. Take both.
- [Barbers in GTA V](https://gta.wiki/w/Barbers_in_GTA_V), edited 8 July 2026. Hairstyles and facial hair are bought one at a time. Take that, with local prices.
- [Changing clothes and saving outfits in GTA VI](https://games.gg/grand-theft-auto-vi/guides/grand-theft-auto-6-how-to-change-clothes-save-outfits/), 21 November 2026, updated 18 December 2026. It has tabs by kind of clothing, ten outfit slots, the player's own wardrobe in a store's changing room, and turning and zooming by hand. Take all of these.
- [Losing heat by swapping outfits](https://www.gtaboom.com/how-to-lose-heat-in-gta-6-by-swapping-outfits-from-your-trunk-bfb7), 19 November 2026, untested by its author. A new outfit clears the police description only after line of sight is lost, and face, hair and build are separate. Take both.
- [Red Dead Redemption 2 wanted system](https://www.rdr2.org/wiki/wanted-system/), 2 November 2018, updated 9 January 2023. A changed outfit, hair or beard avoids recognition, and wearing the same disguise again identifies the player. Take both.
- [Cyberpunk 2077 wardrobe](https://www.gamerguides.com/cyberpunk-2077/guide/edgerunners-patch-1-6/wardrobe/how-to-use-the-wardrobe-transmog), updated 16 August 2026. Saved looks there keep items that have been sold. Avoid that.
- [Baymard on 360-degree views](https://baymard.com/product-page/benchmark/page-designs/video-and-360-views/), undated: 83% of test users "did not even try using the 360-feature". So the camera begins to turn by itself.
- Animal Crossing change of clothes, [clip of 22 February 2020](https://tenor.com/view/construction-animal-crossing-animal-crossing-new-horizons-change-dressed-gif-16387898), counted by [clothing-layer-system](clothing-layer-system.md). The change takes 0.15 s, without a blank frame or a pause. Take that.
- [Universal Barber & Beauty, 65 University Avenue East, Waterloo](https://booksy.com/en-ca/7032_universal-barber-beauty_barbers_970668_waterloo), an undated booking page with the prices used below. The price of colour varies.
- [Waterloo Regional Police release, 25 April 2026](https://wrps.ca/node/38057). A suspect is described by build, hair, a black zip-up hoodie "with hood down", red pants, black and white shoes and a black backpack. Take these fields in this order, without race.
- [Classic campus hoodie](https://wstore.uwaterloo.ca/products/m00148-uwaterloo-classic-hoodie), $59.99, quoted from [shop-stock-and-assortment](shop-stock-and-assortment.md).
- Project sources: the specs for [ui-framework](ui-framework.md), [inventory-and-ownership](inventory-and-ownership.md), [clothing-layer-system](clothing-layer-system.md), [wardrobe-generator](wardrobe-generator.md), [face-generator](face-generator.md), [hair-and-facial-hair](hair-and-facial-hair.md), [perception](perception.md) and [third-person-camera](third-person-camera.md). The clothing, wardrobe, face, hair and third-person-camera items have no code in this copy, so statements about them come from their specs. The first four are dependencies and come first.

### What the game has today

- `src/eng-hoodie.ts` has `fitting`, the hoodie rail in EngSoc Novelties. Pressing E turns the student to the rail and recolours the hoodie purple or back, free, for the session and without an owned item.
- `src/city-icon-service.ts` has `salon`, the City Style Salon & Barber Shop, with eight styling stations. One is taken, so seven chairs offer "Sit down". `src/city-linden.ts` uses the same `stylingStation` at Andrew Nuri Hair Studio, where three of four chairs are free.
- `src/things/perception/actions.ts` publishes the player as a torso and a face with no description. A resident counts as a witness only when they saw the action and the face. The account they keep has no actor and uses session time, so it does not say that it was the player. No resident or officer reacts to clothes.
- The inventory gives the player no garments, but already a backpack: unit `itemId('city-property', 'pack')` in the slot `back`, 600 g, holding at most 10,000 g and 12 things. Phone orders and device purchases are refused when it is not worn.

Keep the eye clinic's mirror for glasses as it is, and the rail's old behaviour while this item is not running.

## Player experience

I stand at the hoodie rail in Novelties and press E. My character turns to face the camera and I see him from head to shoes on the left, with a panel on the right. The orange hoodie has a tick. I press the purple hoodie and he is wearing it at once. A line says how I look to other people: "Purple hoodie, dark blue trousers, white shoes, dark blue backpack."

I drag and the view turns. When I stop, it begins to turn slowly on its own. The button tells me I need $22.80 more. I press Escape. The orange hoodie is back and I can walk.

At home I choose the parka and put up the hood. I press Tops and the parka disappears to show the shirts. I save the look as "Snow day". Next week two presses put all of it on. If I lent the parka to someone, the outfit says so and offers the rest.

At the barber I press E once at a chair. I sit, the chair turns me towards the room, and I see my head close up. I try three cuts. Confirm pays for the last and I keep it.

Later I hit someone in the Arts Quad. A student twelve metres away sees it but not my face. She saw me close up ten minutes ago in the same hoodie, so she knows who it was, and the phone says what she reported. Had I changed into the purple hoodie out of her sight, she could only describe a stranger.

A good version feels like one movement from the shop floor to the mirror and back. A bad version cuts to a grey studio, hides the character behind the panel, clips through a wall, waits on every press, or spends money when the player only wanted to look. It also makes a hat a perfect disguise.

## Behaviour and numbers

### Places and what they allow

The screen opens only at a registered place, which says what may be done there.

|Kind|Prompt|Own clothes|Outfits|Shop stock|Hair and beard|
|---|---|---|---|---|---|
|home|Change clothes|yes|yes|no|no|
|fitting|Try on clothes|yes|yes|yes|no|
|locker|Change clothes|carried only|yes|no|no|
|washroom|Change clothes|carried only|yes|no|no|
|barber|Get a haircut|no|no|no|yes|

"Own clothes" are those worn, carried or in the home's wardrobe store. "Carried only" leaves out the store. change-clothes owns the locker and washroom places.

The prompt is an ordinary E action with a radius of 1.7 m, as at the present rail, or a seat's 1.77 m. Give it `repeat: true`, or `Life` hides it for 1.5 s after use. It appears only while the place is open, permitted, free of residents and in sight under the existing `Life` rules.

### From the press to the end

Times are seconds after the press of E. All blends are smoothstep.

1. At 0 `Life.execute` turns the player to face the point, or seats them, and calls the place's `run`. That only records the request, because the activity gate refuses a page while a sitting is still being committed. This item's `update`, later in the same tick, asks the gate and the place. A refusal shows its reason in the prompt line and changes nothing.
2. In that update the panel opens and the framework's blocking page holds movement and look input. Record the clothes, hair and camera pose. Hide `avatar.group` and stand a detached copy of the player in its place until the return ends. `Connections` shows the group again in every frame, so hide it again in every `update`. The real heading does not change.
3. From 0 to 0.35 the camera moves from its present pose to the first view and the copy turns on the spot to face it. This is the framework's `motion.start`. The buttons work from the first picture.
4. A pressed piece is prepared as a detached preview and shown in the first picture after it is ready, the next one if its assets are loaded.
5. Wear, Buy or Confirm makes the change final and leaves the screen open.
6. Escape or the × button closes it and drops an unconfirmed preview in the same update. The framework removes the panel before it tells the item, so the item cannot keep it open. Over the next 0.25 s, chosen, the camera and the copy return to the recorded pose. Movement and look work from the update in which the panel closed. If the player moves during the return, the real body returns at once and the camera blends to the moving follow camera.

With reduced motion, steps 3 and 6 take one picture. The world does not pause.

### The turning camera

Bearings here are measured as sin = east and cos = south, as in the camera code. Let φ be the view angle: 0° shows the front, 90° the character's left side, 180° the back. The camera stands at bearing β from the character, and the character faces bearing ψ = β − φ.

On opening, find the clear arc. For each of 72 bearings, 5° apart, cast to the proposed lens from every cast height in the table below on the character's axis, first with `Physics.cameraLimit` and then with `Physics.viewCast`, which exists only while a room is entered. A bearing is clear if every cast comes within 0.02 m of the lens. Take the longest unbroken run of clear bearings, at least 20°, chosen. Repeat this when another frame is first used, and check the current β every 0.5 s for people and doors. Ignore the character's own body, the person serving, and the solid and the drawn triangles of the chair in use.

Set β to the middle of the arc and φ to 30°, a front three-quarter view, chosen.

When the player turns the view, β moves first. When β reaches the end of the arc it stops there and the character turns instead. So a 20° arc is enough to see every side.

- **Drag** with the mouse or a finger on the free part of the picture: 0.4° per CSS pixel. Dragging to the right moves the near side of the character to the right, so φ falls. Chosen.
- **Turn buttons and keys.** Q and E, and the buttons ‹ and ›, turn by −45° and +45° over 0.25 s. A press during a turn adds to its target. Chosen. A drag has no spin after release.
- **On its own.** After 6 s without any input the view turns at 12° per second in the direction of rising φ, reached over 1 s. Any key, press, drag or wheel step stops it in the same update and starts the 6 s again. With reduced motion it never starts. All chosen.

### Framing

S is the height of the part shown, d the horizontal distance between the camera and the character's axis, and "lens" the height of the camera above the floor. H is the fitted standing height. The present student is 1.86 m, the top of `student.glb`.

|Frame|S in m|d in m|Lens in m|Cast heights in m|Centre height in m|
|---|---|---|---|---|---|
|Full|1.2 × H|2.36, else 2.10|1.25|0.4, 1.0, 1.6|0.50 × H|
|Knees up|1.35|1.50, else 1.30|1.35|0.6, 1.0, 1.6|1.20|
|Upper body|0.95|1.50, else 1.30|1.35|1.0, 1.5|1.35|
|Legs|1.25|1.50, else 1.30|1.25|0.4, 1.0|0.55|
|Feet|0.60|1.50, else 1.30|1.25|0.4|0.15|
|Head|0.50|1.30|1.62|1.45, 1.70|1.68|

For a body of height H multiply S (except in the first row), the lens, the cast heights and the centre heights by H / 1.86. In a barber chair subtract 0.36 m from the Head frame's lens, cast heights and centre height, chosen from the present chair's 0.504 m seat top, and correct it to the posed Head joint. All values are chosen. The least distance of 1.30 m limits the stretch of a face. `Person.visibility` sets no limit: it hides the real body by the follow camera's `arm`, and the copy is never passed to it.

The character must stand in the free part of the picture and not behind the panel. Let Vh be the viewport height, Fh the height of the free rectangle and o the pixels from the viewport centre to that rectangle's centre, along the axis the panel displaces. The part S fills 92% of Fh.

- k = S × Vh / (2 × d × 0.92 × Fh)
- m = 2 × o / Vh
- t = k / √(1 − k² × m²)
- the vertical field of view is 2 × atan(t), and the camera turns away from the character by atan(m × t).

If k × m reaches 1, or the field exceeds 80° in landscape or 90° in portrait, use the next distance, then Knees up, then Upper body. The limits are chosen.

Worked values for a 960 × 540 window with the panel at the right, Vh = 540, Fh = 470 and o = 203:

|Frame|d|k|t|Field|Turned aside|
|---|---|---|---|---|---|
|Full, H 1.86|2.36|0.5906|0.6591|66.8°|26.4°|
|Full, H 1.30|2.36|0.4128|0.4342|46.9°|18.1°|
|Full, H 2.18|2.36|0.6922|0.8106|78.1°|31.4°|
|Upper body|1.50|0.3955|0.4142|45.0°|17.3°|
|Head|1.30|0.2402|0.2442|27.4°|10.4°|

On a 390 × 844 phone the panel takes 304 px. Fh is 844 − 21 − 32 − 304 − 8 = 479, o is 161.5 upwards, and the full frame has k = 0.9057, t = 0.9655 and a field of 88.0°. On 320 × 480 the full frame would need 95.2° and Knees up 91.8°, so the screen starts in Upper body at 69.8°.

The home opens on Outfits, a fitting place on the tab of its first piece and a barber place on Hair. The first view is Full, or Head in a chair, until the player presses a tab or a piece. Then tabs choose the frame: Outfits and Coats use Full, Tops uses Upper body, Bottoms uses Legs, Shoes uses Feet, More uses Head, and all three barber tabs use Head. Changing takes 0.35 s, or one picture if the straight path meets a wall, and keeps φ. A wheel step or a pinch by more than 10% switches between the tab's frame and Full until the tab changes.

If no frame has a 20° arc, keep the ordinary follow camera, turned aside in the same way, and let the turn buttons rotate the copy alone.

### The panel

The panel is one blocking `menu` page of the UI framework in the slot `preview`. The framework centres such pages, so add rules for `.ui-menu[data-slot=preview]`, which nothing else uses: `transform: none`, 390 px wide at the right between the safe edges, and in portrait across the bottom at 36% of the height. The framework's `preview` mount, an `aside`, becomes the transparent drag area over the free rectangle with `position: fixed` and `touch-action: none`, and reports its size. Shorten the panel by the caption service's `--cc-space`.

Every `present` removes and rebuilds that mount and drops a press that has begun. Call it only when the content changes, never for a turn or a drag, and keep the drag state outside the mount. A command that returns a promise blocks all other buttons until it settles, so start loading and return at once.

The inner width is 358 px with 8 px gaps. With `columns: 6` a cell is 53 px. Three tabs of 114 px fill a row, and two pieces of 175 px. The last row stays in view: ‹ (53 px), the main button (236 px) and › (53 px), 358 px with two gaps. The tabs also stay in view. All buttons are at least 44 px high.

The six wardrobe tabs are Outfits, Tops, Coats, Bottoms, Shoes and More. Tops has the headings "Under" for base pieces and "Over" for mid layers, and More has Head, Face, Neck, Hands, Jewellery and Bag, without empty ones. The barber tabs are Hair, Beard and Colour. An empty tab says "Nothing here yet".

A piece's button has its name and at most one short state: "On", a price, "On loan", "Torn", "Wet", or the reason it cannot be worn. Show every piece without pages, the worn ones first, then by most recent wear, then by name, in an order that holds while the tab is open.

A page has one `selected` item, the tab. A worn piece is a toggle with the value true, and its tick comes from this item's rule. Register the page anew for each opening with `initial` set to the worn piece of the first tab, so that focus starts there.

### Changing clothes by layer

The screen holds a staged set: a complete ordered list of unit IDs with their open, hood, tuck and sleeve states. It starts as a copy of what is worn.

- Pressing a piece stages it in place of what is in the same places and layer.
- Pressing a piece that is on takes it off, if the layer may be empty. Mid layers, outer layers, headwear, eyewear, neckwear, gloves and jewellery may be. A bag may come off only at home, with its contents, because taken-off pieces go into it elsewhere. A base top may come off only while a mid layer stays on. Bottoms and shoes may only be exchanged. The button then says "Choose another pair instead". Chosen.
- If `previewOutfit` rejects the set, keep the last view and write the reason on the button, for example "Too tight over the parka".
- Below are the switches that the staged piece's pattern offers: Zipped, Hood up, Tucked in, Sleeves rolled.
- In Tops, layers above the one being chosen are hidden in the view, and a line says "Your parka is hidden while you choose". A switch "Show everything" returns them. The staged set does not change.

The line under the title describes the whole staged set as others would see it, in the words defined below.

Pressing **Wear** commits the whole difference at once through the clothing service. It applies the set directly, with no reach animation. Taken-off pieces go to the wardrobe store at home and into the backpack elsewhere. If `Inventory.preview` refuses them, for the backpack's 10,000 g, 12 things or space, or for the player's 20,000 g in all, the button says "Your bag can't hold the parka" and nothing changes. While nothing differs, the button is disabled and reads "Wearing this".

### Saved outfits

There are ten slots. A slot stores a name, the ordered unit IDs and their switch states. The same jeans can be in all ten.

- Pressing an empty slot saves the staged set in it. The label is "Empty · save this look".
- Pressing a filled slot stages that set.
- Under a filled, selected slot are "Save over", "Rename" and "Clear". Save over and Clear ask for a second press within 3 s, with the label "Press again". Chosen.
- The first name is made from the two largest visible pieces: colour and type of the outermost top, then type of the bottom, as in "Purple hoodie and jeans". If the name exists, add " 2", " 3" and so on. Rename takes 1 to 24 characters, chosen. An empty name keeps the old one.
- Only owned or borrowed pieces can be saved. With an unpaid piece the slot says "Buy it first".

A slot is **ready** if every unit is within reach at this place and still the player's or on loan to them. Otherwise it is **incomplete** and says why, for example "Parka is on loan to Nora", "Boots are at home", "Hoodie was stolen" or "Sold". Pressing it stages the pieces that are there and keeps the base top, bottom or shoes now worn for a missing one. The slot keeps the missing ID, so the outfit is whole again when the piece comes back. Only Save over or Clear removes a sold piece.

### Trying on and buying

At a fitting place each tab shows two groups, "Yours" and the shop's name. A shop piece shows its price before tax. A size that does not fit is listed with "Too small" or "Too big" and no preview. A preview never changes who owns the piece, its stock count or its place on the rail.

When the staged set holds unpaid pieces, the main button reads "Buy and wear · $67.80" with the total including 13% Ontario sales tax. One purple hoodie at $59.99 gives 5,999 × 0.13 = 779.87, rounded to 780 cents, and 5,999 + 780 = 6,779 cents. In cash the economy service rounds to five cents, $67.80. Until banking-and-cards offers a card, use cash.

- If the player cannot pay, the button is disabled and reads "You need $22.80 more", for the $45 of a new game.
- A press asks the place's `sell` hook once with a new receipt. shop-purchase-interface supplies it when installed. Without it, sell as `src/things/food-and-drink-items/branch.ts` does. Register each piece of stock as an inventory unit owned by the shop, its price row with `registerPrices`, and a shop till with `open`, whose actor is `world`. For a sale, `quote` the basket, check the delivery with `Inventory.preview` and pass both to `economy.settle`. It moves the money and the unit together, into the backpack. `quote` or `settleSale` alone moves no money. The clothing commit follows.
- If the settlement fails, no money moves. If it succeeds and the wearing fails, the piece is the player's, goes into the bag, and the panel says "Bought. It's in your bag."
- A second press during the sale does nothing. Several pieces are one basket.

### At the barber

Pressing E at a free chair of a barber place seats the player through the existing `Life` seat, whose `run` opens the screen in the same tick. Benches and waiting chairs keep "Sit down". Closing the screen leaves the player seated. A seated player is offered only standing up, so opening it again takes a stand and a new press.

The present chairs are part of the room's merged mesh and face a mirror about 0.8 m away, so no camera fits in front. The chair must turn. Draw a salon's free chairs as instances of one model per material, in the same place and colours, so that one can rotate. The chair turns with the character at up to 180° per second, chosen. Its nearly square solid does not turn.

The Hair tab lists the families of hair-and-facial-hair. Until haircuts-tattoos-and-beards supplies its own rule, a style is offered if none of its lengths is greater than the present length in the same region. The others follow, disabled, with "Your hair is too short for this". Buzz lengths are 1, 3, 6 and 10 mm. Bald is offered as a head shave. The Beard tab follows the same rule with that spec's lengths, 1, 8, 15, 35 and 65 mm, and "Clean". It is absent below 216 months of age. The Colour tab lists that spec's natural and dyed colours.

The Universal Barber prices apply: any haircut $27, skin fade $36, line-up only $12, beard trim $15, clean shave $24, head shave or buzz $30. A colour costs $60, chosen as about two haircuts. Prices take 13% tax. A haircut is 2,700 + 351 = 3,051 cents, $30.50 in cash.

Confirm calls `prepareEdit` and `commitEdit` once for all chosen changes together. Between them it charges through `quote` and `settle` without a delivery. If the commit fails, economy's `refund` with the salon as actor returns the whole amount in an entry linked to the sale. The game clock does not move.

### How others see the player

The look is a public description of what can be seen from outside. It is made again after each committed change, never from a preview, which residents do not see.

Its fields, in the order of a police description, are build, hair, facial hair, head cover, face cover, top, bottom, shoes and bag. A field has a type and a colour word. The short line in the panel and the phone's history starts from head cover. The top is the outermost torso piece. If it is open, the piece beneath is added, as in "black coat over orange hoodie". A raised hood adds "hood up", covers the hair field and is itself the head cover. Hair comes from the hair item's `visibleHair`: short below 60 mm, medium below 250 mm, long from there, chosen, with the colour black, brown, blond, red, grey or white, or the dye's.

The colour word comes from the area-weighted mean sRGB colour of the visible cloth, converted to hue H, saturation Sat and lightness L. Use the first rule that fits.

1. L ≤ 0.12 is black. L ≥ 0.87 is white.
2. Sat ≤ 0.12 is black below L 0.22 and grey from there.
3. H from 14 to below 70 with L ≥ 0.42 and Sat < 0.40 is beige.
4. H from 345 or below 14 is pink from L 0.72 and red below.
5. H from 14 to below 38 is brown below L 0.42 and orange from there.
6. H from 38 to below 70 is brown below L 0.35 and yellow from there.
7. H below 165 is green, below 255 blue, below 290 purple, and below 345 purple below L 0.35 and pink from there.

Grey, red, green, blue, purple, orange, yellow and pink take "dark" below L 0.30 and "light" from L 0.70. The thresholds are chosen. Check 14 has the words for the present colours. All 40 coat and trouser colours of the crowd give a word too. A garment with a second colour over at least 30% of its visible area adds "and" and that word. The 30% is chosen.

The look also has a dress level for doors and hosts: athletic, casual, smart or work, taken from the occasion tags of the outermost top, the bottom and the shoes. It is smart or work only if all three have that tag, athletic if at least two are, and casual otherwise.

### What a witness keeps

When the player does something that others can perceive, `Actions.prepare` publishes points. Add these points with `detail: 'appearance'`. A role may occur once in a sample and carries one `value` string, so `look.head` joins its four fields in one text:

|Role|Height above the feet|Offset|
|---|---|---|
|look.head (hair, head cover, facial hair, face cover)|1.72 m|none|
|look.top|1.20 m|none|
|look.bag|1.20 m|0.20 m behind|
|look.bottom|0.60 m|none|
|look.shoes|0.08 m|none|

Scale the heights by H / 1.86. Use the seated heights of perception for a seated player. A covered field publishes no point. Rays do not test the player's own body, so the bag is also seen from the front, as its straps would be. Mark the existing face point with `mask: true` when the face is covered. The new points are never in `required`. Perception decides what each person really saw: clothing within 20Q metres and a face within 10Q metres, and only inside 55° to each side. Q is the light at the point from 0 to 1, reduced by weather and glass. Outdoors by day it is 1, or 0.5 in the shade. Indoors it comes from the room's baked map or its lamps, and [personal-records](personal-records.md) found 0 at two well-lit indoor places. Measure it at every stage in Milestone 5 and list the stages where nobody can see clothes. A counter hides the shoes by the present ray test.

The witness's account keeps the seen words in its `outcome`. A later change of clothes never edits it. A resident keeps only the last 32 ordinary memories.

People also see the player when nothing happens. Every 2 s take the eight nearest of `crowd.selected` within 10 m and call `Perception.probe` with a pose from `observer()`, as `Actions.following` does. Asking by resident ID would rebuild the whole population each time. If one sees the face, note the observer's resident ID, the game minute and the fields seen, once per observer and look. Make the same note from the facts of a prepared action or `change` event that include the face. Keep the newest 200 notes for 24 hours. All four numbers are chosen. Nobody reacts to these notes.

`identify(observer, seen)` compares what an observer sees now with that observer's notes from the last 24 hours. It never reads perception's accounts, which do not say who was seen.

1. If the face is seen now, the answer is `same`.
2. Otherwise add up the weights of fields known on both sides: top 3, bottom 2, head 1, shoes 1, bag 1. All five give 8. With less than 5 the answer is `unknown`.
3. If the top's colour word differs, the answer is `different`.
4. A field with the same colour and type counts in full, and with the same colour and another type counts half.
5. The share is matched weight divided by known weight. From 0.75 the answer is `same`, below 0.5 `different`, and between them `unsure`.

Cases: only the top known, 3 < 5, `unknown`. Top and bottom known and equal, 5 / 5 = 1, `same`. The same with another bottom, 3 / 5 = 0.6, `unsure`. All known and only the hat changed, 7 / 8 = 0.875, `same`, so a hat alone is no disguise. Hat, shoes and bag changed, 5 / 8 = 0.625, `unsure`. An orange hoodie changed to purple, `different`. The weights are chosen.

This has one effect in the present game. `Actions.prepare` counts a resident as a witness of an offence only if they saw the action and the face. In the function that `prepare` returns, for every kind of action, count them also if they saw the action and `identify` says `same`. The offence is then reported and fined as today.

Two more rules make a change matter:

- **A change that is seen does not help.** At the commit of a change, prepare and commit one `change` sample with the new look. An observer who sees it, and sees the face or answers `same` for the old look, gets a note of the new look. A closed curtain, a wall or a door stops the ray.
- **The old clothes still count.** An observer keeps a note of each look, so putting the orange hoodie on again brings recognition back, as in Red Dead Redemption 2.

Add what the first witness saw, and no more, to the incident record as `look`, and show it in the phone's history through a new localized message: "Assault reported by Lee · orange hoodie, dark blue trousers". `CityState` asks an optional `witnessLook(id)` function for it, so the callers of `incident` stay as they are. When wanted-level, police-response, witness-reporting or resident-recognition-and-disguise is installed, it decides with these same functions, and the single rule above steps aside.

### Clothes to start with

A player without a single garment gets one starting set, once: a white T-shirt, the orange hoodie, the dark blue trousers and the white shoes that the student wears now, four units. The T-shirt is chosen, because the present model has nothing beneath the hoodie. Issue them with `Inventory.register`, provider `wardrobe-and-appearance-screen`, revision 1 and keys `start/base`, `start/mid`, `start/bottom` and `start/shoes`, and record that it was done. The fifth worn piece is the backpack that the player already has. Register only its garment pattern. A second unit in the slot `back` is refused. The character looks the same as before. character-creator adopts these units or replaces them before the first save. A player who later loses everything gets nothing new.

## States and edge cases

The screen is closed, opening, open, committing or closing. Only one can be open.

- **Interrupted.** Being hit, grabbed, arrested, set on fire, pushed more than 0.105 m (the limit of the present close view), falling or fast travel closes the screen in the same update without the return blend. The real body is shown, and the interruption has the character. Today a hit closes only the phone, so listen to the damage model for lost health and to the activity service for `down` and restraint.
- **Committing.** Escape closes the panel at once but does not undo a commit. The copy and the camera return when its result is known, and a failed one is reported in the prompt line.
- **Goods change while open.** A piece that disappears leaves the staged set at once, with the reason on its button. A stale commit says "That changed. Look again" and stages the new state.
- **Slow or failed assets.** Keep the last good view. After 0.25 s, chosen, the pressed button says "Fitting…". The clothing service tries for 8 s, pauses 2 s and tries 8 s again, 18 s in all. Then the button says "Can't show this now" and works again on the next press. Pressing another piece cancels the first. A late result is released and never shown.
- **Late, blurred or resized.** Drop everything late from an earlier opening. On blur a drag and the idle turn stop. On a new size compute the frame again.
- **Swimming, driving, on duty or carrying with both hands.** The prompt is absent. The gate alone does not refuse a page in all these states, so ask it with one free hand and also check swimming, driving and duty. The grip service first stows a held one-hand item. If it refuses, show its reason.
- **Short and tall bodies.** The worked table's 1.30 m and 2.18 m bodies are both inside the field limit.
- **Two bodies.** The copy and the real body are never drawn together, also in mirrors and shadows. They change places in one picture. Every camera shows the copy, so other views show an unconfirmed preview too.
- **Weather, time and closing.** Weather and time have no effect, and the screen adds no light. The audit reports a stage below 50 lux, chosen. If the place closes while the screen is open, the player can finish.

**Reload.** Saved are the outfits, the notes, the record of the starting set and any sale receipt in progress, never a staged set or an open screen. By estimate, an outfit is 24 characters plus at most 14 units of about 110 bytes, 1.6 kB, so ten need 16 kB, and 200 notes of about 200 bytes need 40 kB. Measure both in Milestones 2 and 5. A save without this record starts with ten empty slots. A record from an unknown newer version is kept unread.

**Failures.** If a required feature is missing, or any feature throws during setup, the host stops every feature and the map with them. So this item's setup must catch its own errors, report them in the audit and offer no place. If a required feature throws in its update, the host also stops this item, the old rail works as before and chairs offer "Sit down". Stopping this item closes the screen, removes everything it registered, and returns camera, input and avatar in the same update. Starting it twice changes nothing.

## Interfaces

Code goes in `src/things/wardrobe-and-appearance-screen/`, tools in `tools/things/` and the chair in `public/assets/things/`, each under the same name. Register a Thing that requires its six dependencies and `economy`, `perception`, `resident-model`, `player-activity-state`, `interaction-arbitration`, `damage-model` and `game-clock`. Register an owner with the activity service that may open, use and close a menu. Save through `ctx.saved`, `accepts`, `save()` and `ctx.checkpoint()`.

### What this item provides

- `registerPlace(place)` returns a remover. A place has `id`, `kind`, `stage` (position, floor, facing), `open()`, `allowed()` with a reason, `store` (the wardrobe store key), `stock()`, `sell(basket, receipt)`, `services()`, `chair` and `ignore` (solids the camera may pass). Refuse unknown kinds, duplicate IDs and values that are not finite.
- `openAt(placeId, options)` returns a handle with `close()`. `options.tabs` limits the tabs and `options.onDone(result)` reports what was committed.
- `turntable(host)` lends the turning camera, frames and drag area to another page. `character-creator`, the only item that depends on this one, calls it with its own panel and copies. `walk: true` makes the copy walk on the spot.
- `outfits.list()`, `save()`, `stage()` and `remove()`, for change-clothes.
- `lookFor(actor)` returns the description with revision, fields, colour words and dress level, or `pending`. It works for residents too. `describe(fields)` returns the sentence, `points(actor, pose)` the perception points, and `identify(observer, seen)` the answer with matched and known weights.
- Events `opened`, `staged`, `committed`, `bought`, `closed` and `lookChanged`, each with actor, revision and place.
- `audit()` lists every place with its arc, frame, light, provider and state.

### What it uses

- **UI framework:** `register`, `present`, `dismiss`, `bind`, `tokens` and the model's `preview(mount, bounds)`. The turn buttons use the bindings KeyQ and KeyE.
- **Clothing:** `registerPattern`, `previewOutfit` with its release, `prepareChange`, `commitChange`, `cancelChange`, `outfitFor`, `observe`. It alone moves the units of a change.
- **Inventory:** `owned`, `held`, `contents`, `get`, `preview`, `serial`, `register`, `subscribe`. Its listeners run inside every commit in the game, so only mark the screen as changed there and do the work in `update`.
- **Wardrobe generator:** the occasions in a piece's pattern data. Its planned `outfit(actor, viewer)` also returns a visible description. Build `lookFor` on that, so that there is only one.
- **Face and hair:** `previewFace` and `previewHair` for the copy, and `hairFor`, `visibleHair`, `prepareEdit`, `cancelEdit` and `commitEdit` for the barber.
- **Economy:** `registerPrices`, `open`, `quote` with a tender of `cash` or `electronic`, `settle` and `refund`.
- **Camera:** when third-person-camera is running, hold its exclusive `requestView` lease. Until then add one optional `view` function to `Chase`, asked where `CloseView.view` is asked today and winning over it. It places the existing camera and returns the field of view. `yaw`, `pitch`, `distance` and `arm` keep their values.

### Items that will plug in

- Places: change-clothes, player-home, clothing-and-shoe-store-interiors, and hair-salon-and-barber-interiors with its price lists and chair.
- Rules: shop-stock-and-assortment for stock, shop-purchase-interface for `sell`, haircuts-tattoos-and-beards for cuts.
- Readers of `lookFor`, `identify`, `describe` and `change` events: resident-recognition-and-disguise, reactions-to-player, witness-reporting, wanted-level and police-response. private-club-access reads the dress level.
- clothing-wear-dirt-and-wetness adds "wet", "torn" or "bloody" to a field. gamepad-controls sends a stick to the turn and a trigger to the frame switch.

### Existing code this touches

- `src/eng-hoodie.ts`: `fitting(r, x, z)` keeps its signature, labels, tones and `purple` set. While this item runs, the rail's action opens the screen instead. Until Milestone 3 sells the purple hoodie, its panel has one more button, "Wear a purple hoodie", that runs the old free change. Check 10 of clothing-layer-system tests that change, so run it with this item stopped. `dressStudent`, the caller `src/eng-novelties.ts` and `tests/eng-novelties.test.mjs` stay. Clothing-layer-system keeps the free colour as a temporary preview above the real outfit, until the next commit or the end of the session.
- `src/city-icon-service.ts` and `src/city-linden.ts`: `stylingStation` keeps its signature, positions, seats and solids. `barberChair` is drawn as instances for free chairs, and their seats get `run` and the new label. The patron's chair stays merged.
- `src/camera.ts` gets the one optional function. `src/life.ts` does not change: it already calls a seat's `run` after seating the player.
- `src/things/perception/actions.ts` adds the points and the one witness rule. `following` and `stationActions` do not change. Run `perception.test.mjs`, `accounts.test.mjs` and `coverage.test.mjs` in `tools/things/perception/`, and update any that compare a whole list of points. Results do not change for a player whose look is `pending`.
- `src/city-state.ts`: an incident gets an optional `look` text. Old records show the old line. The new line goes into the localized text system's `messages.ts`.
- `src/main.ts` exposes `walk.appearanceQA` beside `inventoryQA`. The name `wardrobeQA` belongs to wardrobe-generator.

## Coverage

This item registers the places in the present map:

|Place|Kind|Stages|
|---|---|---|
|EngSoc Novelties rail, Pearl Sullivan Engineering|fitting|1|
|City Style Salon & Barber Shop, venue 2100330008|barber|7|
|Andrew Nuri Hair Studio, Linden Square, level 2|barber|3|

That is 1 + 7 + 3 = 11 stages. The rail offers one product, the purple hoodie, with three units in stock, chosen, at the campus store's $59.99, labelled as a comparable.

No home that the player can enter has a wardrobe today, so the home kind is proved with a test place. Change rooms drawn in the map stay scenery until change-clothes opens them.

The wishlist counts 111 clothing and 17 shoe shops, 128 in all, and 61 hairdressers. Their owners bring at least one stage each. The audit lists all registered places by city, stages that need the follow camera and shops not built yet, and fails for a place without a floor or a provider.

## Art direction

**Panel.** Use the framework's look, with its gold #ffcf36 and ink #192123 for the chosen piece, which also has a tick. There are no thumbnails. A piece makes the clothing service's cloth sound.

**Character.** The copy uses the worn outfit's garments, materials and wear, always at full detail. It stands in the idle pose, looks at the camera and blinks. It pivots on the spot, because the game has no turning step.

**Chair.** Rebuild `barberChair` from its present numbers with a Blender script as one GLB with the material library's upholstery and steel and the same silhouette. It has at most 1,500 triangles and no texture of its own. City Style shows the most at once: 7 × 1,500 = 10,500 triangles in 2 instanced draw calls, and 2 more per shadow pass. Beyond 20 m the level-of-detail service may merge it.

|Part|Triangles|Draw calls|Texture memory|
|---|---|---|---|
|Copy, in place of the hidden body|as the same outfit when worn|the same|shared|
|One preview kept ready|0 drawn|0|at most 8 MB, ASTC 6 × 6 or BC7|
|Chairs, worst room|10,500|2, plus 2 per shadow pass|0 MB|

Keep the last three previews ready, 3 × 8 = 24 MB, and release them all 10 s after closing. Both are chosen. None of these costs has been measured.

**Reference.** Skin, cloth and shoes have the same colours in the first view as on the present `student.glb` in the follow view, in the same room and light.

## Milestones

```json
[
  {"title":"Turning view and owned clothes by layer","goal":"At the Novelties rail and at a test home the screen opens on E, films the character from a turning camera, previews owned pieces by layer, commits them with Wear and restores everything on Escape. The rail's free colour change stays available in its panel."},
  {"title":"Ten saved outfits","goal":"The player saves, names, stages, overwrites and clears ten outfits made of real owned units, and an outfit with a missing piece says what is missing and offers the rest."},
  {"title":"Try on and buy at a fitting place","goal":"Shop pieces are previewed on the character without changing stock or ownership and one press buys and wears them at the shown total, with refusals and failed sales leaving money and goods correct. The purple hoodie on sale replaces the free change."},
  {"title":"Hair, beard and colour in a barber chair","goal":"One press at a free chair seats the player and turns the chair to the camera. Cuts, beards and colours that the hair allows are previewed, then paid for and kept."},
  {"title":"The look that residents and police see","goal":"Every committed change produces a description, witnesses store what they could see of it, and can name the player by the same clothes but not after a change out of their sight."},
  {"title":"All present places, touch and narrow screens","goal":"All eleven stages in the present map work, by touch, in portrait and with reduced motion, later items can register places, and an audit reports every place in both cities."}
]
```

## Acceptance checks

### Common setup

None of these checks can run today, because neither this item nor its four planned dependencies exist. The harness, the rail, the chairs, the inventory, the economy, perception and the history line exist. Each milestone delivers the rest that its checks use.

`node tools/things/wardrobe-and-appearance-screen/check.mjs N OUT` runs all checks through milestone N on Ralph in muted Chrome with Metal, `?qa`, 960 × 540 at scale 1, desktop, en-CA. Harness cases use a new save, seed 37, `when` `2026-10-06T13:00:00-04:00`, sky Clear and `level` `1` at R and B and `ground` at Q. There are 60 ticks per second and an input shows in the next. They wait for `game`, `fonts`, `terrain`, `pose` and the gate `wardrobe-and-appearance-screen/ready`, which this item adds with `registerCapture` and opens when the starting set is worn and the fixture pieces have loaded. A case is one fresh page, cannot send Q or a mouse drag, and replaces the clock. So the script does Q, drags, reloads and time measurements with its own browser steps.

Milestone 1 adds `walk.appearanceQA` with `place(spec)`, `give(units)`, `set({cash, hair, stock})`, `delay(asset, seconds)`, `fail(asset)`, `hurt()`, `witness(id, pose)`, `strike(id)`, `read()` and `reset()`. `set` changes cash with the economy's test-only `adjust`. `hurt` gives the player one light blow through the damage model's `applyBatch`. `strike` calls the real `Connections.hit`. `witness` holds a resident in `crowd.selected` at the pose, after the crowd's own update, and calls `perception.setPopulation` with only the named residents and their city numbers. Otherwise anybody on a path within 40 m can be the first witness. `read()` returns the state, angles, field, unit IDs, slots, labels, camera pose and timed events. Fixture pieces are a black hooded parka (outer, 1,400 g), a grey sweater (mid), blue jeans and black boots.

**Pose R**, the rail: Pearl Sullivan Engineering, level 1, (194.454141, 6.045, −317.249938) in metres east, up and south, camera yaw 0.496367, pitch 0.18. The press turns the player to the rail's point, 0.58 m away at (194.178, −317.764), on bearing 208.2°. The full frame's casts were clear from 285° to 345°, and the closer frames' over a longer run around it.

**Pose B**, a City Style chair: venue 2100330008, level 1, chair at (237.889, 8.230, −700.077), seat value 0.4996, so the seated character faces the mirror on bearing 28.6°. Start in the aisle at (237.226, 8.230, −701.213), camera yaw −2.613, pitch 0.14. The chair is 1.32 m away, and `Life.offer` returned it there.

**Pose Q**, the Arts Quad: (57.8, 58.1), ground 5.207, camera yaw 1.438, pitch 0.084. The character faces bearing 262.4°, almost west.

Record two cameras: `player`, which shows the panel, and `wide`, a fixed harness camera without it, whose vertical field is always 56°. Its places and angles, yaw then pitch in radians, are (194.264, 8.045, −314.031) with −0.059, 0.329 at R, (236.564, 10.03, −702.349) with −2.614, 0.295 at B, and (61.632, 7.267, 58.612) with 1.438, 0.219 at Q. Both cameras show the copy. Positions agree within 0.01 m and angles within 0.5°.

1. **Milestone 1, open and close at R, player and wide views.** Press E at tick 60 and see the panel at 61. The arc is 285° to 345°, so β = (285 + 345) / 2 = 315° and ψ = 315 − 30 = 285°, a turn of 285 − 208.2 = 76.8°. The motion ends at tick 60 + 0.35 × 60 = 81, within one. The camera is then 2.36 m away on bearing 315° and 1.25 m up, at (192.785, 7.295, −315.581), with a field of 66.8°. In `player` the whole character lies inside x 36 to 518 and y 32 to 502 and is 1.86 / 2.232 × 432 = 360 px high, within 20. `wide` shows one body at the rail, not two. Press Escape at tick 180. By tick 180 + 0.25 × 60 = 195 the follow camera is as recorded and the real body faces 208.2°. Hold W from tick 200 to 215 and the character walks. Open again and press "Wear a purple hoodie": the hoodie turns purple and stays so after closing.

2. **Milestone 1, every side in a narrow arc.** At R open at tick 60 and press the turn key E at tick 120. φ goes from 30° to 75° by tick 135. β uses the 30° up to its limit of 345° and the body turns the other 15°, so ψ = 345 − 75 = 270°. Press E six more times, 20 ticks apart. φ ends at 75 + 6 × 45 = 345°, β is still 345° and ψ is 0°. Q brings φ to 300° and a drag of 100 px to the right to 300 − 100 × 0.4 = 260°. The camera stays inside the arc.

3. **Milestone 1, change by layer and commit, player and wide views.** At R use a test home place and give the four pieces. Open Coats and press the parka. The next picture shows it, and the worn set still has the five starting units. Press "Hood up" and "Zipped". The line reads "Black parka, hood up, dark blue trousers, white shoes, dark blue backpack". Open Tops. The parka leaves the picture and is still staged. Press Escape. Everything is as before. Repeat and press Wear. One clothing commit follows, the worn set has six units and the button says "Wearing this". After closing, `wide` shows the parka on the real body.

4. **Milestone 1, edge case: slow, failed and late pieces.** Delay the sweater by 2 s. Press it, and the orange hoodie 30 ticks later. "Fitting…" appears 15 ticks after the first press. The sweater never appears and its late result is released once. Fail the boots. The character stays dressed in every picture, and the button says "Can't show this now" 18 s after the press. Close and reopen within 10 ticks while a delayed piece is on its way, and nothing from the first opening appears. Press the trousers that are on, and they stay with "Choose another pair instead".

5. **Milestone 1, edge case: interruption and no room.** Open at R and call `hurt()` at tick 120. In the next picture the panel is gone, the real body shows, input is free and the worn set is unchanged. Then register a test place whose fixture reduces the arc to 15°. The follow camera stays and eight turn presses rotate the copy through 360°. Call `walk.things.stop()` while the screen is open. No panel, hidden body, camera function or listener remains. After `restart()` the rail opens the screen again.

6. **Milestone 2, save, wear and rename, player and wide views.** At R with the test home and the four pieces, stage the parka and jeans and press the first empty slot. Its name is "Black parka and jeans". Rename it "Snow day". Press Escape, open again and press "Snow day". `player` shows the parka and jeans, and the worn set is still the starting set. Press Wear. The slot's six units are worn with the same IDs. The script reloads the page. The slot and the worn set are the same and the screen is closed, as `wide` shows. Then fill all ten.

7. **Milestone 2, edge case: missing pieces.** Wear the starting set. Lend the parka to p0003 through the inventory. "Snow day" says "Parka is on loan to Nora", and pressing it stages every other piece. Return the parka and the slot is ready again. Sell the jeans. The slot says "Sold" and staging keeps the trousers now worn. Press Clear once and wait 200 ticks, more than 3 s. The slot is still there. Press Clear twice within 60 ticks and it is empty.

8. **Milestone 3, try on and be refused, player and wide views.** At R with the rail's own place and the new save's $45, open Tops and press the purple hoodie. The button says "You need $22.80 more", as 6,780 − 4,500 = 2,280 cents. The stock is 3 and the player owns no new unit. `player` shows the purple hoodie and the line begins with it. Press Escape. In `wide` the hoodie is orange.

9. **Milestone 3, edge case: buy once.** Set $100, stage the purple hoodie and press "Buy and wear · $67.80" twice, 2 ticks apart. There is one sale, 10,000 − 6,780 = 3,220 cents are left, the stock is 2, the purple hoodie is worn and the orange one is in the backpack. Reset for each further case. If the clothing commit fails after the sale, money and stock are as above and the new hoodie is in the backpack. If the sale fails, the player has $100 and the stock is 3. With 9,500 g in the backpack a 600 g hoodie would make 10,100 g, over its 10,000 g. The button names the hoodie and no money moves.

10. **Milestone 4, a haircut in one press, player and wide views.** Set shoulder-length hair and $100. At B press E at tick 60. The character is seated and the panel open at tick 61. With this chair ignored, the head frame's casts were clear from 95° to 325°. So β = 210°, φ = 30°, ψ = 180° and the chair turns by 180 − 28.6 = 151.4° in 151.4 / 180 = 0.84 s, 51 ticks. The camera ends 1.30 m away at (237.239, −701.203). Press three offered styles, each shown in the next picture, and Confirm the last. 10,000 − 3,050 = 6,950 cents are left and `hairFor` has one new revision. In `wide` this chair faces the aisle and the other six stand as before. Press Escape. The chair turns back with the character still seated, and E stands up.

11. **Milestone 4, edge case: what cannot be cut.** With a 6 mm buzz, longer styles and the 10 mm buzz are disabled with "Your hair is too short for this", and 6, 3 and 1 mm and the head shave are offered. No beard is offered to a clean chin. If `commitEdit` fails after the charge, a refund linked to the sale returns the $30.50 and the old hair shows. City Style has no waiting seat, so use the one in the Nuri studio at (656.944, 12.303, −273.335): it only seats the character. Make the hair service throw in its update. This item stops too, and chair B offers "Sit down".

12. **Milestone 5, seen from two distances at Q, player and wide views.** Hold p0026, Lee, city number 9000000026, at (45.8, 58.1), 12.0 m to the west, facing east with yaw 4.712, and as the victim p0054 at (56.9, 58.1). Perception's `resolve`, run in Node on these poses with the sun at 41.2°, found every line clear and no shade, so Q is 1. Call `strike` on p0054. 12 m is inside 20Q = 20 m and outside 10Q = 10 m, so the account holds "orange hoodie", "dark blue trousers" and "white shoes" without a face, and Lee is not a named witness, as today. Reset, hold Lee at (49.8, 58.1), 8.0 m away, and strike again. Lee now has the face, and the history reads "Assault reported by Lee · orange hoodie, dark blue trousers, white shoes, dark blue backpack". In Rain Q is 0.75 and the limits are 15 m and 7.5 m, so at 8.0 m Lee has clothes and no face. `player` shows the history and `wide` the people.

13. **Milestone 5, known by the clothes, and the change.** Reset and hold Lee at 8.0 m for 3 s, so that the 2 s probe notes the face and the orange hoodie. Move Lee to 12.0 m and strike p0054. The hair, top, bottom, shoes and bag match, 8 / 8 = 1, so `identify` says `same` and Lee is a named witness without seeing the face. Reset. After the first sight remove Lee, change to the purple hoodie with a test home at Q, and return Lee at 12.0 m. Strike. The answer is `different`, no witness is named and the fine is $0. Put the orange hoodie on again out of sight and strike. Lee names the player again. Last, change to purple while Lee stands at 8.0 m in clear view. Lee gets one new note and says `same` for purple at 12.0 m. With a solid test screen between them during the change, Lee says `different`.

14. **Milestone 5, edge case: words and limits.** The colour rule gives #d96e34 orange, #273445 dark blue, #eee8dc white, #273237 dark blue, #553186 purple, #ded5bc beige, #e2b041 yellow and #1e2021 black. The six cases in "What a witness keeps" give, in their order, `unknown`, `same`, `unsure`, `same`, `unsure` and `different`. Hold Lee 2 m from R and preview the purple hoodie, given by the fixture. `lookFor` still says orange and no event is published. Commit it. If the light at R is at least 0.25, Lee gets a note, and otherwise the audit lists R as a stage where clothes cannot be seen.

15. **Milestone 6, all eleven stages and the wide view.** Visit each stage of the Coverage table, open and close the screen and take a `player` still and a fixed view from the doorway. Each stage has an arc of at least 20° or is listed as a follow-camera stage, and nothing covers the face. In my casts the ten chairs had 160° or more. The audit lists 1 fitting place and 10 barber stages in Waterloo and none in Kitchener, and the 128 clothing and shoe shops and 61 hairdressers as absent. Register a test place at Kitchener City Hall, (3988.51, 1980.51), without opening it, because it lies outside today's playable map. The audit counts it under Kitchener through `municipality(x, z)`. Capture a chair from 20 m in reduced and full detail with a clear line set by the fixture. The silhouettes are identical and no channel differs by more than 2 of 255.

16. **Milestone 6, edge case: touch, portrait and reduced motion.** Use device phone at 390 × 844 at R. The panel covers y 508 to 812, the character stands wholly above it with a field of 88.0°, and every button is at least 44 × 44 px. Drag 100 px and see 40°. Pinch by 20% in Tops and see the full frame. Choose, wear and close by touch. At 320 × 480 the first view is Upper body at 69.8°. With reduced motion, opening and closing take one picture each and φ holds for 20 s without input. Without it φ begins to rise after 6 s and at 10 s has turned 12 × 0.5 + 12 × 3 = 42°, within 2°. No caption covers a button.

17. **Milestone 6, performance.** Nobody has measured today's cost. Before Milestone 1 record calls, triangles and 30 s of frame times at R and B. Measure outside the harness, whose clock is not real. At R freeze the scene and render the first view with the copy in the worn outfit, then with the real body in the same pose and no panel. `walk.info()` reports the same calls and triangles. At B compare 7 instanced chairs with the old merged ones: at most 2 more calls in the colour pass and 2 per shadow pass, and at most 10,500 chair triangles. Over 30 s at R the 95th percentile frame time of the first view is at most 1.0 ms, chosen, above the follow view's. With 60 test pieces the panel has at most 200 elements. Open and close 50 times. Geometry and texture counts 10 s after the last closing equal those 10 s after the first, and no listener or preview is left.

## Out of scope

- Making, tearing, washing and dirtying garments, and dressing by hand: clothing-layer-system, change-clothes and clothing-wear-dirt-and-wetness.
- Which clothes exist: wardrobe-generator and the clothing families.
- The first character: character-creator.
- Hair shapes, growth, tattoos and cutting time: hair-and-facial-hair and haircuts-tattoos-and-beards.
- Shops, tills, theft and carrying garments: clothing-and-shoe-store-interiors, shop-purchase-interface and pick-up-and-hold.
- The barber's work: job-hairdresser.
- Homes: player-home and closet-and-wardrobe-contents.
- Fading memory, remarks, calls, searches and entry rules: the readers listed under Interfaces.
- Warmth: body-temperature.
