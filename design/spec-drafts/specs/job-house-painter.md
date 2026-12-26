# House painter

## Summary

The player works weekdays on a summer painting crew, from 07:00 to 15:00, May to August. They scrape, fill, tape and cover, then hold left click to roll and brush wet paint onto a wall. The film thins as the roller runs dry, runs when it is too thick and shows the old colour where it was missed. The work is in rooms, and on wooden siding from a ladder. The crew lead looks at the finished wall from one metre and marks what is wrong. Whatever is left wrong stays on that house, can be seen from the street, and gets worse if the prep was skipped.

## References

### What I could and could not check

This was written on a computer that cannot run the game or play video. No check has been run, no place seen and no footage timed. Frame counts come from the accepted [work-task-kit](work-task-kit.md) spec. On 24 December 2026 I traced the code, ran the house layout and collision modules in Node, and ran the paint rules below in a small script on 5 mm cells. No frame time, memory, save time or draw count was measured.

### The trade

All pages were read on 24 December 2026, except where a line says search summary only.

* [PCA Industry Standard P1, PDF of 18 September 2023](https://www.pcapainted.org/wp-content/uploads/2023/10/PCA-Industry-Standards_20230918-P1.pdf): a properly painted surface is uniform in appearance, colour, texture, hiding and sheen. It is free of runs, sags, misses, drips and spatter when seen from one metre or more in finished lighting. Take the faults and the inspection from here.
* [Benjamin Moore Regal Select Exterior High Build data sheet, Canada, 3 November 2020](https://media.benjaminmoore.com/WebServices/prod/assets/production/datasheets/TDS_0403/20201103%20F403%20TDS%20CE%20OKF.pdf): 25.5 to 34.8 m² per 3.79 L, a wet film of 127 µm, touch dry in 1 hour and recoat in 4 hours at 25 °C and 50 percent humidity. The surface must be between 1.6 and 37.7 °C, clean, dry and free of loose paint. Never paint vinyl siding darker.
* Regal Select Interior flat, data sheet of 2020, search summary only: 37 to 42 m² per 3.79 L, touch dry in 1 hour, recoat in 1 to 2 hours. Another gives a wet film of about 97 µm.
* [Benjamin Moore, painting walls](https://www.benjaminmoore.com/en-us/interior-exterior-paints-stains/how-to-advice/interiors/painting-walls), page dated 2026: cut in with a 64 mm angled brush, overlap roller strips by 75 to 125 mm, keep a wet edge and apply at least two coats.
* [FrogTape, applying and removing tape](https://www.frogtape.com/resources/how-to-apply-and-remove-frogtape), page dated 2026: press the edge down, remove while the paint is wet, slowly and at 45 degrees. A ripping sound means too fast.
* [IHSA, setting up ladders](https://ohsguide.ihsa.ca/en/topic/ladders_setup), page dated 2024: the base stands out between one quarter and one third of the ladder length. Keep three points of contact and stay between the rails. Ontario's [working at heights rules](https://www.ontario.ca/page/training-working-heights), search summary only, apply to falls of more than 3 m.
* [Health Canada, lead-based paint](https://www.canada.ca/en/health-canada/services/home-safety/lead-based-paint.html), 2 October 2026: homes built before 1960 probably contain lead paint. Do not use sanders, heat guns or blowlamps on it. Work damp.
* [A posting for a summer painting internship in Waterloo](https://careers.hireology.com/careers/2650578/application), undated: 18 to 30 dollars an hour, interior and exterior, “surface prep, masking, sanding, patching, and cleanup”, no experience required. It supports the wage. Do not use the company's name.

### Games

* [House Flipper perks](https://www.gamepressure.com/house-flipper/abilities/zeae5c), 18 May 2018: upgrades paint two to four stripes at once. Reject whole stripes, which can never be sloppy.
* PowerWash Simulator, footage of 28 May 2026 at 60 frames per second, counted in [work-task-kit](work-task-kit.md): the jet is on at frame 755 and the clean strip has grown at 785 and 815. Take continuous change with no forced recovery.
* Supermarket Simulator, 19 June 2025, counted there too: a pickup takes 18 + 3 frames, the kit's 0.300 s reach.

### Still needed from footage

Before the feel values are accepted, a person who can play video must time press, first mark, release and last mark for a roller load and stroke in House Flipper 2, a tape strip laid and pulled in any painting game, and the release of the jet in PowerWash Simulator.

## Player experience

It is 07:00 on a Monday in July. The lead reads the sheet: the left part of the upper wall is mine, the other painter has the middle. The siding is cream. It is going slate blue.

I climb with the scraper. Loose flakes lift ahead of the blade with a dry scratch. I prime the bare wood. I run tape along the white corner board and press it down.

I load the roller until it sounds wet and heavy. It hisses on the wall, and blue follows it at once. After a few strokes the sound becomes a dry crackle and cream shows through. I load again. Rolling upward fills the shadow line under each board. I go back over the whole section once without loading, and the pale stripes even out.

If I work one spot with a full roller, the paint sags and a drop creeps down. I can still roll it out, or it dries there.

After the second coat I pull the tape slowly and the corner board is perfectly white. The lead stands a metre back and looks. Small tabs of green tape go up beside each fault. I fix them, or I say that it will do.

A bad job has a pale stripe that I can see from the sidewalk a week later. If I painted over loose flakes, they come off after rain. The owner tells me.

A bad build would fill the wall by percentage, snap to stripes or lock the player in place.

## Behaviour and numbers

Values without a source are chosen, with the reason after each.

### Sections, sites and coordinates

A *site* is one house on the crew's sheet. A *section* is the part of a wall that the player paints, at most 4.0 m wide and 2.6 m tall. It is one graded assignment. The crew paints the rest of the wall. The limit is chosen because one coat then takes about three minutes.

Game time runs at the speed of real time. Section coordinates are u, metres to the right of the wall's middle as the player faces it, and h, metres above the floor inside or above the building's base outside.

The paint surface is a grid of 5 mm cells on the section's own geometry. Each cell stores wet film and dry film in micrometres, the instant it was wetted, and flags for loose, bare, primed, damp and filled. The grid also covers a strip 0.30 m wide of each neighbouring part: trim, ceiling, glass, floor and wall.

### Hands, tools and reach

E takes a tool from the caddy or puts it back. Left click uses it. The caddy sits on the floor, or hangs from a ladder rung.

|Tool|Contact on the wall|Holds|Reach beyond the hand|
|---|---|---|---|
|Roller|240 × 40 mm|84 mL|0.35 m|
|Roller on pole|240 × 40 mm|84 mL|1.20 m|
|Angled brush|64 × 20 mm|15 mL|0.20 m|
|Tape|36 mm wide|50 m roll|0|
|Scraper|64 mm blade|–|0.20 m|
|Sanding sponge|100 × 70 mm|–|0.05 m|
|Filler knife|50 mm blade|40 g|0.15 m|
|Damp cloth|100 × 100 mm|–|0|

The 84 mL load is chosen so that one load covers 84 ÷ 100 = 0.84 m², about the 0.91 m square of trade guides.

The arm is 0.586 m from shoulder to wrist and the shoulder is 1.464 m up, read from the source. The body may bend and lower the shoulder to 0.70 m. Today `fitContact` in character-animation bends only the arm, so milestone 1 adds the bend, lean and step as a body layer. Standing on the floor, the roller reaches 1.464 + 0.586 + 0.35 = 2.40 m, and on the pole 3.25 m. The 0.45 m step raises both by 0.45 m. Reach is measured along the wall from the shoulder. The lean and one forward foot let the player stand up to 1.0 m from the wall. A target out of reach is refused: the hand does not move and the crosshair dims. A step, a pole and a ladder are always on site.

### One stroke

All tools share this timeline.

|Moment|Time|What happens|
|---|---|---|
|Press|0|The point under the crosshair is captured if it is in reach|
|Reach|0 to 0.300 s|The hand moves, from the kit's accepted reach|
|Contact|0.300 s|First mark in that same step|
|Hold|from 0.300 s|The tool follows the crosshair along the surface, at most 1.5 m/s|
|Release|any time|No more marks from the next step|
|Return|0.100 s after release|The hand is free|

A press during the return is ignored. A press after it starts a new stroke. If that begins within 0.10 m of the last contact, its reach is 0.100 s, chosen for short strokes.

The tool follows a faster crosshair along the same path at 1.5 m/s and never jumps across cells. If the crosshair crosses a window or doorway opening, the tool lifts and lands again on the far side with no paint in the gap.

### The view

Taking a tool moves the camera over the right shoulder: 1.62 m up, 0.55 m behind and 0.45 m to the right of the player, with a 60 degree lens. The blend takes 0.200 s. The crosshair stays in the centre. Look up and down is limited to 1.10 rad each way in this view, because the normal view stops 0.38 rad up. These are chosen.

The normal look rate is 0.004 rad per pixel sideways and 0.0036 up and down, read from the source. While the tool touches the wall both are multiplied by 0.35. At 1.45 m from the wall, one pixel then moves the roller 1.45 × 0.0014 = 0.002 m.

The player can walk with W, A, S and D while rolling, at 0.8 m/s, through `Walker.pace`. A set pace also blocks jumping, and the walker turns the body toward its motion. So face the body to the wall during a stroke, and restore the pace when it ends. Shift, Space, putting the tool away or being hit ends the stroke and returns the normal camera in 0.200 s. The next Space jumps.

### Loading

Hold left click over the tray or pot. The roller fills at 70 mL/s, so a dry one takes 84 ÷ 70 = 1.2 s. The brush fills at 30 mL/s and takes 0.5 s. A load stops at the full mark. The tray holds 2.0 L and shows its level. Refill it from the 3.79 L can with E, which takes 2.0 s.

### How paint goes on

Let C be the target film for one coat: 100 µm inside and 127 µm outside. They come from the two sheets, the first rounded. Let f be the paint left in the tool divided by its capacity.

The film that a tool tries to leave is

`E = C × (1.1 + 1.7 × f) × min(1, f ÷ 0.12)`

So E is 2.8 C when full, 1.95 C at half, 1.304 C at f = 0.12, and 0 when empty. For each 10 mm of travel, every cell under the tool moves toward E by the fraction a = 1 − 0.5^(10 mm ÷ contact length). A whole pass therefore closes half of the gap.

* If the cell's wet film is below E, it gains and the tool loses the same volume.
* If the cell's wet film is above E, the tool lifts paint at half that fraction and gains the same volume, up to its capacity.
* Dry film is never lifted.

The numbers in E are chosen so that good habits work. I ran them in the paint script on the left panel of the test bay, 2.140 × 2.154 m. The brush is reloaded every 0.5 m around the edge. Then 11 strips, 182.0 mm apart and starting 40 mm in from each side, each get one pass up and one down. The final pass goes along each strip once.

|Way of working, per coat|Loads|Mean film|After two coats, cells under 90 µm|
|---|---|---|---|
|Load every 3 passes, then go over all strips once without loading|8|148 µm|none|
|Load every 4 passes, then the same|6|116 µm|none, but 17 thin squares|
|Load every 4 passes, no final pass|6|113 µm|5 patches, 125 mm wide and about 0.82 m tall|
|Load every 6 passes, then the final pass|4|86 µm|3 stripes, 0.30 m wide and 2.03 m tall|

The first way travels 67.1 m, or 112 s at 0.6 m/s.

**What the player sees.** The new colour covers the old by 1 − exp(−(wet + dry film) ÷ 0.62 C), mixed in linear light. That gives 0.77 at 0.9 C, 0.90 at 1.4 C and 0.97 at 2.25 C. The constant 0.62 is chosen so that one coat always shows some of the old colour and two good coats do not. Each 100 mm of roller travel also leaves a fine stipple 0.15 mm deep, and a ridge 0.3 mm deep at each end of the sleeve that one more pass removes.

Wet paint has roughness 0.18 and shines. It rises evenly to the coat's own 0.55 from [facade-material-palettes](facade-material-palettes.md) when touch dry.

### Faults

|Fault|When it happens|Visible to the lead when|Fix|
|---|---|---|---|
|Miss|Too little film|Joined cells under 0.9 C in total cover 4 cm² or more|Paint it|
|Thin area|One coat, or stretched paint|A 100 mm square averages under 1.4 C|Another coat|
|Run|Wet film over 2.2 C for 20 s|Longer than 30 mm|Roll it while wet, or sand when dry and touch up|
|Drag mark|Rolling over tacky paint|Longer than 100 mm|Sand when dry and touch up|
|Spatter|Rolling faster than 1.0 m/s|3 or more dots on a protected part|Wipe while wet, or scrape when dry|
|Slip or bleed|Paint past an edge|More than 2 mm deep for 20 mm|Wipe while wet, or paint the trim back|
|Chipped edge|Tape pulled too late or too fast|More than 2 mm for 20 mm|Touch up|
|Filler bump or open hole|Filler not sanded, or hole not filled|Always|Fill, sand and touch up|
|Tape or sheet left|Not removed|Always|Remove it|
|Painted over flakes|Loose paint not scraped|Not marked. It fails later|Scrape, prime, paint|
|Painted damp|The wall is damp, see Drying|Not marked. It fails later|Scrape, prime, paint|

The sizes are chosen as the smallest that show plainly from one metre.

**Runs.** A run starts at the lowest thick cell and creeps down at 8 mm/s with a bead 6 mm wide, for at most 120 mm. The limit is 220 µm indoors and 279 µm outside. In the paint script, going twice up and down the same 0.40 m with a full roller reaches 225 µm, a run. Once reaches 191 µm, which is safe. Outside, twice reaches 275 µm, just under the limit. A nearly empty roller brings a thick patch down again.

**Spatter.** Above 1.0 m/s with more than 10 mL in the roller, one dot of 2 to 5 mm lands per 0.10 m of travel. Dots fall within 0.60 m of the wall, on the floor, sheet or trim. At 1.0 m/s there are none.

**Drag.** Paint is tacky from 10 minutes after it was wetted until it is touch dry. Rolling over tacky film tears it into a rough patch. A new strip beside one less than 10 minutes old always blends.

### Drying

|State|Inside|Outside at 25 °C, 50 percent humidity|
|---|---|---|
|Tacky|10 min|10 min|
|Touch dry|60 min|60 min|
|Ready for another coat|120 min|240 min|

Outside, multiply each time by F = clamp(1 + (25 − T) ÷ 15, 0.7, 4), and then by 1.5 when humidity is above 70 percent, with the product limited to 4. T is the air temperature in Celsius. F is 1.0 at 25 °C, 0.7 at 37.7 °C, 1.47 at 18 °C and 2.56 at 1.6 °C, or 3.84 there when humid. The formula is chosen from the maker's note that cool or humid air takes longer. Inside, F is 1. F is fixed when the coat ends, and the sheet then shows the clock time for the next coat.

A second coat over paint that is touch dry but not ready lifts it: 20 percent of the cells under the tool turn into drag marks.

An outside wall is damp while it rains and for 120 minutes × F after, chosen. Do not read this from surface-weather-layer. Its `sample` gives 0 under an eave and at most a quarter of the ground's film on other walls, dry again within 150 s.

The lead refuses to start outdoor paint when the air is under 1.6 °C or over 37.7 °C, or when the wall is damp. The player can ignore this, and the paint fails later. Rain on paint that is not touch dry washes it: each cell loses 50 percent of its wet film in streaks 10 to 40 mm wide, and the paint runs onto the wall below as a slip.

### Prep inside

* **Move and cover.** Furniture within 1.2 m of the wall is moved through the furnishing owner's records, or covered with a sheet. E unfolds a 3.6 × 1.5 m drop sheet against the wall in 1.2 s.
* **Holes.** A lived-in wall has one nail hole of 4 mm per 1.5 m², chosen, at seeded points between 1.2 and 1.8 m up. The left panel is 4.61 m², so it has 3. A click with the filler knife fills one in 0.5 s and leaves a bump of 1 mm. Filler dries in 30 minutes. Four strokes of the sponge make it flat.

### Prep outside

Worn painted siding exposes 9 percent of its area, from facade-material-palettes. Give the section that area of loose paint in patches of 60 to 220 mm, seeded, two thirds of them along the lower edge of a board.

* **Scrape.** A blade moving at up to 0.8 m/s removes loose cells it touches and leaves bare wood. Faster, it skips half of them. Flakes 5 to 25 mm wide fall to the sheet.
* **Prime.** Bare wood needs one brushed coat of primer, any film over 40 µm. It is ready in 30 minutes × F. Paint on unprimed wood soaks in and counts for 75 percent of its film.
* **Old houses.** For a building dated before 1960, or undated in a pre-war style, the scraper and sponge are used wet and make no dust.

### Taping, cutting in and pulling

Hold left click with the tape roll and drag along an edge. Tape is laid straight between the press and the crosshair, and it lies on the edge exactly when the drag stays within 10 mm of it. It goes down at up to 1.0 m/s. A second drag with a finger, with no tool change, presses it: the edge turns from pale to full green.

Unpressed tape bleeds: where wet film over 0.6 C crosses it, paint creeps 6 mm under. Pressed tape does not.

To pull, hold left click on an end and draw away. It comes off cleanly at up to 0.50 m/s while the paint is wet or tacky. Faster, it rips loudly and stops, and the player takes the new end. Ripping wet paint does no harm to the wall. After the paint is touch dry, every pull chips 4 mm of film along half of the edge, unless the player first scores it with the scraper.

A player may cut in by hand without tape. The edge of the brush rests against a trim line while the crosshair is within 10 mm of it. Beyond 10 mm it crosses.

### Lapped siding

Boards have 140 mm exposed and a 12 mm lip, from facade-material-palettes. A roller moving up paints the underside of the lip. A roller moving down leaves it bare, and the old colour stays as a thin line. A brush covers it in either direction.

### Ladder

[ladder-climbing](../wishlist/player-mechanics.json) will own climbing. Until then this job supplies a small version. player-controller puts the walker back on a floor at every step and has no climbing state, so milestone 2 must add one there. The ladder owns the body's height until the player steps off.

* The ladder is 4.9 m long at full length, with rungs 0.305 m apart. E lifts it from the van or wall in 0.300 s. It takes both hands, at a walk of 1.0 m/s.
* E at the wall sets it: the foot stands out one quarter of the height it leans to. If the ground there is blocked, use one third. If that is blocked too, if the rails would cross a canopy, sill or wire, or if the ground is more than 0.10 m out of level between the feet, it is refused.
* E at the foot mounts. W and S climb at 0.5 m/s, the rate in the wishlist. E or S at the bottom steps off.
* The feet stop at 3.0 m above the ground, from the Ontario threshold. The crew paints anything higher.
* One hand stays on the rail. The other reaches 0.60 m to each side of the middle and 2.10 m above the feet with a brush, or 2.25 m with a roller. A point farther to the side is refused.
* The bucket hangs from the rung at waist height.

The player never falls by reaching. If anything hits the ladder hard enough to move its foot 0.10 m, the ladder falls and lets go of the player. Their walker drops, and its `hardLanding` then hurts and floors them as after any drop of about 1.55 m or more. A person walking into it is stopped, and it does not move.

### Finishing, inspection and grade

The player tells the lead that the section is ready, with E. The lead walks to a point 1.0 m from the wall, looks along the section at 0.25 m/s and puts a 40 mm tab of green tape beside each visible fault, at most 12 a look and the rest at the next. The tabs are the only score the player sees. After that, E on the lead gives two choices: “Look again” and “It'll do”.

* No visible fault at the first look: 100.
* Every mark repaired and accepted at a later look: 50. Looks are unlimited.
* The player answers “It'll do” with marks left, or walks off the job: 0. The lead takes the tabs down and the faults stay.
* Rain, a closed site, a missing part or an ended shift: no grade. The section is kept for the next working day.

These are the work kit's three grades. Speed is never graded. A fault mended before the look costs nothing.

### Faults that come later

* **Painted over flakes.** Each patch gets a seeded day from 14 to 42 after the last coat. It falls on that day, or as soon as 10 mm of rain has fallen on the house since then, whichever is first. It leaves bare wood with a curled edge.
* **Painted damp.** 72 hours after the coat, 60 percent of the damp cells rise in blisters of 8 to 30 mm. They fall 14 days after that.

These times are chosen to fall inside the same summer. When `property-condition-and-wear` exists it owns all ageing after 42 days, and receives the cell flags.

### What people do about it

Only 1 of the 1,602 homes has a household in `population.json` today. So the site script gives every job house one owner, added with resident-model `register(source, revision, batch)`, and this item makes the body.

The owner notices visible faults that total 0.05 m² or more when `probe` in perception returns them as an appearance. That needs daylight, a clear view and a fault within 55 degrees to either side. It reaches 20 m in sun and 10 m in shade. Give the owner a `track` reader, and test a point 0.15 m in front of the wall, because a wall hides its own face. If the player is within 5 m the owner says so, once a day at most. The owner's memory keeps one observation and one fact with the building and the kind of fault. A perfect section gets one kind remark in the same way. Gossip stays silent: [reputation-and-gossip](reputation-and-gossip.md) accepts a fixed list of acts, and poor work is not one.

Two working days after the first complaint, the crew's sheet lists a callback at that house. It is a paid section with its own grade and holds only the faulty parts. If the player does not take it within 10 working days, it leaves the sheet and the wall stays as it is. A sloppy job must be able to last.

### Shifts, pay and the wait

Shifts run Monday to Friday from 07:00 to 15:00, from 1 May to 31 August, with an unpaid half hour at 11:00, from [job-catalogue](job-catalogue.md). The season is chosen. The wage is the regional median for painters, occupation 73112, at 2,650 cents an hour. A full day pays 450 ÷ 60 × 2,650 = 19,875 cents.

A day has two or three sections for the player. The crew is a lead, one painter and the player. The painter covers two square metres a minute on the rest of the wall, chosen to finish by the last coat. The painter makes no faults.

Between coats the sheet offers “Carry on with the crew until 12:05”, with the real time. Accepting skips the clock to that time. It is paid, attended and never graded. Leaving the site stops the pay, as [work-shifts-and-pay](work-shifts-and-pay.md) says.

### Sound

The roller has a wet hiss at high load, a soft tack at half and a dry crackle under 10 mL. Loudness follows speed. Tape has a pitch that rises with pull speed, up to a tear at 0.50 m/s. These must carry over street noise. Shine, the nap and the bend of the tape show the same things without sound.

## States and edge cases

A section goes from listed, to prepping, painting, drying, painting again, ready, marked and then finished. A finished section can fail and be listed again as a callback.

**One hand action** can end in these ways.

* Release before 0.300 s: the hand returns in 0.100 s. No mark.
* Release in the step of contact: one contact patch.
* Hold still on the wall: the film stays after the first step, since the rule needs travel.
* Tool runs empty: it leaves nothing and crackles.
* Move key: the body walks and the stroke goes on until the hand leaves reach.
* A door or person comes between: the tool stops at that body.

**Bodies.** Wall, ladder, van and caddy block the player. A tool touches only the first surface in reach. It cannot paint through glass, a closed door or a person. If the tool meets a person, they step back and complain, the hand stops, and no paint is spent.

**Knocks and spills.** If the player is hit, the stroke ends and the tool drops. A loaded roller leaves one print of 240 × 60 mm where it lands. A tray hit at 1.0 m/s or more tips and leaves a puddle of 0.8 m² for each litre. Anyone who steps in it leaves 6 fading footprints. The cloth wipes it while wet. Dry, it is a fault.

**Taking things away.** The crew owns the tools in the inventory. Taking them off the site is theft. More than 0.30 m outside the section's grid the tools leave no paint.

**Fights.** If the player attacks the crew or the owner, the shift ends through work-shifts-and-pay. A hole or broken board follows the damage owner, and its paint cells are dropped.

**Weather.** Read `current().effective` once a minute. The lead calls a stop ten minutes before the next wet phase in `plan(date)`. Snow and frost count as damp.

**Light.** If the light inside is off, the lead turns it on for the look. Faults are judged from the cells and never from pixels.

**Skipping time.** On any clock skip, drying, washing, flakes and blisters are worked out from instants, `between` and `effectiveTotals` in weather-system. The result is the same as without the skip. This item's clock participant must never throw, because that fails the skip for every feature.

**Unfinished work.** At 15:00 the section is saved. It dries overnight and is painted the next day with no fault. If the player quits, the crew finishes the unpainted part after one working day, and leaves the player's faults.

**The house changes.** If the building's shape or facade revision changes under a section, match cells by part name and position within 5 mm. Drop the rest. If `home-furnishing-by-player` repaints it, that colour wins and this record is deleted.

**Reload.** A page reload keeps film, wet instants, tape, holes, marks, ladder position and the sheet. A half stroke keeps the cells already painted. The player stands beside the ladder and not on it.

**Failure of a service.** Keep a result with its serial and read it back before any retry. If a weather reading throws, use the last good one for 60 minutes, then 20 °C and dry. If the film texture cannot be made, draw the section in the plain new colour, close the site for work with no grade and keep the cells. Release a late texture or mesh for a site that has unloaded.

If any feature throws in `setup`, the host stops every feature and the game does not start. If `update` throws, the host removes this job and every feature that requires it until reload. So catch bad sites and meshes here, close that one site and carry on.

## Interfaces

### Files

Put the Thing in `src/things/job-house-painter/`. Put scripts and Blender sources in `tools/things/job-house-painter/`, and exports in `public/assets/things/job-house-painter/`.

### Services this item uses

* [work-task-kit](work-task-kit.md): `register('job-house-painter', revision, provider)` for the prepare, carry, clean and inspect steps, and `registerSpecialist('job-house-painter', 'paint', provider)` for the film. This grid is the physical mask of its Clean block. The kit alone sends the result.
* [work-shifts-and-pay](work-shifts-and-pay.md): `current`, `schedule`, `subscribe`, `assign`, `result`, `report`, `leave`, `resume` and `close`. Ask for one assignment per section. When rain stops a section, cancel its assignment as an employer interruption, which is not graded.
* [job-catalogue](job-catalogue.md): `forActivity('job-house-painter')`, `get`, `tasks` and `qualify`. Add a `summer-crew` variant under 73112 and not a new occupation.
* [enterable-interior-runtime](enterable-interior-runtime.md): `prepare`, `openings`, `anchors`, `object`, `on`, and `apply` with a finish batch at the same address.
* [room-furnishing-generator](room-furnishing-generator.md): `room`, `preview` and `on` for wall access and furniture that can move.
* [building-shell-generator](building-shell-generator.md): `shell(id)`, `applyShellState(id, revision, patch)` with finish deltas, and `onShell`.
* [facade-material-palettes](facade-material-palettes.md): `bindFacade` and `update` with ordered paint masks, where 0 is bare and 1 is painted, and `facadeChanged`. It owns the final material. This item owns the masks, colour and progress. Send a new revision each time.
* interior-shell-kit: `openShell`. A wall changes colour only through a new plan with another `cover` and `retry`. The `finish` list of a `Changes` record refuses a new colour. One cover serves the whole wall, on both sides of a door, so keep the film copy until all of it is painted. material-library: `registerFinish` and `bind`.
* weather-system: `current().effective` with `rateMmH`, `celsius` and `humidityPct`, `plan`, `between` and `effectiveTotals`.
* game-clock: `now`, `at`, `preview`, `skip`, and `participate` for flakes and blisters on skipped days.
* inventory-and-ownership, held-props-and-grips, character-animation, player-activity-state, physics-and-ragdoll and audio-system for tools, hands, falls and sounds.
* interaction-arbitration: `register` one provider for the tools, ladder, tray, lead and owner. The left click offer goes in the `primary` slot, names the held item and has no `space`, because one with a space is only a target. Give it a `policy` of 0.300 s on `crossing`, since `release` never arrives without one. `begin` returns `pending` and contact reports `commit`. `hold` then stops, so paint from this item's own `update` until `release`, `cancel` or lost permission.
* The lead, painter and owner are bodies this item makes with `crowd.createBody`. They are not in `crowd.selected`, so `src/life.ts` offers no Talk for them. Offer E here at priority 110, above Talk at 100, and open the choices with `city.show`. All words go through localized-text-system.
* resident-model `commit(producer, serial, expected, changes)` for what the owner saw, with `serial(producer) + 1`. relationships for liking.
* Camera: [third-person-camera](third-person-camera.md) has a spec with `submitFrame` and no code. Until it exists, add one work view beside the present table view in `src/camera.ts`, limited by `physics.cameraLimit`.

### What this item offers

Export `PaintJobs`. An unknown site or section returns a named refusal.

* `sites()` and `section(id)`: place, state, colour, coats, and the instant of the next coat.
* `film(buildingId, part)`: a read-only sampler that returns wet and dry film and flags at a point.
* `faults(buildingId)`: each visible fault with its kind, area and position.
* `hidden(buildingId)`: flake and damp cells, for property-condition-and-wear only.
* `repair(sectionId, cells, cause)`: clears faults when another owner mends the wall.
* `subscribe(filter, listener)`: events `stroke-ended`, `coat-finished`, `marked`, `section-finished`, `flaked` and `callback-listed`. Call listeners after the save and catch what they throw.

If the damage owner and this item both change a cell, damage decides whether the material is there and this item decides its colour.

### While other parts are missing

The seven wishlist dependencies have specs and no code today. The services named above without a link have code. `ladder-climbing`, `property-condition-and-wear`, `cargo-and-trade-vans` and `job-search-and-hiring` have no spec. Leave a missing owner out of `requires`, because a missing name stops the whole game.

* **No mask input on a material yet.** Draw the film as a copy of the section's own triangles, moved 0.5 mm toward the viewer with polygon offset, with the cells as its colour and opacity. When facade-material-palettes accepts masks, send the cells there and delete the copy for that wall in the same change.
* **No enterable home yet.** Use the interior-shell-kit test bay. Normal play offers no interior job.
* **No shift or catalogue.** Painting works only through the test driver until the kit, shifts and catalogue exist. Then add them to `requires` in one change.
* **No van.** Set the tools on a 1.2 × 0.8 m folded sheet beside the wall.
* **No ladder owner.** Use the small version until `ladder-climbing` registers.

### Existing code

`homeFacade` in `src/city-homes.ts` draws the siding as `SLATS`, on a chunk mesh shared with other houses. Only `src/city-skin.ts` calls it. Do not change the shared chunk for a painted section. `src/city-homes.ts` changes only to export the wall's outline and openings that it already works out. Run `tests/city.test.mjs`, `tests/west-villas.test.mjs` and `tests/city-survey.test.mjs`. `tools/city-access.mjs`, `city-address.mjs`, `city-profiles.mjs`, `world/band.mjs` and `world/restore-bays.mjs` also read `homeEntries`, so leave it as it is. An unpainted house must draw exactly as before.

### Save

Save version 1, which the host stores as `waterloo.thing.1.job-house-painter`. Save per section: building, part, outline, old and new colour, coats, tape and ladder poses, marks, the player's name as painter, seed, and the cells. Pack total film as run lengths, column by column, in ten levels that change at 0.1, 0.3, 0.5, 0.7, 0.9, 1.15, 1.4, 1.8 and 2.2 C, with separate runs for flags. The fault limits are among them, so a load never adds or removes a miss. Save the latest wet instant, the wet part and the mean film for each 100 mm square. The mean decides a thin area, which levels cannot. The worst panel in the paint script needs 3,843 runs. At 2 bytes a run in base64 that is 3,843 × 2 × 4 ÷ 3 = 10,248 characters. The worst 4.0 × 2.6 m wall needs 6,977 runs, or 18,608.

Limit a section with its flags to 24,000 characters by joining cells to 10 mm squares if it is longer. A joined square takes the thinnest level among its cells. A finished section with no visible or hidden fault keeps only its outline and colour. Keep at most 40 sections with cells, which is 960,000 characters. When a 41st needs room, join the oldest to 20 mm squares and never delete it. The host copies and checks the whole record at every write, in storage that all features share. Measure that write with 40 sections in milestone 3. If it takes over 4 ms on Ralph, chosen, save strokes every 30 s.

If `accepts` returns false, the host keeps the bad record and ignores every later save from this item. So `accepts` checks only for a plain object, and `setup` checks each section. Reject an unknown film level or building, a mean or wet part that is negative, over 1,000 µm or not finite, and run lengths that do not add up. Put the rejected row in a `rejected` list and draw that wall as it was before the job. Call `checkpoint()` at the end of a stroke at most once in 5 s, and at each coat, mark and result.

## Coverage

The site script `tools/things/job-house-painter/sites.mjs` lists every section from the layouts, and writes the list the game uses. A wall can be an outside section when its coating can be painted, a part at least 1.2 m wide lies between openings and corner boards, and the ground in front is clear from 0.6 to 1.8 m out. Doors, casings and porch rails up to 2.40 m can be sections with a brush.

The present layouts, read in Node, hold 1,602 homes without the garages. 215 have upper siding. 26 of their upper walls are at least 3 m wide between corner boards with no window. By the ladder rules above, 11 of those, on 8 homes, have a part at least 1.2 m wide that can be reached, and 6 can be reached whole. The other 15 are too high or have no room. Those 11 are the first ladder sites. The script must print these counts and list every other home with a reason.

Inside, every painted drywall or plaster wall in a home that enterable-interior-runtime can open, in either city, is a possible section. Panelled, tiled and papered walls are not.

The dispatcher picks sites with a seeded draw among homes in worn condition first, then others, no house twice in one summer unless it is a callback. On dry days 60 percent of sections are outside, chosen for a summer crew. On wet days none are. Vinyl never gets a darker colour. Colours come from the 36 swatches of facade-material-palettes, outside, and from sage, clay and neutral in interior-shell-kit, inside. The new colour differs from the old by at least 10 in CIELAB ΔE, chosen so that a miss shows.

## Art direction

Sizes are in millimetres.

|Part|Size|Look|Triangles|
|---|---|---|---|
|Roller|240 sleeve, 50 across, 350 to the grip|Cream nap that darkens with paint, zinc frame, plain black grip|900|
|Pole|1,200 × 25|Aluminium, foam grip|160|
|Brush|64 wide, 230 long|Beech handle, steel ferrule, dark bristle that bends|700|
|Tape roll|36 wide, 110 across|Green crepe, no printing|300|
|Tray|400 × 300 × 80|Black, dried layers of older colours at the rim|400|
|Paint can|165 across, 190 tall|Bare steel, a daub of its colour on the lid, no label|350|
|Scraper, knife, sponge and cloth|–|Worn wood and steel, stained cotton|900 together|
|Drop sheet|3,600 × 1,500|Off-white canvas with old spots, creased|1,200|
|Ladder|4,900 long, 430 wide|Aluminium, orange fibreglass rails, scuffed feet|2,400|
|Stool and caddy|450 tall, 600 wide|Grey steel, splashed plywood|900|

The crew wears splashed white trousers and plain T-shirts, with no brands.

Under low sun the stipple, a ridge or a run must catch light. So build normals from film height, tripled for runs. A miss has a soft, uneven edge from the nap and never a hard rectangle. A tape edge is straight to 1 mm. Compare the clean wall with the [art reference set](art-reference-set.md) under the same light.

**Memory.** The largest section is 4.0 × 2.6 m, which is 800 × 520 = 416,000 cells. With film and age in an RG8 texture and mip levels, that is 416,000 × 2 × 4 ÷ 3 = 1.11 MB. The protected strips add at most 0.30 MB. One RGBA8 texture of 512 × 512 for stipple and flakes adds 1.40 MB. Tools share one 1,024 × 1,024 set of colour, normal and roughness maps in ETC1S or UASTC through KTX2, at 4.20 MB on the laptop, and half that size on each side on the phone. The active job totals about 7.0 MB, and 3.9 MB on the phone.

Finished sections with faults use 10 mm cells in R8: 104,000 × 4 ÷ 3 = 0.14 MB each. At most 32 are loaded on the laptop, which is 4.4 MB, and 24 on the phone, which is 3.3 MB. With the active job that is 11.4 and 7.2 MB.

**Cost.** An active job adds at most 24 draw calls, 24,000 triangles and 12 MB on the laptop, and 14 draw calls, 14,000 triangles and 8 MB on the phone. These are chosen. They sit inside the first shares in [performance-budget](performance-budget.md), which are 32 calls, 100,000 triangles and 32 MiB, and 16, 50,000 and 16 MiB. Each finished wall nearby adds one call. Merge the finished sections of one house into one call and draw at most 8 houses as separate films on the laptop and 2 on the phone. The most is then 24 + 8 = 32 calls and 14 + 2 = 16. For other houses, bake the mask into the colour that palettes or the chunk draws.

Update only the cells that changed in a step. Film work may take 0.5 ms a step on Ralph, chosen and unmeasured.

**Distance.** Mip levels carry the cells down to one texel of 80 mm. Beyond 12 m drop the stipple normal. Beyond 60 m use the mean colour of each 0.32 m square. A bare stripe 103 mm wide must stay visible from the sidewalk at house 10.

## Milestones

```json
[
  {"title":"Roll, cut in and tape one wall in the test bay","goal":"Put real wet film on the interior test bay wall with loading, brush, roller, tape, holes, faults and the work view, all running through a test driver."},
  {"title":"Paint the upper front of house number 10 from a ladder","goal":"Scrape, prime, tape, climb and roll lapped siding outdoors, with drying by weather, rain damage, and faults that persist, show from the street and fail later."},
  {"title":"Work whole shifts with the crew, inspection, pay and callbacks","goal":"Bind the summer day, crew, lead's marks, three grades, median wage, waiting, saves, owner remarks and paid callbacks to one real shift."},
  {"title":"Send the crew to every paintable home in both cities","goal":"List and open all eligible walls and rooms, replace each fallback when its owner arrives, and hold detail and cost limits with many painted houses."}
]
```

## Acceptance checks

### Setup for every check

None of this driver exists yet. Milestone 1 supplies it as `walk.paintQA`, on loopback with `?qa` only, and registers it with `registerCapture('job-house-painter', …)`. It has `reset(site, seed)`, `pose(name)`, `tool(name, millilitres)`, `stroke(points, metresPerSecond)`, `tape(from, to, pressed)`, `pull(edge, metresPerSecond)`, `coat(pattern)`, `film(cells)`, `minutes(n)`, `read()`, `trace()`, `camera(name)`, `detail(level)` and `stop()`. Milestone 2 adds `flakes(list)`, `air(celsius, humidity)`, `rain(millimetres)`, `ladder(u)`, `days(n)` and `reload()`, which saves, reloads the page and prepares the same case again from the real save. Milestone 3 adds `shift(date)`, `lead(action)`, `owner(position)` and `fault(service, kind)`. Milestone 4 adds `houses(n)`. Only `film(cells)`, for detail and save checks, may set a film value. Nothing sets a fault or grade.

`stroke` drives the same tool target as the crosshair, in wall metres, after the 0.300 s reach. `coat(pattern)` plays the strokes of the paint table and walks the body or moves the ladder to keep each stroke in reach: cut in with the brush along all four sides with a new load every 0.5 m, then 11 strips, up and down, loading every 3, 4 or 6 passes, then the final pass if named. The strips are 182.0 mm apart at A and 171.7 mm at B. `coat` has a `skip` list of strip numbers from the left, starting at 1.

Run on the Apple silicon Mac mini with a new view build from `tools/build.mjs`, an empty browser profile, `?qa`, 640 × 360 CSS pixels at scale 1 and muted sound. Use the harness case fields `when: 2026-07-06T09:00:00-04:00`, which is a Monday, `seed: 37` and `sky: Clear`, and step at 1/60 s. `minutes`, `days` and `shift` use game-clock `skip`. Force 25 °C and 50 percent humidity unless stated: the driver feeds them to this item, because the harness sets only the sky. Harness cameras are fixed at 56 degrees and take a position with yaw and pitch, so work those out from the points below. Time code outside the harness, whose clock is stepped. Hold other people and traffic away. Wait for textures and shaders.

**Place A, the test bay.** Mount the interior-shell-kit fixture with its large opening, neutral paint and hardwood, as its spec describes. The south face is at south 55.1 and the floor at elevation 5.407. The section is the left panel, from u −1.829 to 0.311 and h 0.184 to 2.338, between the base, the crown and the door casing, which gives 428 × 431 = 184,468 cells. The bay collides only in its own private physics, and the player's ground there is at 5.250. So the driver adds a static floor at 5.407 and the wall to the player's physics, and removes them on `stop`. The new colour is sage `#ACB9A7`. Stand the player at (57.043, 56.0), yaw 0, facing the wall. Camera W is the spec's own wide view, at (63, 10.5, 62) looking at (57.8, 6.5, 55.7).

**Place B, house number 10.** This is layout 243696980 near Avondale Avenue South, edge 1. The wall is 6.059 m long with its middle at (1022.51, 881.315), and faces yaw −1.0222 for a player looking at it. The base is at elevation 0.65. Upper siding `#C6BCA9` runs from h 2.243 to 4.27. A belt board covers it up to h 2.327 and the soffit above h 4.158. The section runs from u −2.917, the corner board, to −0.88, the side of the door canopy: 2.037 × 1.831 m = 3.730 m². The new colour is swatch 22, `#778F9F`. Stand the player at u −1.4, 1.5 m out, which is (1020.500, 880.903). The recording camera is at u 2, 12 m out, (1013.314, 889.282), at elevation 3.0, looking at the wall's middle at elevation 3.9. The street view is at u −1.9, 16 m out, (1007.866, 888.041), at elevation 2.6, looking at the section. These come from the layouts and the collision map, and no tree stands within 4 m of either line of sight. Nobody has seen them. If something covers the wall, move the camera and say so.

### Checks

1. **Milestone 1, one stroke.** At A, with 84 mL in the roller, press at 0.000 s at u −1.0, h 0.6, and move up at 0.6 m/s from contact. Release at 2.300 s. Expect the first film at 0.300 s, a strip 240 mm wide and (2.300 − 0.300) × 0.6 = 1.20 m long plus the 40 mm contact, no new film after 2.317 s, and a free hand at 2.400 s. The paint gained by the wall equals the paint lost by the roller within 0.5 mL. Repeat with a release at 0.250 s and expect no film and a free hand at 0.350 s. Press at 2.350 s in the first run and expect no response. Record from the player's camera and W.

2. **Milestone 1, a good and a lazy coat.** Run `coat` on a bare panel with loads every 3 passes and the final pass. Expect 8 roller loads, a mean of 148 ± 5 µm and a total roller travel of 67.1 ± 0.5 m. Pass 120 minutes and repeat it. Expect no miss and no thin square. Reset and do both coats with loads every 6 passes. Expect 4 loads a coat, a mean of 86 ± 4 µm for the first, and 3 misses about 0.30 m wide and 2.03 m tall. The neutral colour must be plain in those stripes. Repeat both coats with loads every 4 passes and no final pass, and expect 5 misses about 125 mm wide.

3. **Milestone 1, a missed strip.** Do two coats with loads every 3 passes and the final pass, skipping strip 6 in both. The gap is 2 × 182.0 − 240 = 124 mm. Expect one miss that contains it, 2.154 − 2 × 0.064 = 2.03 ± 0.03 m tall, with its middle at 0 µm. Its area is 0.124 × 2.03 = 0.25 ± 0.02 m². The lead also marks thin squares beside it. Paint that strip with one load, up and down, twice, 120 minutes apart, and expect no miss and no thin square.

4. **Milestone 1, runs and spatter.** Go up and down the same 0.40 m once with a full roller and wait 30 s. Expect about 191 µm and no run. On a new spot do it twice without loading and expect about 225 µm, over the limit of 2.2 × 100 = 220. A run must begin 20 s later and be 8 × 5 = 40 mm long 5 s after that. Roll it at once with 20 mL in the roller, up and down twice, and expect it gone. Repeat, leave it for 60 minutes and roll it again. Expect it to stay until sanded. Roll 2 m at 1.0 m/s and expect no dots. Roll 2 m at 1.5 m/s and expect 2 ÷ 0.10 = 20 ± 1 dots, all within 0.60 m of the wall. Those on the drop sheet are not faults.

5. **Milestone 1, tape.** Tape the casing edge from h 0.184 to 2.338, 2.154 m, and press only the lower half. Brush 100 µm over the whole edge. Pull at 0.40 m/s at once. Expect a line straight to 1 mm in the lower half and paint 6 ± 1 mm onto the casing in the upper 1.077 m. Repeat with all of it pressed and pull at 0.60 m/s. Expect a tear, a new end and a clean edge. Repeat, wait 60 minutes and pull. Expect chips 4 mm deep along 1.077 ± 0.05 m. Score it first and expect none. With no tape, brush along the edge with the crosshair 9 mm over the line and expect no slip. At 11 mm expect a slip.

6. **Milestone 1, holes and the view.** Expect 3 holes. Fill all, pass 30 minutes and sand two. Paint two coats. Expect one filler bump and nothing else marked. Take a tool and expect, after 0.200 s, the eye 1.62 m up, 0.55 m behind and 0.45 m to the right, within 0.01 m, and a 60 degree lens. While the roller touches, move the mouse 100 pixels sideways and expect 100 × 0.004 × 0.35 = 0.140 rad. Hold D and expect the body to walk at 0.8 m/s while the strip goes on. Press Space and expect the stroke to end, and a jump on the next press. Aim at h 2.30 with the brush and expect a refusal, since it reaches 1.464 + 0.586 + 0.20 = 2.25 m. From the 0.45 m step expect a stroke, and also with the roller from the floor.

7. **Milestone 2, prep and ladder.** At B force 20 flake patches with a total of 0.09 × 3.730 = 0.336 m². Carry the ladder from the sheet and set it with E at u −2.40 and then at −1.40. With the top resting 3.90 m above the ground, expect the foot 0.975 m out. From the two places every cell of the section must be in reach, since −2.40 ± 0.60 and −1.40 ± 0.60 cover −3.00 to −0.80. The feet are at most 1.90 m above the ground. Climb 2.0 m and expect 4.0 s. Climb past 3.0 m and expect a stop. Scrape at 0.6 m/s and expect all 20 patches bare. Scrape a new set at 1.0 m/s in single strokes and expect about half of the cells left.

8. **Milestone 2, siding and drying.** Give the primed section two coats, loading every 3 passes, with the final pass, all from the ladder. Expect 8 loads and a mean of 1.47 ± 0.05 C, or 186 µm, for each coat, and no fault. Repeat, but with every stroke downward, and expect a line of the old colour under each of the 13 or 14 boards. At 25 °C and 50 percent expect “ready” 240 minutes after the coat. Force 18 °C and expect 240 × (1 + 7 ÷ 15) = 352 minutes. Force 37.7 °C and expect 240 × 0.7 = 168. Force 1.6 °C at 80 percent and expect 240 × 2.56 × 1.5 = 922. Paint the second coat after 90 minutes at 25 °C and expect drag marks on 20 ± 3 percent of the cells.

9. **Milestone 2, rain and a sloppy wall that lasts.** Paint one coat, pass 30 minutes and force rain. Expect streaks, half of the wet film gone in them, and slate blue on the brick below. Reset. Leave 5 of the 20 patches unscraped, skip strip 4 in both coats and finish the wall. Save and reload the page. Expect the same miss in the same cells, with each cell in the same film level. Capture the street view at 1,280 × 720, where the stripe is about 4 pixels wide. The pale stripe and the corner boards must both be plain to see. Force 10 mm of rain over the next days and expect all 5 patches to fall. Repeat with no rain and expect them to fall one by one from day 14 to day 42. Repeat in one skip of 42 days and expect the same final cells. Paint a clean wall 119 minutes after rain ends and expect blisters after 72 hours. At 121 minutes expect none.

10. **Milestone 2, knocks and blocked places.** With the player's feet 2.0 m up, push the ladder's foot 0.12 m with a test body. Expect the ladder, player and roller to fall, one print where the roller lands, and one landing in damage-model. Walk a person into the ladder and expect both to stop and the ladder to stay. Try to set the ladder at u 0, under the canopy, and expect a refusal. Roll toward a person standing at the wall and expect no paint through or on them, and the hand stopped at their body.

11. **Milestone 3, a whole day.** Start this case and the next at `when` 06:55, since the clock never runs back. Force the shift of 6 July from 07:00 to 15:00 at 25 °C. The player has two sections: the one at B and its mirror image from u 0.88 to 2.917. Finish the first coats at 08:00 and 08:20, and choose to carry on with the crew. The sheet must say 08:00 + 240 min = 12:00, and 12:20 for the second. Expect the unpaid break at 11:00 for 30 minutes. Paint both second coats. On the second section brush 20 mm past the corner board for 0.30 m. Tell the lead. Expect no tabs and 100 on the first section, and one tab on the second. Wipe the wet slip off, ask for another look and expect 50. The painter has finished the wall between by the last coat. Expect 450 paid minutes and 7.5 × 2,650 = 19,875 cents. The mean grade is (100 + 50) ÷ 2 = 75, and no percentage is on the screen.

12. **Milestone 3, “It'll do”, the owner and the callback.** Repeat, skipping strip 4 in both coats of the second section, and answer “It'll do”. The gap is 2 × 171.7 − 240 = 103 mm wide and 1.831 − 2 × 0.064 = 1.703 m tall. That is 0.176 m², over 0.05. Expect 0, the tabs gone and the stripe still there. At 13:00 the next day put the owner 21 m from the wall at (1005.58, 893.89), facing it, and expect nothing. At 9 m, (1015.82, 887.63), expect one observation and one fact in `recall` and `facts` and, with the player within 5 m, one remark. Repeat with a parked van 2 m in front of them, and expect nothing. The complaint is on Tuesday 7 July, so expect the callback on the sheet on Thursday 9 July. Do it cleanly and expect 100, full pay and no stripe. In another run ignore it for 10 working days and expect the stripe to stay.

13. **Milestone 3, stops, faults and saves.** Force rain at 09:00 and expect the lead to stop the outside work with no grade, and full pay for work inside or waiting on site. Leave the site for 10 minutes and expect 10 minutes less pay. At 15 the shift spec sends relief. End the day after one coat, load the next morning and expect the same film levels, tape and sheet, dry and ready. Reload in the middle of a stroke and on the ladder. Expect the painted cells and the player on the ground. Delay the result's reply by 5 s, reload, and expect one result. Make every storage write fail and expect play to go on. Put an unknown film level, a mean of −5 µm and a wrong run length into three copies of the save. Expect each row rejected, the other sections intact and later saves written. Restart the feature host twice and expect one provider.

14. **Milestone 4, every site.** Run the site script and quote its output. On the present layouts expect 1,602 homes, 215 with upper siding, 26 walls and 11 ladder sites. At each of the 11 set the ladder, reach every cell of one section at least 1.2 m wide and lay one strip. In every home that opens, lay one strip on one wall, and list the rest as closed. Send no vinyl wall a darker colour. Register test versions of the palettes and shell masks and expect the film copy gone for those walls with the same colour within 2 of 255. Repeat check 2 with touch input and expect the same films ± 5 µm.

15. **Milestones 1, 2 and 4, cost.** In the views of checks 2 and 9, compare the frame with the same view before the job opens. Expect at most 24 draw calls and 24,000 triangles more on the laptop, and 14 and 14,000 on the phone setting. Roll without a stop for 10 s in ordinary play with `?qa`, not in the harness, and expect a median film time of at most 0.5 ms and no step over 2 ms. In Milestone 4 use `houses(8)` around B and expect at most 8 more calls, or 2 on the phone setting, and all scene limits of performance-budget kept.

16. **Milestones 2 and 4, reduced detail.** Use the finished wall of check 9, with its stripe and fallen patches. Capture `detail('full')` and `detail('reduced')` from the street view 16 m out, and again from 65 m along the same line at elevation 20, with everything else frozen. The mean difference must be at most 2 of 255 per channel, and at most 0.5 percent of pixels may differ by more than 24. Walk from 65 m to the wall while recording and expect no visible change at 60 m or 12 m.

## Out of scope

* The player's own home: `home-furnishing-by-player`.
* Tags and paint on other surfaces: `crime-graffiti`.
* Upkeep of other houses, and all ageing after 42 days: `property-condition-and-wear`.
* Climbing on any other ladder: `ladder-climbing`.
* The van: `cargo-and-trade-vans`.
* Applying for the job: `job-search-and-hiring`. Raises and discipline: work-shifts-and-pay.
* Star ratings: `reviews-and-ratings`. Paint on clothing: `clothing-wear-dirt-and-wetness`.
* Spraying, wallpaper and larger plaster repairs.
