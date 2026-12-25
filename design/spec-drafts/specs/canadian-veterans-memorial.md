# Canadian Veterans' Memorial on Veterans' Green

## Summary

Timothy Schmalz's bronze stands on a dark granite plinth in a round flower bed at University Avenue West and Hazel Street in Waterloo. An old veteran in a wheelchair holds out a red poppy, a soldier of the First World War holds the veteran's other hand, and behind them hundreds of smaller figures run back through time and up into the air until they end in a point. This item builds the bronze, the plinth, the soil of the bed, the poem stone, the thanks stone, the small poppies people leave on the ledge, and three wreaths each November. Everything stands at its real place and size, worked out from dated photographs and city aerial pictures. The place is about 35 m beyond today's walkable edge, so the player can see the memorial from the Hazel Street corner now and can walk up to it when the map grows.

## References

I read these on 24 December 2026. Sizes marked "derived" were worked out from the pictures and can be wrong by the stated amount.

### Records

- [City of Waterloo PublicArt layer](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/PublicArt/FeatureServer/0), last edited 26 October 2017, OBJECTID 22: "Canadian Veterans' Memorial", bronze, 2006, 50 University Avenue West, by Timothy P. Schmalz, given in 2006 by the Kitchener Waterloo Naval Association. It also gives a point.
- [Veterans Affairs Canada, memorial 7152](https://www.veterans.gc.ca/en/remembrance/memorials/national-inventory-canadian-memorials/details/7152), changed 26 May 2025: unveiled on 5 November 2006, with the text of the inscriptions and six undated photographs. Its coordinates fall on the street, 34 m from the plinth, so do not use them.
- [Veterans Affairs Canada, Veterans' Green](https://www.veterans.gc.ca/en/node/153520), changed 26 May 2025: the parkette was rebuilt in 2005, the Year of the Veteran, in the middle of homes built for returning veterans from 1946. It shows the banners and the story panels, which are not part of this item.
- [OpenStreetMap node 308899785](https://www.openstreetmap.org/node/308899785), edited 18 March 2025: a second point for the memorial.

### Pictures

- [Ontario War Memorials, "Waterloo Canadian Veterans' Memorial"](http://ontariowarmemorials.blogspot.com/2018/11/waterloo-canadian-veterans-memorial.html), posted 3 November 2018. It has 27 photographs, P1040492 to P1040519. The camera date in P1040497 is 16 July 2018. They show every side of the bronze, the plinth, both stones with readable text and the bed in flower. This is the main source for shape.
- [365 Project, photograph of 4 November 2023](https://365project.org/princessicajessica/365/2023-11-04): the bronze from the east-south-east in autumn. The poppy in the hand is bright red. No wreath is in the picture one week before Remembrance Day.
- [MaritimeQuest](https://www.maritimequest.com/misc_pages/monuments_memorials/canadian_veterans_memorial.htm), posted 26 March 2012: two photographs from the sculptor, taken when the bronze was new and brown.
- [City aerial photographs](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer): layer 44 (spring 2026, 0.10 m pixels), layer 42 (April and May 2025), layer 8 (August 2023, 0.07 m pixels) and older layers back to 2018. The round bed, the paved ring and the two stones can be measured on them. In April the bed is bare soil.

### November wreaths

- [Royal Canadian Legion, Memorial Wreaths, 2026 catalogue](https://ns.legion.ca/wp-content/uploads/2026/06/200817_WreathCatalogue2026_EN.pdf): photographs of the #8, #14, #20 and #24 wreaths, the purple ribbon that reads "LEST WE FORGET / NOUS NOUS SOUVIENDRONS", the wire stand that comes with each one, and the lapel poppy.
- I read the number as the width in inches. A search result for the Sarnia Legion branch called its 14 inch wreath small and its 20 inch wreath large, but that page no longer opens.
- I found no report, date or photograph of a wreath at this memorial. A 2018 newspaper mention of a gathering at "Veterans' Green in the St. Mary's Heritage District" is about a different place, in Kitchener. The number, size, date and position of the wreaths below are therefore chosen.

## Player experience

From the corner of Hazel Street, 49 m away, the player sees a dark shape between the bus stop and the white terraces. One end is a tight group of people and the other end is a spike that points up over the grass.

From the paved ring the front becomes clear. A veteran in a beret and blazer sits in an old wheelchair with spoked wheels and stretches one arm toward whoever is standing there. The poppy in the hand is the only colour in the bronze. A soldier in a flat steel helmet stands at the chair and holds the veteran's other hand. A second soldier, in a tam, looks over the veteran's shoulder.

Walking round to the side opens the rest. Behind the first three come a sailor, an aviator with goggles, a nurse, a piper, gunners and riders, each row smaller than the last and wearing older clothes. They stand on something between rock and smoke. After about four metres a person is no bigger than a thumb, and then only a rough edge is left against the sky. Standing under the high end, the player looks up at its folded underside.

The words are part of the visit. The oval on the front says "Canadian Veterans' Memorial". A black stone by the path carries the sculptor's poem above etched poppies. A second stone near the street thanks the people who paid for the work. The large words can be read from the path, and the small lines from about a metre away.

Small faded poppies lie along the ledge all year. For most of November there are fresh red ones too, and three green wreaths stand on the paving. They come and go when nobody is looking. Nothing pops up, there is no music and there is no reward for coming here.

The memorial makes no sound and has no lamp of its own. At night it shows by the park lamp 9 m away and by the street.

## Behaviour and numbers

### Positions and facing

Positions are metres east and south in the game, from the survey's `project` function or read from an aerial picture. Height is the `ground.bin` height. "Facing" is the compass bearing that the front looks toward.

| Piece | Position | Facing | Ground under it | Evidence |
| --- | --- | ---: | ---: | --- |
| Memorial, centre of the round bed | (1154.78, −602.33) | 180° | 0.20 to 0.26 m | Layers 8, 42 and 44, ±0.15 m |
| Poem stone | (1151.86, −597.65) | 203° | 0.27 to 0.30 m | Layers 42 and 44 and photograph P1040497, ±0.2 m |
| Thanks stone | (1143.66, −587.11) | 332° | 0.77 to 0.89 m | Layers 8, 42 and 44, ±0.2 m |

The city's point (1154.66, −602.41) is 0.14 m from the bed centre and OpenStreetMap's point (1154.50, −603.65) is 1.35 m from it. The bed centre is better than both, because its edge is a clear circle in three aerial pictures. The bearing of the thanks stone follows its length, which runs parallel to University Avenue. Its text faces the park, because the street is behind it in P1040498.

Take the highest `ctx.ground.finished` sample under the footprint as the base height, and continue every foot 0.40 m below it. `finished` includes the paving that lies under part of the poem stone. Do not use `supportY` of the placement service here, because it returns nothing outside `insideWorld`. The memorial has one base height for bed, plinth and bronze. From today's grid it is about 0.26 m.

The placement rows store the facing as game yaw, which is the negative bearing: −3.142 for the memorial, 2.740 for the poem stone and 0.489 for the thanks stone. The row reader accepts −π and rejects +π.

All local positions below start at the bed centre: x to the east, y up from the base height, z to the south.

### Sizes of the bed and plinth

I matched one camera to each of the photographs P1040497 and P1040503, with the bed radius fixed at 2.95 m from the aerials. The remaining error was 1.9 pixels at a width of 1,600. The sizes below come from that fit and are good to about 0.10 m unless noted.

| Part | Size |
| --- | --- |
| Bed | Circle of 2.95 m radius |
| Plinth cap | 2.15 m wide and 3.29 m long, all four corners cut by 0.38 m, centre at x 0.04, z 0.26 |
| Plinth height | 0.95 m, of which the cap is the top 0.14 m and the light grey foot the lowest 0.19 m |
| Plinth body | Set in 0.04 m under the cap on every side |
| Oval on the front | 1.10 m wide and 0.49 m high, centre 0.50 m up |
| Crest on each cut front corner | 0.20 m wide and 0.40 m high, centre 0.52 m up, derived from P1040497, ±0.05 m |

### The bronze

The rock under the front group covers x −0.77 to 0.69 and z −0.75 to 1.40 on the cap, and its top is at 1.11 to 1.21 m. The whole work is 4.09 m high, ±0.2 m, so the bronze alone is about 3.1 m high.

| Point | Local position (x, y, z) |
| --- | --- |
| Poppy in the right hand | (−0.04, 1.80, 1.30) |
| Top of the veteran's beret | (0.08, 2.61, 0.74) |
| Top of the soldier's helmet | (0.31, 2.97, 0.33) |
| Hub of the east wheel, wheel 0.60 m across | (0.50, 1.49, 0.79) |
| Highest point, the end of the tail | (0.59, 4.09, −4.24) |

The heads and the lower edge of the tail follow these heights. They were measured on the east side with an assumed x of 0.40, so allow ±0.15 m.

| z | −0.6 | −0.9 | −1.4 | −2.2 | −2.75 | −3.4 | −4.24 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Heads | 3.10 | 3.19 | 3.32 | 3.53 | 3.69 | 3.85 | 4.09 |
| Lower edge | 1.22 | 1.98 | 2.59 | 3.01 | 3.29 | 3.65 | 4.09 |

The heights at −0.9, −1.4, −2.2, −2.75 and −3.4 are interpolated between the nearest points that I measured. The width is chosen by eye from the front photographs: 1.30 m at the helmet, 0.90 m at z −1.4, 0.45 m at −2.75 and 0.05 m at the end. The tail bends a little to the east, as the shadows in the aerials show.

**Front group.** These are the people who can be recognised in P1040493 to P1040503:

1. The veteran: beret, blazer with medals and a round badge on the pocket, wide trousers, laced shoes, both feet on the footrest. The right arm reaches forward and a little down. The face is old and thin.
2. The soldier of the First World War, east of the chair: shallow steel helmet, pouches, two medals, wrapped lower legs, heavy boots. This soldier looks down at the veteran and holds the veteran's left hand at chest height.
3. The soldier in a tam, behind the chair on the west side: younger, a drum held at the hip.

Both wheels of the chair have flat radial spokes and a wide rim. The gap between the arm, the chair and the soldier's legs is open. Daylight shows through it.

**Procession.** Behind the front group build these figures, in this order from front to back on the east side: a sailor in a round cap, a soldier with a net on the helmet and a rifle with a bayonet, an aviator with raised goggles, a soldier with a fur collar, a piper, a nurse in a veil, a bearded man, a woman in a cap, two riders on horses with a gun behind them, a group with a stretcher, and soldiers in flat, peaked and three-cornered hats. The west side has a similar row with a gas mask, a second nurse, a stretcher with a wounded person and two flags near the far end. P1040502 and P1040505 to P1040519 show both sides.

Figure height falls smoothly with distance, from about 1.8 m at the front to 0.10 m near the end. Those two numbers are chosen from the fit and from P1040502. Model at least 60 separate figures on the two sides, in no fewer than 20 different types of dress. Between them and behind them only heads show, at least 200, also chosen. Beyond z −3.4 a figure may be a head and shoulders with no face. The last 0.3 m is a broken edge without people.

**Signature.** A cast plate on the east side of the rock, 0.30 × 0.14 m with its centre at (0.66, 1.08, 0.55), reads "TIMOTHY PAUL SCHMALZ 2006" with a small cross before the name. Its size is derived, ±0.04 m.

### The words

Every word is real text in the real place. Copy it letter for letter from the photographs and compare it with the text at Veterans Affairs Canada.

| Place | Text |
| --- | --- |
| Front oval | "Canadian / Veterans' / Memorial" on three lines, raised pale capitals and small letters with serifs |
| Poem stone, middle face | The seven lines from "From distant eternity" to "A challenge to remember", in a light handwriting style, then "Timothy P. Schmalz" small at the right |
| Thanks stone | The complete text of P1040498, from "Never before has a multi-dimensional work of art" through the date "November 5, 2006" to the last row of committee names, with its line breaks |

This spec does not repeat the private names on the thanks stone. The builder reads them from the photograph. If a letter cannot be read there, check the Veterans Affairs page before choosing one, and record the choice in the recipe.

### The two stones

**Poem stone.** A polished black block with cut corners stands on a rough light grey foot 0.28 m high. The block is 1.10 m wide and 0.75 m deep. The middle front face is 0.45 m wide and carries the poem. One face on each side turns back by about 40°. The top slopes down toward the reader, from 1.45 m above the ground at the back to 1.10 m at the front, and carries the crest in white. White etched poppies cover the lowest third of the three front faces. The back is plain. The width and heights are derived, ±0.10 m. The depth, the face width and the angle are chosen from P1040494.

**Thanks stone.** A polished dark grey slab, 1.25 m wide, 1.00 m high and 0.15 m thick, stands on a rough light grey foot 1.50 × 0.35 m and 0.28 m high. Width and height are derived, ±0.10 m, and both depths are chosen. The back is plain, which is chosen because no photograph shows it.

**Crest.** It is the same on the plinth and the poem stone: a crown above a ring of white maple leaves, with an open poppy in the middle. The poppy is red on the plinth and pale on the poem stone.

### Bed

The map has grass inside the paved ring today. Draw a disc of dark soil and shredded bark, 2.95 m in radius, with its top 0.03 m above the base height and a skirt that goes 0.40 m down. That is what the aerials show in April. The bed in flower, pink petunias with blue salvia, belongs to `annual-flower-beds-and-baskets`. Until that item ships, the bed is bare all year.

### Poppies on the ledge

P1040494 and P1040497 show about 14 lapel poppies on the cap along the front of the rock, faded to orange in July. Keep 14 there all year. They are 0.040 m across and lie flat within 0.06 m of the rock, between x −0.50 and 0.70. The width is chosen from the normal size of a lapel poppy. The positions are a fixed list made once with seed 17.

### November

| Rule | Value | Basis |
| --- | --- | --- |
| Wreaths and fresh poppies appear | 11 November, 13:00 in Waterloo | Chosen: the end of the Waterloo ceremony in the game's calendar |
| They are taken away | 1 December, 09:00 | Chosen, so that they stay for the rest of November |
| Large wreath | One #20, 0.51 m across, with the purple bow and the inscription ribbon | Legion catalogue, inches read as width |
| Small wreaths | Two #14, 0.36 m across, with the purple bow | Same |
| Fresh lapel poppies | 24, bright red, on the front of the cap between z 1.45 and 1.85 | Chosen |

Dates repeat every year. The rule is one pure function, `november(instant)`, which returns `true` from `boundary(year + '-11-11', 780)` up to but not including `boundary(year + '-12-01', 540)`. `boundary` is the game clock's own function for a local date and minute.

The three wreaths stand on their wire stands on the paving, just outside the bed: the large one at x −0.95, z 3.11, the small ones at (1.00, 3.09) and (1.45, 2.91). Each faces away from the bed centre and leans back by 15°, a chosen angle. The lowest leaf is 0.08 m above the paving. This arrangement leaves the oval free: seen from the player's normal place in front, the wreaths end at least 0.3 m to the side of it. The paved ring is 2.5 m wide, so about 2 m stays open for walking.

The large wreath is a ring of green moss 0.10 m thick with seven red cloth poppies with black centres along its lower half, and red, orange and cream maple leaves between them. The small one has three poppies. The bow is at the top. The large one has the ribbon across the opening with "LEST WE FORGET" and "NOUS NOUS SOUVIENDRONS" in gold.

**Changing the picture.** The record follows the date in the first update after the clock passes it, also after a sleep or a time skip. When the page loads, the first picture already follows the date. After that the picture changes in the first update in which the player's camera does not have the place in view. Test the bounds of the wreaths and the cap, grown by 0.5 m, against `ctx.camera`, which the game moves before it updates this item. Put this test and the distance rule under States and edge cases in one pure function, `mayChange(camera, player)`. All 3 wreaths and 24 poppies change together. The 14 old poppies stay.

Nobody lays the wreaths in this item. `event-remembrance-day` may bring a person who does it, with the hooks below.

### Solid parts

`Bounds` in `src/physics.ts` knows only upright walls: a line on the ground, a radius, a bottom and a top. Use `line` for all of them, not `box`, because a box of this size gets a ledge that the player can climb.

| Part | Walls |
| --- | --- |
| Plinth | Eight lines of 0.01 m radius round the real outline of the cap, from 0.40 m below the base to 0.95 m |
| Barrier above the plinth | The same eight lines from 0.95 to 1.95 m, with `camera` false so that the lens may pass |
| Plinth fill | Five lines along z of 0.22 m radius, up to 0.95 m, at x 0.04, 0.04 ± 0.42 and 0.04 ± 0.85. They reach 1.42 m to each side of z 0.26, the outer two 1.17 m |
| Rock and chair | One line from (−0.04, −0.02) to (−0.04, 0.67), 0.73 m radius, from 0.95 to 1.95 m |
| Front group | One line from (0, −0.30) to (0, 0.40), 0.60 m radius, from 1.95 to 2.97 m |
| Tail | Four lines along its middle, given as z range, radius, bottom and top: −0.95 to −0.60, 0.45, 1.98, 3.20; −1.88 to −1.72, 0.32, 2.59, 3.45; −3.18 to −2.42, 0.22, 3.01, 3.75; −4.17 to −3.47, 0.07, 3.65, 4.00 |
| Poem stone | Lines round the outline to 1.45 m, and a fill line 0.34 m long of 0.36 m radius to 1.27 m |
| Thanks stone | One line 1.15 m long of 0.175 m radius to 0.28 m for the foot, and one 1.10 m long of 0.075 m radius to 1.45 m for the slab |
| Each wreath | One line as long as the wreath is wide, 0.02 m radius, a chosen value, 0.62 m or 0.46 m high |

The player is moved by `player-controller` as a capsule of 0.29 m radius and 1.74 m height, so a line of 0.01 m radius stops the body's centre at 0.30 m. A jump lifts the feet by 0.97 m from standing or walking and by 1.26 m from a run (`liftFor` in `src/things/jump-and-landing/arc.ts`). Both are more than the plinth, so the barrier stands on the edge of the cap itself, where no body fits or hangs. It is there from Milestone 1, before the bronze. The thanks stone's wall is 0.17 m higher than the stone, because the ground beside it is up to 0.04 m higher and a running jump would reach the top.

The physics service treats each line as an upright sheet with a flat top, so without the fills a thrown object would drop into a hollow plinth. The five plinth lines leave no gap wider than 0.20 m. The price of the barrier is that an object flying 0.95 to 1.95 m high bounces up to 0.64 m from the visible rock. One lobbed over it lands on the cap. The tail's lines stop thrown objects and the camera. Outside the plinth they begin at 1.98 m or higher, above the head of a person who walks. Their x follows the bend of the exported model.

Everything is fixed and does not move, bend or break. A walker slides along it, an object bounces, a car stops and takes its own damage. Never set a `placement` key on these walls, because the damage model would then break them. For bronze and granite of this weight that is close to the truth. For the wreaths it is a chosen limit until `breakable-street-props` can own them.

## States and edge cases

- **Outside the walkable map.** The memorial is 1,335 m from the map's centre and the edge there is at 1,300 m. The thanks stone is at 1,319 m and the poem stone at 1,331 m. All three are drawn with their ground page, which exists. Add walls only where `insideWorld` accepts the place, so today there are none. When the edge moves out, they appear without a code change.
- **Page not live.** `load` is `away` and nothing is drawn or kept in memory.
- **Model not built yet.** The milestones deliver the models one after another. Keep a list of the models that ship. A part that is not on it has `load` `not built`, and no file is requested, because a request for a missing file would stop every capture.
- **Model fails to load.** Publish `failed` with the reason, draw nothing and add no wall for that part, and try again once after 30 s, a chosen delay. Each failed attempt gives one `failed` event, so a model that never loads gives two. Use `setTimeout` and clear it when the page goes. The other parts are not affected, with one exception: the bronze is never drawn without its plinth. If the plinth fails, the bronze, the poppies and their walls wait for it. Without the bronze the plinth stands alone with its fill and barrier, and the lines of the rock, front group and tail are left out.
- **Wreath model fails.** The rest of the memorial stays. `november` still follows the date.
- **Error at the start.** An error that leaves `setup` stops the whole game. So `setup` awaits no file. It also catches the error that `register` in the streaming service throws while a page move is pending, and tries again in `update`. An error that leaves `update` makes the host release this item and everything that requires it for the rest of the session, so catch and log errors there too.
- **Error or delay while a page loads.** `stage` returns at once and fails only when its signal is aborted, because a failing or slow provider holds up the whole page move. `publish` does not throw. It starts the model loads, which catch their own errors.
- **Broken placement row.** The placement service checks each 256 m cell as a whole. All three pieces lie in cell 4_-3, so one bad row loses all three. Their `load` is then `failed` and the map still runs.
- **Player stands where a wall arrives.** The walls come later than the ground. In the step that adds them, check the player's position. If the player is inside the outline of the plinth or a stone, first use `ctx.player.teleport` to put them 1.0 m in front of it.
- **Player stands where a wreath arrives.** The camera behind the player normally sees that place, but not when the bronze shortens its arm or the player looks up. So also wait until the player is at least 1.0 m from all three spots.
- **Player stares through 13:00.** The record changes, the picture waits until they look away or leave. The same holds on 1 December.
- **Sleep from 10 to 12 November.** The player wakes elsewhere and finds the wreaths when they come by.
- **Date set by another save.** The clock cannot go back in a running game. Another save loads the page again, and the first picture follows its date.
- **Rain and snow.** `surface-weather-layer` finds each Lambert, Phong or Standard material in the scene and makes it wet or white, so this item adds no weather code. Snow there is a colour without thickness. The cap, laps, shoulders, helmets and wreath tops turn white and upright faces do not. Add the groups to `ctx.scene`, not to the ground, building or street furniture groups.
- **Summer without flowers.** The bed stays bare soil until its owner ships. Do not add stand-in flowers.
- **Bed and paving do not meet exactly.** The map's paved ring has its centre 0.70 m north-north-west of the real one, at (1154.45, −602.95), with a radius of 4.55 m and a width of 2.25 m. The soil covers the ring's inner edge by up to 0.22 m on the south-south-east side and leaves up to 1.18 m of grass on the north-north-west side. Accept this today. The correct ring is centred on (1154.78, −602.33), from 2.95 to 5.45 m. Its owner is `sidewalks`.
- **Marks and stickers.** None at the start. `graffiti-stickers-and-wear` decides whether anybody ever marks a memorial.
- **Saving.** Nothing is saved. The date gives the state. After a reload everything is built again from the rows and the date.

## Interfaces

Put runtime code in `src/things/canadian-veterans-memorial/` (`thing.ts`, `index.ts`), Blender scripts, the placement family and checks in `tools/things/canadian-veterans-memorial/`, and exports in `public/assets/things/canadian-veterans-memorial/`. Follow the [feature module rules](feature-modules.md).

`requires` lists `placement-data`, `street-furniture-survey`, `material-library`, `asset-pipeline`, `world-streaming`, `level-of-detail`, `performance-budget` and `game-clock`. All of them exist today. A missing ID stops the whole game, so never list an item that has not shipped. `asset-pipeline`, `performance-budget` and `capture-harness` publish no service and `ctx.get` throws for them. Import `readAsset`, `loadLevel`, `registerCost`, and `registerCapture` from `capture-harness/thing.ts`.

### Service

`ctx.get('canadian-veterans-memorial')` returns:

- `pieces()`: three frozen records in a fixed order, `memorial`, `poem-stone` and `thanks-stone`.
- `read(id, instant?)`: title, artist, year, material, donor, position, facing, size, sources, evidence label, `load` and, for the memorial, `november`. `november` follows the date only, for now or for the given instant. `load` is `not built`, `away`, `loading`, `ready` or `failed`. The memorial gives one `load` for each of its models, and its own `load` is that of the plinth. Position and evidence are empty until the row has arrived, and the height is empty until the page is live. An unknown ID returns `undefined`.
- `text(id)`: the inscriptions as lines, for a phone, a photograph or a screen reader. The memorial has the oval and the signature.
- `views(id)`: named standing points with a position and a direction: `front`, `east`, `under` and `wide` for the memorial, `read` for each stone. Each says whether `insideWorld` accepts it today.
- `meet()`: two places on the paving 1.2 m in front of the bed and 0.8 m apart, both clear of the wreaths, with the same mark.
- `wreathSlots()`: the three positions, facings and sizes, and whether each wreath is drawn now.
- `hold()`: keeps the three wreaths hidden and returns a function that ends this. It ends by itself at the next midnight. `event-remembrance-day` calls it when its own people carry wreaths here.
- `keepClear()`: a circle of 5.45 m round the bed centre and one of 1.0 m round each stone. Event structures leave them open.
- `bed()`: the centre, the outer radius, the plinth outline and the soil height, for planting.
- `surfaces(id)`: flat faces with centre, normal, width and height: four long sides of the plinth, five faces of the poem stone and two of the thanks stone.
- `observe(fn)`: sends `ready`, `changed`, `released` and `failed` with the piece, the instant and `november`, at the end of this item's next `update`, and returns a function that stops it. A listener that throws is logged and the others still run. Listeners run inside this item's update, so a slow one delays the frame.

`text`, `views` and `surfaces` throw a `RangeError` for an unknown ID. For a known piece whose row has not arrived, `views`, `meet` and `surfaces` return an empty list, and `bed` returns `undefined`.

### Services it uses

- **Placement data and survey.** The survey's published `public-art` layer has no active rows today. The city's row for this work is one of its unresolved candidates. So keep an own family, `pieces`, in `tools/things/canadian-veterans-memorial/placements/`, built with `tools/things/placement-data/cli.mjs`, registered with `register('canadian-veterans-memorial', 'pieces')` and read with `query('canadian-veterans-memorial/pieces', rectangle, signal)`. Give the memorial's row the city observation as an alias, the aerial as `positionSource` and the confidence `interpreted`. If the survey later publishes an accepted row, keep this position and drop only the duplicate.
- **Asset pipeline.** One recipe and one `build.py` per model: `front-group`, `procession`, `plinth`, `soil`, `poem-stone`, `thanks-stone`, `wreath-20`, `wreath-14` and `poppy`. The origin of the first four is the bed centre, so they fit together without offsets in code. Solid parts are anchored `rigid` with a mass of 0. Each call of `loadLevel` decodes its own copy with its own maps, so keep one of each level and `release` them all together with the page. Export L1 and L2 without maps and give their meshes the materials of L0. Otherwise each level adds its own maps to the table below. The loader has no decoder for compressed textures today, which sets the map sizes under Art direction.
- **Material library.** Do not call `bind` on the bronze, wreaths, poppies, soil, etched faces or any mesh with faces in more than one direction. `bind` replaces the roughness and metal values of the mesh's own maps and projects its finish on one plane, taken from the first triangle, so it would erase the three bronze finishes and stretch on every other side. They keep their own maps on a `MeshStandardMaterial`. Use the library only for the flat top of the cap and the plain backs of the stones, if they are separate meshes within the draw budget. For those, register `veterans-polished-granite` with `registerFinish` and the parent `concrete`, because there is no stone family among the ten, and release it in `ctx.onCleanup`, because an ID may be registered only once. `bind` needs the materials from the library's `open()`. Its `ready` also resolves when loading failed, and `bind` throws without `pack`, so check `pack` and keep the mesh's own map when it is missing.
- **World streaming.** Register a provider with the ID `canadian-veterans-memorial` and the layer `detail`. Its `stage` returns `publish`, `rollback`, `dispose` and `snapshot`. Return an empty batch for every page except 4_-3, and for a page with a `namespace`, which belongs to a preview of another area. When the models and the rows have arrived and the page is still live, add the group to `ctx.scene` and copy the walls into the cells of `ctx.physics.outdoor` in one step, as `src/things/world-streaming/rail.ts` does with private `Bounds` and `Grid` objects. In `dispose`, cancel the loads, remove exactly those entries and release the models.
- **Level of detail.** `registerPart` with a `proof` for each lower level. Give `front-group` and `procession` one shared `batch` name and the same bounds, those of the whole bronze. Each part chooses its own level, but parts of one batch that disagree all fall back to L0 in the same frame, so no seam opens between them. Every other model has its own `batch` name.
- **Game clock.** Compare `now().instant` with the two dates in `update` and when a page is published. No timer is needed. `boundary` is in `src/things/game-clock/calendar.ts`.
- **Events calendar.** Do not require it. The start time is a constant, and a Node check compares it with the calendar's Waterloo row. That row says 11:00 to 13:00.
- **Performance budget.** Register one cost with `registerCost('canadian-veterans-memorial', descriptor)`, with the November state as its peak case.

### What stays and what is added

The game has no model of this memorial, and nothing is deleted. Keep the paved ring, the paths, the grass, the two benches at (1155.97, −596.56) and (1159.81, −603.52), the lamp at (1151.71, −594.18), the bus stops and the terraces from `campus.json`. None of them overlaps the plinth or a stone. The path from the street ends 0.25 m east of the poem stone.

For the owner `benches`: in the aerials the two benches stand at about (1156.66, −596.41) and (1161.22, −603.41), 0.7 and 1.4 m farther east than in the map.

### Items that depend on this one

No wishlist item lists this one as a dependency today. These can use it:

- `collect-public-art` reads `pieces`, `read` and `views`. The city's collection has one entry, `memorial`. The two stones do not count as works.
- `photo-subject-recognition` uses `views`, `text` and `november`.
- `event-remembrance-day` uses `wreathSlots`, `meet` and `observe`. If its people lay the wreaths themselves, it calls `hold` before 13:00, and the wreaths appear when it releases them or at midnight, whichever is first. A release in view is allowed, because the person's hands cover the change.
- `annual-flower-beds-and-baskets` plants inside `bed` and keeps 0.05 m from the plinth. This item keeps the soil.
- `heritage-plaques-and-markers` owns the six story panels and their red concrete circle. `pole-banners-and-seasonal-decor` owns the "Veterans' Green" banners and `flagpoles` the flagpole. The words on this memorial and its stones belong here.
- `breakable-street-props` can take over the wreaths. Each has its own part name, `wreath-20` or `wreath-14`, with moss, cloth and wire in separate material slots, and its stand joins the ring at one named socket.

## Coverage

There is one memorial in the game, with one poem stone, one thanks stone, three wreaths and 38 poppies at most. All of it is in Waterloo, in map tile 4_-3. There is none in Kitchener.

Other works by the same sculptor belong to other items: Banana to `uptown-public-art`, and the works in Kitchener to `downtown-kitchener-public-art` and `kitchener-neighbourhood-public-art`. The cenotaphs belong to `waterloo-cenotaph-and-memorials` and `kitchener-cenotaph-and-memorials`.

| Piece | Distance from the map's centre | Edge there | Reachable today |
| --- | ---: | ---: | --- |
| Memorial | 1,335 m | 1,300 m | No |
| Poem stone | 1,331 m | 1,300 m | No |
| Thanks stone | 1,319 m | 1,300 m | No |

## Art direction

Render each new model beside the approved blue-capped hydrant and STOP sign and match their finish. The approved reference list does not exist in the repository yet. Until it does, use the asset tool's `--calibration` review beside the campus bench and mark the review as provisional.

Model everything in Blender from a script and export GLB. Sculpt the figures by script from shared body, coat, hat and tool shapes with a different pose and size for each. Use the photographs to compare. Do not paste them into textures.

**What reads first.** From far away: a dark wedge that thins to a point, higher at the thin end. From the ring: the open hand with the red poppy, then the old face. From the side: the row of heads as one falling and shrinking line.

**Faces.** The three front figures need real faces with sad, quiet expressions, because the player stands 2 m from them. Do not give them the features of a known person.

**Colours.** I judged these by eye from the photographs. They are chosen until a calibrated picture replaces them.

| Part | Colour | Finish |
| --- | --- | --- |
| Bronze, raised parts | brown-grey #5c5149 | roughness 0.45, metal |
| Bronze, hollows | brown-black #2f2a27 | roughness 0.65 |
| Pale runs on the rock and the tail's underside | grey-green #8c8f86, about 10 per cent of the rock | roughness 0.8 |
| Poppy in the hand | red #b3261e with a dark rim | roughness 0.5 |
| Polished granite | black #1c1d20 with grey grains under 3 mm | roughness 0.12 |
| Front panel round the oval | mid grey #6f7072, broken stone face 5 to 15 mm deep | roughness 0.85 |
| Plinth foot and stone feet | light grey #b9bab8, broken stone face | roughness 0.85 |
| Etched pictures and letters | grey-white #d5d7d6 | roughness 0.7 |
| Old lapel poppies | orange #d9632b | cloth, roughness 0.9 |
| Fresh poppies and wreath poppies | red #d1121b, black centre | cloth, roughness 0.85 |
| Wreath moss | green #3f6b2e | roughness 1.0 |
| Bow and ribbon | purple #5b3a8e, gold letters #d8b23a | satin, roughness 0.4 |
| Soil | dark brown #3b2c22 | roughness 1.0 |

Use the bronze of 2018 and 2023, dark and dry, and not the shiny brown one of the first photographs.

**Surface.** The sculptor's tool marks stay visible in the photographs: long scratches in the coats and round ribs like clay in the smoke. Put marks wider than 6 mm in the mesh of the front group and the finer ones in the normal map. The polished cap and the poem stone reflect the sky and the bed through the normal environment light. Do not add a mirror render.

**Wear.** Bright, slightly polished bronze on the poppy hand and the shoe tips, where people touch it. Pale runs below the rock. Lichen specks on the thanks stone's foot. No chip, no missing letter.

**Levels.** The front group and the procession each use the asset pipeline's class for an independently loaded structure bay, because the whole is a fixed structure over 3 m high. The plinth, the soil, the stones and the large wreath are ordinary props. The small wreath and the poppy are under 0.5 m, which `src/things/asset-pipeline/index.ts` accepts only in the class for small objects.

| Model | L0 triangles | L1 | L2 | Draws at L0 | Shipped maps | Map bytes |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| Front group | 32,000 | 8,000 | 2,000 | 2 | three of 1,024 | 16.78 MB |
| Procession | 32,000 | 8,000 | 2,000 | 1 | three of 1,024 | 16.78 MB |
| Plinth | 4,000 | 1,200 | 300 | 3 | three of 512 | 4.19 MB |
| Soil | 1,200 | 400 | 100 | 1 | three of 512 | 4.19 MB |
| Poem stone | 1,200 | 500 | 150 | 2 | one of 1,024, two of 512 | 8.39 MB |
| Thanks stone | 1,000 | 400 | 120 | 2 | one of 1,024, two of 512 | 8.39 MB |
| Large wreath | 5,000 | 1,500 | 350 | 3 | three of 512 | 4.19 MB |
| Two small wreaths, instanced | 4,000 | 1,000 | 200 | 3 | three of 256 | 1.05 MB |
| 38 poppies, instanced with a colour each | 4,560 | 1,520 | 380 | 1 | three of 256 | 1.05 MB |
| All, in November | 84,960 | 22,520 | 5,600 | 18 | | 65.01 MB |

One uncompressed map with its smaller copies takes about 16/3 bytes for each pixel. Three maps of one size therefore take 16 × side × side bytes: 16.78 MB at 1,024, 4.19 MB at 512 and 1.05 MB at 256. A stone takes 5.59 + 2 × 1.40 = 8.39 MB. Keep 2,048 masters for the two bronzes. When the pipeline can load maps with one byte for each pixel, two bronzes at 2,048 take 33.55 MB, the same as now, and the masters replace the shipped maps. The wreaths need three draws each because moss, cloth and wire are separate slots that share one set of maps. The total holds only while L1 and L2 use the maps of L0.

The colour map of the thanks stone gives 1,000 × 800 pixels to the text face, 1.25 mm for each pixel. Its capital letters are about 20 mm high, derived from P1040498, so each is 16 pixels high. The oval's letters are geometry, about 90 mm high and raised by 4 mm, a chosen depth.

A lower level is used only when its picture matches L0 within 1 of 255 in every colour channel and covers the same pixels. If a level never passes, L0 stays, and the budget above already allows for that. Never remove a row of heads from a lower level. Move them into the silhouette of the row in front.

**Cost limits.** At most 84,960 triangles and 18 draws in the main view, and the same again for each shadow pass that sees them. Updates take at most 0.05 ms at the 95th percentile on the build Mac, a chosen limit, because the only regular work is comparing two dates and one visibility test. The loader's own time is not part of it. None of this has been measured.

## Milestones

```json
[
  {
    "title": "Plinth, soil and the two stones with all their words",
    "goal": "Publish the three dated placement rows and the service, and build the granite plinth, the round bed and both inscribed stones on Veterans' Green so that every line can be read."
  },
  {
    "title": "The veteran, the wheelchair and the two soldiers",
    "goal": "Build the front group in bronze on its rock, with real faces, open spoked wheels and the red poppy held out toward the player."
  },
  {
    "title": "The procession that shrinks into the sky",
    "goal": "Build the rows of smaller figures and the smoke-like underside that rise from the front group to a point above the grass, joined to it without a seam."
  },
  {
    "title": "Poppies on the ledge and the November wreaths",
    "goal": "Place the faded poppies all year and let the date bring three wreaths and fresh poppies from Remembrance Day to the end of the month, changing only while nobody is looking."
  },
  {
    "title": "Lower detail, loading and cost of the whole place",
    "goal": "Prove that lower detail matches full detail for the bronze, stones and wreaths, and prove loading, release and cost with everything present in November."
  }
]
```

## Acceptance checks

### Setup for every check

No check has been run in the game, because nothing here is built. Positions, ground heights, distances, camera directions and expected pixel sizes were computed with Node and Python from the project's data.

Milestone 1 delivers `node tools/things/canadian-veterans-memorial/check.mjs --through N --out DIR` and calls `registerCapture('canadian-veterans-memorial', adapter)`. Neither exists yet. The harness exists: `node tools/things/capture-harness/run.mjs record SPEC --case ID --out DIR`. SPEC is a JSON case or this file with a `capture` block, and DIR must be a new folder outside the source. Use it at 1280 × 720. `wait` always lists `game`, `fonts`, `terrain` and `pose`, `ticks` is even, and a case holds at most eight cameras. The case fields are `seed` 17, `sky` Clear and `when` `2026-10-06T15:00:00-04:00` unless a check says otherwise. Never read the computer's clock.

The harness replaces the clock and the timers of the page. Each tick is 1/60 s, so 30 s are 1,800 ticks. The game clock stays at `when` until something skips it, and runs on in real time after that. The harness stops a take at any page error or missing file. The adapter's `observe` lists the events, each `load`, the drawn wreaths and poppies and the number of walls for every tick. It takes these `fixtures` values and undoes all of them in `dispose`:

- `copy`, a piece's ID, for the lawn below. `copyAt` delays the copy to a tick. The copy of `memorial` includes soil, plinth, bronze, poppies and wreaths. Tile 4_-3 is not among the live pages there, so the real piece is `away` and has nothing to share. The fixture makes its own placement query and loads its own models with the same code as a page, and releases them in `dispose`.
- `quiet`: hide `ctx.people.group` and, through the page's test object, `walk.motors.group` and `walk.transit.group`, again on every tick.
- `only`: hide everything in the scene except this item and the lights. `without`: hide this item alone.
- `full`: set `full` on the `level-of-detail` service, which forces L0.
- `dolly`: a start point. The adapter's `target('dolly')` moves from it by 0.5 m/s, for a `follow` camera.
- `fail`, a model's name: release that model and load it again with a loader that always rejects, without a network request.
- `skipAt`, a tick and minutes: call the game clock's `skip` with an owner, a new ID, a reason and `durationMs`, and require a receipt with the status `complete`. The clock's own `game-clock` fixture does not serve here, because it moves the shown time but not `now()`.
- `ball`, a start point and a velocity: put a sphere of 0.11 m radius and 0.4 kg into `ctx.physics.bodies` with `registerBody`.

Every capture uses `quiet`. Before a capture, wait for the four gates above, `level-of-detail/settled` and `canadian-veterans-memorial/ready`. The last one is true when nothing is `loading`. While the harness settles, it runs no feature update, so loading must not depend on `update`.

Yaw 0 looks north and positive yaw turns west. In the harness, positive pitch looks down. Fixed cameras have a 56° vertical view, so an object of size s at distance d is 677.1 × s / d pixels. The player's own lens is 55° and stands about 4.85 m behind the player, so measure only with fixed cameras.

The harness refuses a player position outside the world edge. So there are three kinds of view:

- **Real place, player.** **E** is the player at (1112.76, −576.90) on the west sidewalk of Hazel Street, ground 1.56 m, yaw −1.027, pitch 0.02. It is 13.6 m inside the edge, 49 m from the memorial and at least 10 m from the nearest house. The page of tile 4_-3 must be loaded there.
- **Real place, fixed camera.** The player waits at E and a fixed camera stands at the site, from the table below.
- **Lawn, player.** The fixture `copy` places a copy at (600, 200) on Soccer Field 3 in Waterloo Park, facing south, with its walls and its dated state. The ground there is −2.57 m, falls to −2.65 m at the player's place and rises to −2.52 m under the tail. The nearest goal is 22 m away. **L** is the player at (600, 206), yaw 0, pitch 0. **Wide L** is a fixed camera at (607, −0.3, 212), yaw 0.528, pitch 0.05.

| Site camera | Position | Yaw | Pitch |
| --- | --- | ---: | ---: |
| Front | (1154.30, 1.90, −592.80) | −0.054 | −0.032 |
| East | (1163.00, 1.71, −597.40) | 0.933 | −0.059 |
| Under | (1159.50, 1.60, −611.50) | 2.591 | −0.113 |
| Wide | (1149.50, 2.61, −584.00) | −0.281 | 0.037 |
| Poem | (1150.70, 1.94, −594.90) | −0.399 | 0.336 |
| Thanks | (1141.80, 2.46, −590.60) | −2.652 | 0.285 |

### Plinth, bed and stones

1. Milestone 1 captures L with each of the three pieces, Wide L with the memorial, and the site cameras Front, Wide, Poem and Thanks. In L the oval reads "Canadian Veterans' Memorial". In Wide the plinth stands inside the paved ring in front of the white terraces, with the poem stone to its left. No foot shows a gap to the ground.
2. Milestone 1 measures the plinth on the lawn. From a fixed camera at (600.04, −2.10, 209.90), yaw 0, pitch 0, the cap is widest behind its cut corners, 8.38 m away. There it is 677.1 × 2.15 / 8.38 = 174 ± 3 pixels wide, in a picture taken with `only`. In the exported model it is 2.15 × 3.29 × 0.95 m within 0.01 m, and all four corners are cut.
3. Milestone 1 checks the words on the lawn, from 1.2 m in front of each text: for the thanks stone a fixed camera at (600, −1.79, 201.28), for the poem stone one at (600, −1.82, 201.58), both with yaw 0 and pitch 0. The picture is 1.28 m high there, so each whole text fits. A 20 mm capital is 677.1 × 0.020 / 1.2 = 11 pixels high. A reviewer reads every line without zoom. Then compare `text(id)` with the photograph line by line and with the Veterans Affairs page: no letter, comma or line break differs.
4. Milestone 1, edge case: at E use the fixture `fail` for `plinth` and record 1,900 ticks. The game runs on, `pieces()` still has three rows, and there are exactly two `failed` events: one in the first update and one 1,800 ± 60 ticks later, after the only new attempt. The two stones stay. E never has walls, so repeat it at L with `copy` of `memorial`: no wall of the copy is in `ctx.physics.outdoor`, neither plinth nor bronze is drawn, and the player walks through the place. In Node, change one row of a copy of the family without its digest: the query for the tile rejects with an error that names the layer and the file, and all three pieces are `failed`.
5. Milestone 1, edge case: on the lawn with `memorial`, start at L and hold W with a run for 5 s, then repeat with a running jump just before the plinth, five times from different sides and corners. The player never stands on the cap, never hangs at its edge and never gets inside the plinth. A running jump at the thanks stone does not end on top of it. Launch a test ball at each side: it bounces back each time. Drop one on the cap from 2.5 m: it comes to rest on the cap and not inside.
6. Milestone 1 reads the service at E. There are three pieces, all outside `insideWorld`, and no wall of this item is in `ctx.physics.outdoor`. The `load` of the two stones is `ready`. The memorial's `load` is `ready` for its plinth and lists `front-group` and `procession` as `not built`. `read('x')` gives `undefined` and `views('x')` throws.

### Front group

7. Milestone 2 captures L, Wide L, and the site cameras Front, East and Wide. A person who has not read this spec can name the wheelchair, the poppy, the beret and the steel helmet from L, and says that one figure holds the other's hand. Daylight shows between the veteran's arm and the soldier's legs from East.
8. Milestone 2 measures the group on the lawn. From a fixed camera at (610, −1.0, 200), yaw 1.571, pitch 0, the top of the steel helmet is 677.1 × 2.97 / 9.69 = 208 ± 7 pixels above the base height. The bounds of the exported model put the poppy, the beret, the helmet and the wheel hub within 0.05 m of the table.
9. Milestone 2, edge case: at L use `sky` Snow and the fixture `environment-state` with `{"global": {"snowDepthM": 0.1}}`, which exists today. The laps, shoulders, helmet and cap are white, the faces and the plinth's sides are not, and the poppy stays red on its lower side. Then walk round the group with the player at 2 m: the camera never ends inside the bronze and no limb is open or floating.

### Procession

10. Milestone 3 captures L, Wide L, and the site cameras East, Under and Wide, and the player's view at E. In E the memorial is a dark wedge about 677.1 × 4.09 / 49 = 57 pixels high in a fixed camera at the same place, with its thin end up and to the left. Nothing in today's map hides it.
11. Milestone 3 measures the tail. From the fixed camera of check 8 the end is 677.1 × 4.09 / 9.41 = 294 ± 14 pixels above the base height. At seven places the heads and the lower edge match the table within 0.05 m in the model. Counting in the recipe finds at least 60 whole figures, 20 types of dress and 200 heads.
12. Milestone 3, edge case: on the lawn the player starts at (600.6, 193.5), facing south with yaw π, and walks under the tail to the plinth. The end is above them, they are never stopped before the plinth, and they stop with the body's centre 0.30 ± 0.05 m from it. The player's own view cannot look up further than pitch −0.38, so use a fixed camera at (600.30, −1.33, 196.40), yaw π, pitch −0.6: the underside is closed and sculpted. A fixed camera cannot travel, so place eight of them, one every 45° on a circle of 4 m round (600.20, 199.00) at height −0.60, all aimed at its centre: there is no line, step or colour change where the two bronze models meet. A test ball thrown at the tail from the side bounces off.

### Poppies and wreaths

13. Milestone 4 captures L, Wide L and the site cameras Front and Wide with `when` `2026-11-11T12:59:00-05:00` and with `2026-11-11T13:00:00-05:00`. The first set shows 14 faded poppies and no wreath. The second shows three wreaths, 24 fresh poppies and the 14 old ones. From L every letter of the oval is free. From a fixed camera 1.5 m from the large wreath both lines of the ribbon can be read.
14. Milestone 4 tests `november` in Node for the years 2026 to 2030. It is `false` one millisecond before 13:00 on 11 November, `true` at 13:00, `true` one millisecond before 09:00 on 1 December and `false` at 09:00. For 2026 the first instant is 1794420000000. In the same test the calendar's Waterloo row for `event-remembrance-day` closes at that instant. If a later calendar closes at another time, this test fails and names both times.
15. Milestone 4, edge case: on the lawn the player starts at (600, 214), yaw 0, pitch 0, with `when` `2026-11-11T12:50:00-05:00`, the copy in view and `skipAt` with 20 minutes at tick 60. `november` is `true` in the first update after the skip, and the wreaths are still absent 60 ticks later. Turn the camera by 180° with a `look` input of 785.4 units, at 0.004 radians each, wait 10 ticks and turn back: all three wreaths and the fresh poppies are there, and one `changed` event was sent. From L the camera, 4.85 m behind the player, would still see the wreaths after the turn. Then start at (599.05, 203.60), 0.5 m from the large wreath's place, with yaw π, make the same skip and hold W from tick 120. The camera looks over the place, so nothing appears at first. All wreaths appear in one update, after the player has passed about z 208.5 and the place is out of view, and never while the player is within 1.0 m of one. In Node, `mayChange` is `false` with the place in view, `false` with it out of view and the player 0.9 m from any of the three spots, and `true` with it out of view and the player 1.1 m from all of them.
16. Milestone 4, edge case: use `fail` for `wreath-20` on 15 November. Plinth, bronze, small wreaths and poppies stay, `november` stays `true` and the game runs on. Snow, as in check 9, whitens the top of each wreath and leaves the ribbon readable.

### Whole place

17. Milestone 5 compares forced L0 (the fixture `full`) with automatic detail for each of the three pieces on the lawn, with the fixture `only` and `when` 15 November at 15:00, from fixed cameras 3, 10, 25, 60 and 150 m to the south and to the east, in two cases of five cameras, by day, at 21:00 and in rain. No colour channel differs by more than 1 of 255 and the covered pixels are the same. With a `follow` camera on `canadian-veterans-memorial/dolly` for 120 ticks no head appears or disappears.
18. Milestone 5 measures cost on 15 November from the site cameras Wide and Front and from the player's view at E. With `full`, this item draws at most 84,960 triangles in 18 draws in the main view and holds 65.01 MB of maps, all levels included. The harness's `calls` and `triangles` count every pass of a frame, shadows too. So compare the same case with and without the fixture `without`, and divide the difference over the passes that draw the item. The harness replaces `performance.now`, so take times in `check.mjs`'s own browser. Time 120 updates in each of three runs, take the 95th percentile of each and then the median: at most 0.05 ms.
19. Milestone 5, edge case: in `check.mjs`'s own browser go from E to (0, 30) and back 20 times with the page's `walk.go(x, z, yaw)`. The numbers of groups, walls, listeners and map bytes return to the same values each time, and all pieces are `away` at (0, 30). Start the game once more with the files of this item blocked, and expect the map to open.
20. Milestone 5 captures the normal view L and the wide site camera at 15:00, at 21:00 and in rain, and renders each model beside the reference assets named under Art direction. A reviewer finds none that looks flatter, blurrier or more plastic than the references, and compares the front, the east side, the west side and the underside with P1040497, P1040503, P1040494 and P1040502.

## Out of scope

- The flowers in the bed, the shrubs and mulch round the plaza, the benches, stone seats, lamps, banners, bins and bus stops.
- The red concrete circle north-west of the memorial with its six story panels and the flagpole.
- The paved ring and paths. This item only reports their correct position.
- The homes of the veterans' neighbourhood, which belong to `house-victory-wartime`.
- Ceremonies, people who lay wreaths, poppies on coats, the moment of silence and any sound. `event-remembrance-day` owns them.
- Taking, moving or stealing a poppy or a wreath, and breaking, painting or stealing the memorial.
- Photographing and collecting, which belong to `phone-camera-photos` and `collect-public-art`.
- Making the map larger. `world-streaming` and `city-map-data` do that.
