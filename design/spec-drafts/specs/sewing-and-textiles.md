# Sewing and textiles

## Summary

This item lets the player and residents sew real things from cloth at a sewing machine or with a needle. It adds 30 sewn results: clothes, costumes, bags, patches and small home goods. It also adds seam repairs and patches on garments that already exist. Crafting decides stock, timing, skill and failure, the clothing layer system draws and fits what is worn, and this item supplies the cloth, notions, patterns, stations, seams, motion and sound. Residents who can really see the player notice a costume, a good or poor seam, a patch or an open tear, and a sewn mask hides the face from witnesses. Machines and kits stand in homes, makerspaces and shops in Waterloo and Kitchener.

## References

I looked these up on 24 December 2026, without running the game or playing video. I opened only the GIF, the Pound a Metre page and the Kwartzlab page. The other web facts come from search summaries or, for the CS7000X size and weight, from the home hobby gear spec.

- The feel reference is [Sable at her sewing machine in Animal Crossing](https://tenor.com/view/sable-animal-crossing-sewing-sewing-machine-busy-gif-15457450610414422407). I decoded all 275 frames of the GIF with a script. The stored delays total 9.23 s, about 30 frames a second. The hands turn the cloth in bursts that start at frames 60, 128, 197 and 266, or 2.03, 4.30, 6.63 and 8.93 s, a mean gap of 2.30 s. The three complete bursts last 0.30, 0.33 and 0.30 s. Between bursts the head bobs and the cloth stays almost still. The clip shows no player input, so it gives no input delay.
- [Brother CS7000X](https://www.brother-usa.com/p/sewing/CS7000X) is 16.26 × 6.65 × 12.2 in and weighs 10.5 lb. Dealer pages give a top speed of 750 stitches a minute.
- [Brother 1034D serger](https://www.brother-usa.com/p/sergers-coverstitch/1034D) is 11.73 × 10.98 × 13.19 in, weighs 13.45 lb and sews up to 1,300 stitches a minute.
- [Pound a Metre fabric guide](https://www.poundametre.com/blogs/sewciety-fabric-blog/the-complete-uk-fabric-quantity-guide) gives lengths of 150 cm wide cloth: 2.1 m for a knee-length dress, 1.5 m for an A-line skirt, 2.0 m for straight trousers, 2.1 m for a long-sleeved shirt, 1.0 m for a bib apron and 0.5 m for a lined tote or a 45 cm cushion cover.
- [Patches Junction](https://patchesjunction.com/how-to-sew-on-a-patch/) recommends a whipstitch with stitches about 1/8 in apart, or 3 mm. [Sewing Bible](https://sewingbible.com/sewing-machine-vs-hand-sewing/) gives 20 to 40 hand stitches a minute.
- [Fabric Width Chart](https://fabricmeasure.com/charts/fabric-width-chart/) lists 140 cm among seven standard widths.
- [Kwartzlab](https://www.kwartzlab.ca/) is at 145 Bedford Road, second floor, Kitchener, reached by stairs. A search summary, not its page, lists sewing machines, an embroidery machine and sergers.
- The [University's ENV Makerspace](https://uwaterloo.ca/environment-technology-instructional-support/env-makerspace-0) closed in June 2025, and the student sewing club, [UW Sewciety](https://clubs.wusa.ca/clubs/580), was listed as inactive in spring 2026, so neither gets a room here.
- For residents who react to clothes, the [direction](../direction.md) names Red Dead Redemption 2. [Player reports](https://steamcommunity.com/app/1174180/discussions/0/4030221003337430868) say that strangers comment on odd outfits. I timed no footage of it.
- In the repository: the [crafting](crafting-system.md), [clothing layer](clothing-layer-system.md), [materials](crafting-materials.md), [home hobby gear](hobby-and-sports-gear-home.md) and [perception](perception.md) specs, the code named below and the [measured crafting views](../../tools/world/findings/spec-crafting-system/baseline.json).

## Player experience

I buy half a metre of blue cotton, a strap and a card of thread, and carry them home. The machine is on the dining table. I press E and pinned cloth is under the needle. My hands turn the cloth and the needle runs. Two and a half seconds later a tote bag lies on the table. I put it on my shoulder and my groceries go in it.

My first bag has a wobbly seam and a loose thread. After a few dozen projects the seams run straight. When a seam goes wrong the thread snarls, and I lose the thread and keep the cloth.

A wool coat needs a paper pattern, a press and a better machine than mine, so I climb the stairs to the makerspace. I leave with a coat nobody else in the city has.

I tear a sleeve in a fight. At the table I choose that seam, and it closes. The patch over the hole stays visible, and it is still my jacket.

On the street a woman a few steps away looks at my coat and says something kind. On Halloween people grin at my ghost costume from across the road. When I pull on a cloth mask, a witness can say what I wore and cannot say who I was.

## Behaviour and numbers

All lengths are metres unless stated. World axes are east, up and south. Values without a source are marked chosen, with the reason.

### What crafting already decides

Use the crafting service for every job. Its built rules give these results, and this item must not repeat or change them.

|Difficulty D|Strokes|Total, s|Last contact, s|Failure risk with skill 0 and no spare tool level|Quality in that case|
|---:|---:|---:|---:|---:|---:|
|1|4|2.40|2.30|10%|45, rough|
|2|8|4.80|4.70|20%|40, rough|
|3|16|9.60|9.50|30%|35, rough|
|4|32|19.20|19.10|40%|30, rough|
|5|64|38.40|38.30|50%|25, rough|

Risk is max(0, 10D − 4S − 5B) percent and quality is min(100, 50 + 5S + 5B − 5D). S is 0 to 10 and B is the smallest spare tool level, 0 to 2. At S = 10 and B = 0 risk is 0 for D = 1 to 4 and 10% at D = 5, and quality runs from 95 down to 75. B = 1 gives D = 5 a risk of 5% and quality 80, so a fine D = 5 garment needs a spare tool level too. Quality below 50 is rough, 50 to 79 is standard and 80 to 100 is fine.

### Cloth cuts and notions

The materials spec sells fabric as flat strips 200 mm wide, up to 2,000 mm long. A shirt front does not fit on a strip. Register two larger units for each cloth, both chosen because their masses stay whole numbers of grams.

- A **cut** is 1,400 mm wide and 1 to 4 half-metres long. One half-metre is 0.5 × 1.4 = 0.70 m². It travels folded at 350 × 250 mm. Its thickness is 8 mm for each half-metre, taking the cloth as 1 mm thick. The largest cut is 350 × 250 × 32 mm and fits in one hand.
- A **remnant** is 500 × 400 mm, or 0.20 m². It travels folded at 250 × 200 × 4 mm.

|Cloth ID|Rarity|g/m²|One half-metre, g|Remnant, g|Price per half-metre, cents|
|---|---|---:|---:|---:|---:|
|`cotton`|common|150|105|30|350|
|`knit`|common|200|140|40|420|
|`denim`|uncommon|350|245|70|630|
|`canvas`|uncommon|400|280|80|770|
|`fleece`|uncommon|280|196|56|700|
|`ripstop`|rare|90|63|18|900|
|`brocade`|rare|240|168|48|1,400|
|`wool`|rare|500|350|100|1,800|
|`fur`|rare|600|420|120|1,600|

The first four use the density, rarity and price per area of the materials spec. The last five are new, with densities and prices chosen in the usual order from thin nylon to deep pile. A remnant costs two sevenths of a half-metre, rounded up to a whole cent, so cotton is 100 cents. `knit` and `fleece` stretch. The other seven do not.

Crafting compares real masses, so ask for length by mass. A slot for two half-metres of cotton is `{material:'cotton', form:'cut', mass_g:{min:210}}`. A cut has one length for life. A job uses the whole unit, and the offcut is recorded as waste.

Register these notions. All sizes, masses and prices are chosen, with masses to the nearest whole gram.

|Notion ID|Contents|Mass, g|Price, cents|
|---|---|---:|---:|
|`thread`|card with 30 m|5|40|
|`buttons`|card of 8|12|150|
|`zip`|one, cut to length|20|200|
|`elastic`|1 m|10|100|
|`webbing`|1.5 m, 25 mm wide|45|250|
|`cord`|1.5 m|12|100|
|`interfacing`|one half-metre|40|150|
|`fill`|insulation|200|900|

Crafting requires each stock unit's `kind` to equal its material ID, so every cloth, form and length (for example `cotton-cut-2`), every remnant, every notion and every pattern envelope is its own registered material. Crafting's `Property` has no colour, print or stretch, and Inventory's `Definition` has none either. This item keeps stretch in its own cloth table and saves the colour and print of each unit itself.

All are common except `fill`, which is uncommon. A tote therefore costs 350 + 250 + 40 = 640 cents.

### The 30 results

Give each result two routes at the same difficulty. Every route also takes one `thread` card in a slot named `thread`, and `thread` is always the slot lost on failure. Thread is chosen because a bad seam can be unpicked, so a failure costs only time and 40 cents.

"Half-metres" is the cloth needed. Split a need above 4 into a cut of 4 and a cut of the rest, in two slots. "R" means one remnant. Finished mass is 85% of the cloth, rounded down, plus every notion except thread. The 85% yield is chosen to leave visible scraps.

|Result ID|D|Cloth, first / other|Half-metres|Notions|Finished mass, g|Use|
|---|---:|---|---:|---|---:|---|
|`tote-bag`|1|cotton|1|webbing|134|carry|
|`drawstring-bag`|1|cotton|1|cord|101|carry|
|`zip-pouch`|1|cotton|R|zip|45|carry|
|`bib-apron`|1|cotton|2|webbing|223|wear, accessory|
|`bandana`|1|cotton|R|none|25|wear, headwear|
|`cloth-face-mask`|1|cotton|R|elastic|35|wear, accessory|
|`cushion-cover`|1|cotton|1|buttons|101|cover|
|`mending-patches`|1|cotton|R|none|25|patch|
|`knit-neck-tube`|1|knit|R|none|34|wear, accessory|
|`plain-cape`|1|cotton|4|cord|369|wear, outer|
|`tool-roll`|1|cotton|1|cord, interfacing|141|carry|
|`knit-beanie`|1|knit|R|elastic|44|wear, headwear|
|`elastic-shorts`|2|cotton|3|elastic|277|wear, base|
|`a-line-skirt`|2|cotton|4|elastic|367|wear, base|
|`t-shirt`|2|knit|3|none|357|wear, base|
|`pyjama-trousers`|2|cotton|5|elastic|456|wear, base|
|`sheet-ghost`|2|cotton|6|none|535|wear, outer|
|`crossbody-bag`|2|cotton|1|webbing, zip|154|carry|
|`emblem-patches`|2|cotton / denim|1|interfacing|129 / 248|patch|
|`hooded-pullover`|3|knit / fleece|5|cord|607 / 845|wear, mid|
|`work-shirt`|3|cotton / denim|5|buttons, interfacing|498 / 1,093|wear, base|
|`wizard-robe`|3|cotton / brocade|7|cord|636 / 1,011|wear, outer|
|`daypack`|3|cotton / canvas|3|webbing, zip, interfacing|372 / 819|carry|
|`straight-trousers`|3|cotton / denim|5|zip, buttons|478 / 1,073|wear, base|
|`rain-jacket`|4|ripstop|5|zip, cord|299|wear, outer|
|`festival-dress`|4|brocade|5|buttons, interfacing|765|wear, base|
|`wool-coat`|4|wool|6|buttons, interfacing|1,837|wear, outer|
|`animal-suit`|4|fur|7|zip|2,519|wear, outer|
|`insulated-parka`|5|ripstop|8|zip, cord, two fill|860|wear, outer|
|`tailored-jacket`|5|wool|5|buttons, two interfacing|1,579|wear, mid|

This gives 12, 7, 5, 4 and 2 results at difficulties 1 to 5, which are crafting's quotas for sewn goods. The first 18 rows have two routes with common stock only. The next 6 have one common route and one with a scarcer cloth. The last 6 need a rare cloth on both routes. Colour, print, size and grade never count as a new result.

The guide's lengths support the cloth column after scaling by 150 ÷ 140. The dress and shirt need 2.25 m and trousers 2.14 m, so 5 half-metres each. The skirt needs 1.61 m, so 4. The tote and the cushion cover need 0.54 m when lined, and these are unlined, so 1 is enough. The other lengths are chosen.

### Routes and tools

|Rows|First route|Second route|
|---|---|---|
|1 to 18|`cut-cloth` 1 and `machine-sew` 1|`cut-cloth` 1 and `hand-sew` 1|
|`emblem-patches`|`cut-cloth` 1 and `machine-sew` 1 with cotton|the same tools with denim|
|D = 3|`cut-cloth` 1, `machine-sew` 1 and `press` 1 with the first cloth|the same tools with the other cloth|
|D = 4 and 5|`cut-cloth` 2, `machine-sew` 2 and `press` 1|`cut-cloth` 2, `overlock` 2 and `press` 1|

These levels are chosen so that a home can make the first 24 results and only a workshop can make the last 6.

|Tool|Capability and level|Where|
|---|---|---|
|Shears|`cut-cloth` 1|every sewing kit|
|Rotary cutter, mat and ruler|`cut-cloth` 2|makerspaces, tailors|
|Powered round knife and long table|`cut-cloth` 3, powered|a tailor's back room|
|Needle and thimble|`hand-sew` 1|every sewing kit|
|Electric home machine|`machine-sew` 1, powered|homes|
|Old iron machine|`machine-sew` 1, not powered|homes|
|Workshop machine|`machine-sew` 2, powered|makerspaces, tailors|
|Industrial machine|`machine-sew` 3, powered|a tailor's back room|
|Serger|`overlock` 2, powered|makerspaces, tailors|
|Household iron|`press` 1, powered|homes, makerspaces|
|Steam press|`press` 2, powered|makerspaces, tailors|

A workshop with a rotary cutter and a workshop machine gives B = 1 on a D = 1 or 2 machine route, so a beginner's tote there has quality 50 + 5 − 5 = 50, which is standard. The same tote at home is 45, which is rough. On the last 6 results a makerspace gives B = 0. Only a tailor's back room, with level 3 cutting and sewing and the level 2 press, gives B = 1.

Station families are `sewing-kit` for a kit laid on a table, `sewing-table` for a home machine with its kit, and `sewing-bench` for a workshop.

### Patterns

Results at D = 1 and 2 need no paper pattern. Each result at D = 3 to 5 needs its own `pattern/<result>` envelope, 210 × 150 × 5 mm, 60 g and 1,200 cents, all chosen from the size of a common pattern envelope. The envelope goes in a slot with `retain: true`. The job returns the same unit, even on failure. One envelope covers every body size.

A pattern can be bought, borrowed, found or received. The recipe-discovery item decides whether the player knows the result. Until that item exists, holding the envelope counts as knowing it, and every D = 1 and 2 result is known.

### The action on one timeline

Start, stock, permission, reach and cancel belong to crafting and interaction-arbitration. One E press starts one job. Holding or releasing E does nothing more. A second press during a job is ignored and not buffered. All attended routes use crafting's stroke of 0.60 s, with the cue at 0.35 s and contact at 0.50 s.

A machine job plays in groups of four strokes, or 2.40 s. That is 0.10 s or 4.3% slower than the clip, to keep crafting's shared clock.

|Time in the job|What happens at a machine|
|---|---|
|0 s|The stock is replaced by its pinned panels under the raised presser foot. Both hands are on the cloth|
|0 to 0.30 s|The hands turn the cloth to the next seam. 0.30 s is the measured burst|
|0.30 s|The foot is down and the needle starts|
|0.50 s, then every 0.60 s|Crafting samples contact. The needle must be within its 0.020 m tolerance of the work point|
|2.40 s, then every 2.40 s|The needle stops up, the foot lifts and the next turn starts|
|Total − 0.10 s|The last contact. Crafting commits the result or the failure|
|Total − 0.10 s to total|The needle stops up, the thread is cut and the hands leave the cloth|

The electric and workshop machines run at 600 stitches a minute with a 2.5 mm stitch, which the hobby gear spec chose and which is below the 750 a minute of the real machine. That is 10 stitches a second. Each group sews for 2.10 s, and the last one for 2.00 s.

|D|Groups|Needle time, s|Stitches|Cloth moved, mm|
|---:|---:|---:|---:|---:|
|1|1|2.00|20|50|
|2|2|4.10|41|102.5|
|3|4|8.30|83|207.5|
|4|8|16.70|167|417.5|
|5|16|33.50|335|837.5|

The game shortens the work. Each group shows a short stretch of the next seam at true speed, and the finished part of that seam extends to its corner during the turn. The serger looks the same at a chosen 900 stitches a minute, below its real 1,300. The iron machine runs at the gear spec's 180 a minute, so it makes 3 stitches a second and 6 in a D = 1 job. Its job time is unchanged.

A hand job has one stitch in each stroke. The needle enters by 0.35 s, the thread is pulled through at 0.50 s and the hand returns by 0.60 s. Stitches are 3 mm apart, so D = 1 shows 4 stitches over 12 mm and D = 2 shows 8 over 24 mm. This is 100 a minute, against 20 to 40 in the source, chosen to keep crafting's clock.

The hands stay at least 40 mm from the needle, as the gear spec requires.

**Cancel.** Movement input, a jump, a hit, lost focus, a closed door, lost power, lost permission or missing stock before the last contact ends the job through crafting. Crafting's `fault` tests these on every update, so the job ends at the next update. The needle stops up within one stitch, 0.10 s on electric machines and 0.33 s on iron. The pinned panels vanish and the original cloth, notions and pattern are back in their places. The player can move on the first frame of the input.

**Miss.** If the needle is more than 0.020 m from the work point at contact, crafting ends the job without loss.

**Failure.** On a failed draw at the last contact, a loop of thread bunches under the cloth for 0.40 s, chosen so it can be read before the player leaves. The thread card is gone and everything else is back.

**Result.** The finished piece lies folded on the output place at the last contact. Crafting's "Pick up" offer appears after recovery.

### Sitting

A person at a machine should sit. The activity service refuses `work` while seated, and crafting's player is ready only while standing idle. Milestone 2 adds a seat to the station. Extend `player-activity-state` so `work` is allowed while seated when the context has `seated: true` and the station names that seat. Extend crafting's `ready` and its movement interrupt with the same exception. In `src/main.ts` E offers Stand to anybody seated, so crafting's offer must also outrank Stand while the player sits at that station's own seat with a job available. During the job E does nothing, and a movement key or jump stands the player up and cancels. With no job available E stands as it does today. A job starts only after the person has settled in the seat. In Milestone 1 the player works standing. Hand sewing may be done standing or seated.

### How the seams look by grade

The grade is visible in the stitching and never changes the shape of the garment. These amounts are chosen so that rough can be told from fine at 1.5 m and cannot at 10 m.

|Grade|Seam wander, mm|Loose thread ends|Stitch length variation|
|---|---:|---:|---:|
|rough|3.0|3|±30%|
|standard|1.0|1|±10%|
|fine|0.3|0|±2%|

Derive the pattern of wander from the unit ID, so a garment looks the same after reload. Pass quality ÷ 100 to clothing-wear-dirt-and-wetness for how fast a garment ages. No textile use lowers crafting's use counter.

### Wearing and carrying

A worn result goes through the clothing layer system. Register one pattern revision for each of the 21 wearable results, with the layer in the table. When the player equips a unit, call `prepareChange` and `commitChange`. This item never moves a garment onto a body itself, never hides an outfit and never resizes a wearer.

- `cloth-face-mask`, `sheet-ghost` and `animal-suit` cover the face and carry the flag `mask: true`. `knit-neck-tube` covers it only while pulled up. Its two states change through an E offer under the "Take off bag" rule below, because the use input reaches only a unit held and selected.
- `bandana` and `knit-beanie` use headwear, so one replaces the other.
- `plain-cape`, `sheet-ghost` and `wizard-robe` are loose cloth over what is already worn. `animal-suit` reserves the torso, arms and legs of the outer layer.

Bags use Inventory's own sockets and bins, so they work before clothing exists. Crafting's `collect` puts a finished piece in a hand, and nothing in the game today moves a unit from a hand to a socket or loads a bag. Milestone 1 delivers this through the `carry` handler:

- Inventory's `dispatch` sends the use input only to the provider of the selected unit. With a sewn bag selected in the hand, it reaches `carry` and moves the bag to its free socket. If the socket is taken, the bag stays in the hand and a notice says so.
- With another loose item in the hand and a sewn bag on a socket, this item adds an E offer, "Put in bag", which moves the item to the bag's `main` bin. It is absent when the item does not fit.
- With both hands empty and a sewn bag worn, it adds an E offer, "Take off bag". Both offers rank below every other offer and appear only after the player has stood still for 1 s, chosen so that the prompt does not follow a walking player.

Each is one Inventory `move` transaction. Crafting refuses to start with `hands` while a hand holds anything the job does not use, so the player must wear or put down a bag before the next job.

|Bag|Full size, mm|Socket|Inside, mm|Limit, g|Items|
|---|---|---|---|---:|---:|
|`tote-bag`|380 × 350 × 110|shoulder|360 × 330 × 100|6,000|10|
|`drawstring-bag`|400 × 330 × 130|back|380 × 310 × 120|4,000|8|
|`zip-pouch`|220 × 140 × 45|none|210 × 130 × 40|800|6|
|`tool-roll`|330 × 90 × 60|none|320 × 80 × 50|3,000|8|
|`crossbody-bag`|260 × 200 × 80|shoulder|240 × 180 × 70|3,000|6|
|`daypack`|450 × 300 × 180|back|400 × 260 × 150|10,000|12|

Inventory stores one size for a unit and does not grow it with its contents. Register the full size even for an empty bag, and draw an empty bag folded.

The daypack copies the size and limits of Inventory's `pack` profile. The other values are chosen, and the crossbody stays below the existing satchel's 5,000 g. The satchels in the game today are carried in the `left` hand slot, although their profile names the shoulder socket. A satchel in the hand therefore blocks sewing. A tote and a satchel that is on the shoulder cannot share it.

`cushion-cover` goes over an existing cushion with E, takes a new colour and gives back the old cover. Until a furniture item offers a cushion to cover, it is a folded object the player can keep or give away.

### Repairs and patches

A repair changes an existing garment. It keeps the unit's ID, owner, dirt, pockets and history, and does not count among the 30 results.

|Repair|Closes|Difficulty|Uses|
|---|---|---:|---|
|Seam|one open seam segment|1|thread|
|Fastener|a broken final retention|2|thread and one of `buttons`, `zip`, `cord` or `elastic`, as the pattern names|
|Patch|one hole, or a seam with cloth missing|1|thread and one `mending-patches` unit|
|Emblem|covers any chosen free spot or hole on the front, back or sleeve|2|thread and one `emblem-patches` unit|

The clothing spec opens one seam for an impact from 4 J to under 8 J, and also breaks the final retention at 8 J and above. This item reads those records and never creates a tear. Offer the oldest open segment first, and let the player choose another where a screen exists. Each job repairs one segment.

A machine repair needs `machine-sew` 1. A hand repair needs `hand-sew` 1 and takes the same time. The garment must be off the body and in the player's hand or on the table. Crafting today refuses any held unit the job does not use and any stolen unit, so the target route must exempt the named target, and only that unit, from both rules. A worn garment is refused, because the needle would be at the skin.

At the last contact, success calls `repair(unit, revision, receipt, seams)` with crafting's job ID as the receipt. Failure loses the thread card and leaves the seam open. The patch, the fastener and the garment stay. A repaired seam holds the same 4 J and 8 J as before. Seam repairs show stitching of their grade, and patches show the chosen cloth.

A bag has one kind of damage here. An impact of 8 J or more at the strap removes the socket. The bag drops through the normal drop path with its contents inside and can still be carried by hand. A fastener repair with `webbing` restores the socket. The built damage-model reports no strap impact and no joules, so it needs a new `strapImpact {unit, joules, episode}` event. Until it has one, only the test control `strap(joules)` breaks a strap. Crafting must make both socket changes, because it is the unit's producer.

### How residents see it

Milestone 3 delivers `look` with its revision and mask flag only. Milestone 5 completes the **look** for the player: a list of points on the body with a short value. It is rebuilt when clothing or a bag changes, never each frame.

|Point|Detail class in perception|Value example|Furthest it can be read|
|---|---|---|---|
|`worn-torso`, `worn-legs`, `worn-head`, `worn-bag`|appearance|"blue cotton T-shirt"|20Q m|
|`worn-costume`|appearance|"ghost costume"|20Q m|
|`worn-tear`|appearance|"torn right sleeve"|20Q m|
|`craft-front`, `craft-back`|print|"fine", "rough" or "patched"|5Q m|

Q is perception's light, weather and glass factor from 0 to 1. At Q = 0 nothing in the table can be read. At Q = 0.5 the limits are 10 and 2.5 m, and at Q = 1 they are 20 and 5 m. A limit itself passes. Q comes from the room's baked light indoors and can be 0 there. The two print points face out from the chest and the back and need the viewer within 60° of that direction. Perception ignores direction for appearance points, so a resident behind the player reads `craft-back` and every appearance point, but not `craft-front`. That is 8 points. Each needs its own role, because perception rejects a sample with two equal roles. Values contain only what can be seen. They never name the maker, the price or the owner.

Perception's built `Actions.face` point never sets its existing `mask` flag. Set it there from the look, so a worn mask, ghost or animal suit stops face recognition at every distance. `following` uses the same point, so pursuers cannot name a masked player either. `Actions.prepare` samples only the torso, the face and the action, so today a witness account holds no clothes. Append the look's points to that sample and leave them out of `required`. Then a masked witness account still holds the clothing values.

Once a second of game time, while the player is on foot, probe the 8 nearest awake residents within 20 m. Perception has no call for the nearest residents. Take them from `crowd.selected`, change each numeric city ID with `residents.resolve('city', id)`, build the pose with the exported `observer` in `src/things/perception/actions.ts` and call `probe(pose, sample)`. Skip a body that does not resolve, because it has no account to write to. When the same resident reads the same feature in two probes in a row, make one decision. Two probes are chosen so that a passing glance is not enough. A resident makes at most one decision for one look on one game day.

|Order|Feature read|Chance of a remark|Kind|
|---:|---|---:|---|
|1|Open tear|30%|concern|
|2|Costume that suits an event today|60%|delight|
|3|Other costume|40%|surprise|
|4|Fine sewing|25%|praise|
|5|Patch|15%|approval|
|6|Rough sewing|15%|doubt|

Only the first matching row is used. The chances are chosen so that a costume is hard to ignore. Plain shop clothes with no tear, patch or handmade grade have no row. Draw with crafting's `draw(seed, resident, 'look/' + kind, day)`, where day is the game clock's `dayKey` (days since 1 January 1970, 20806 on 19 December 2026), and remark when the draw is below the chance. Crafting's own seed is private, so this item makes one random seed on a fresh save and saves it. At most one remark plays in a chosen 20 s. Residents who lose that slot do not queue.

The built events-calendar supplies today's events. `festival-dress` suits the series `event-oktoberfest-season`, `event-oktoberfest-festhallen` and `event-oktoberfest-parade`, read with `list`. `sheet-ghost`, `wizard-robe` and `animal-suit` suit `event-halloween`, which `calendar.signals(year)` already returns for 31 October. On any other day use row 3.

This item sends the decision to reactions-to-player as `{resident, kind, feature, minute}`. That item owns the words, the voice, the face and any change in how the resident treats the player. Until it has code, this item turns the resident's head to the player for 1.5 s and shows one line through `city.notify`, which stays for 4 s. `src/crowd.ts` has no general head hook. Its `greeting {id, time}` also waves, and heads already turn within 4.35 m. Add `attention {id, time}` beside it, with the head turn and no wave. The six lines, one per kind, go through the text catalogue. Do not write a relationship score, because the relationships code has no outcome for clothes. When a remark plays, `emit` one perception event with the look, this item as `owner`, a `serial` one above its last and a `time` not before perception's own. Every resident in perception's population who can see the player then remembers the outfit in their own account. Gossip carries only the station shove story, so the outfit does not spread between residents.

## States and edge cases

- **No clothing layer system yet.** It has a spec and no code. Bags, patches, covers and all stock still work. A wearable result can be made, carried folded, dropped and stored. Its Wear offer is absent and its label says "Folded T-shirt". Never attach a garment mesh to the old outfits as a stopgap. `src/eng-hoodie.ts`, `optical-frames.ts` and the outfits in `src/people.ts` keep working unchanged.
- **No crafting materials yet.** This item registers its own cuts and notions, so it can start. When that item ships, its strips stay separate units. Two 200 mm strips never become a cut.
- **Missing dependencies at startup.** An ID without code in `requires` stops every feature and the map, and `ctx.get` throws for any ID that is not in `requires`. List only features that exist, and use a local adapter that reports "absent" for the others. When one ships, add its ID and replace its adapter in the same change.
- **This item fails.** An error thrown in `setup` stops every feature and the map, so catch asset, station and saved-data errors inside it and carry on without that part. An error thrown in `update` releases this item and every feature that requires it.
- **Power.** A powered tool without power is refused before the start, and stops the job at the next update without loss. An iron machine and a hand needle still work. An iron machine alone cannot serve a D = 3 route without a powered iron for `press`.
- **Broken needle.** The gear spec stops a home machine until the next game day. This item removes `machine-sew` from that station for the same time and leaves `hand-sew`.
- **Walls, glass and doors.** Crafting refuses work through a wall, floor, shut door or intact glass. Perception applies the same to residents. Clear glass passes 80% of the light, so Q is at most 0.80, and a print point behind it can be read to 4 m.
- **Another person at the machine.** One person uses a machine at a time. The second gets no offer.
- **Two bodies.** The sewer's hands, sleeves and chair may not pass through the table, the machine or another person. If the pose cannot reach without a crossing, the station gives no offer.
- **Full output place.** The job is refused before it starts. If the place fills during the job, crafting cancels at the last contact without loss.
- **Late asset load.** If the machine or the workpiece model is not ready within 8 s, use the plain folded cloth on the table and the machine without moving parts. A model that arrives during a job appears at the next group start.
- **Late clothing result.** If the player walks off while a garment is being fitted, the unit stays where it is. A late reply for an old revision does nothing.
- **Restart.** Crafting restores its own jobs. An attended job that was interrupted by closing the game has not committed, so the stock is intact. Finished units keep their IDs, colour, print, grade, seam repairs and patches.
- **Partial failure of a repair.** Crafting and clothing must both accept the same receipt. If clothing refuses, the thread and patch are not used. If the game closes between the two, replaying the receipt on load finishes the missing half once.
- **Stolen cloth or garments.** Crafting refuses stolen stock. A stolen garment can be repaired through the target exemption, and it stays stolen.
- **Garment too damaged.** If the garment has pieces missing beyond its pattern's seam map, repair is refused.
- **Children.** Residents under 8 get no needle or machine. Residents aged 8 to 12 sew by hand only with an adult in the room. Both follow the gear spec's rule for loose needles.
- **Clearing up.** Scraps are drawn only during a job and up to 60 s after it. They are not items.

## Interfaces

### This item exposes

```ts
type Kind = 'concern'|'delight'|'surprise'|'praise'|'approval'|'doubt'
interface Sewing {
  results(): readonly SewnResult[]              // the 30 rows, frozen
  station(spec: SewingStation): () => void      // registers with crafting, returns removal
  repairs(actor: string, unit: string): readonly Repair[]
  startRepair(actor: string, unit: string, segment: string, station: string): Receipt
  look(actor: string): Look | undefined         // revision, mask flag, points
  subscribe(fn: (e: SewingEvent) => void): () => void
}
```

Events are `turn`, `stitching`, `stopped`, `snarl`, `made`, `repaired`, `look` and `remark`. They are sent from this item's update after the owning service has committed. A listener that throws is logged and removed.

Save only what no other item saves, through `ctx.saved`, `save()` and `ctx.checkpoint`: the remark seed, the colour and print of each unit, the state of the neck tube and today's remark decisions. Limit remark rows to 512 at a chosen 48 bytes each, or 24,576 bytes, and drop the oldest first. Colour and print take a chosen 48 bytes for each unit. Delete a unit's row when Inventory retires the unit, and never drop the row of a living unit. The strap state is the unit's own `socket` in Inventory. Crafting, Inventory and Clothing save everything else.

### This item uses

- **crafting-system:** `registerMaterials`, `registerRecipes`, `registerStations`, `supply`, `start`, `cancel`, `collect` and `subscribe`.
- **clothing-layer-system (spec only, no code):** `registerPattern`, `prepareChange`, `commitChange`, `cancelChange`, `repair`, `outfitFor` and `observe`.
- **perception:** `probe`, `emit` and the `mask` flag.
- **resident-model, game-clock and economy:** `resolve`, `dayKey`, `registerPrices`, `quote` and `settle`.
- **hobby-and-sports-gear-home (spec only, no code):** machine records, `input`, `stop`, the `stitch` event and `replace(action, owner)`.
- **Others:** `inventory-and-ownership`, `player-activity-state`, `interaction-arbitration`, `audio-system`, `localized-text-system`, `held-props-and-grips` (one registered profile for each bag size) and `events-calendar`.
- **Not built, so use adapters:** `crafting-materials`, `reactions-to-player`, `daily-routine-planner` and `makerspace-equipment`.

### Shared changes this item needs

Crafting's built code does not yet do these things. Make each as a small change in `src/things/crafting-system/`, with the crafting checks still passing.

1. `actions` in `catalogue.ts` holds only `stir`. Add `carry`, `wear`, `cover` and `patch` in Milestone 1.
2. `use` in `index.ts` treats every product as a spoon and looks for a bowl. Add `registerUse(action, handler)` and keep `stir` as the first handler. Without this, using a tote shows the notice about a vessel. Milestone 1.
3. `Slot.retain` is checked and then ignored, and success retires every unit. Return retained units unchanged. Milestone 2.
4. A product has one mass. Add an optional `mass` to a route, so a denim shirt weighs 1,093 g and a cotton one 498 g. `made()`, `batch`, `checkEvidence` and `accepts` must all read the route's mass. Milestone 2.
5. Work while seated, as described above. Milestone 2.
6. Add a route with a target. On success it updates the target through its owner and issues no product. The evidence names the changed unit. `checkEvidence` requires `item` for the outcome `made`, and `accepts` allows only today's saved keys, so extend both and keep old saves valid. Exempt only the target from the `hands` and stolen rules. Milestone 4.
7. Inventory accepts a definition change only from a unit's producer. Add a crafting call that updates a sewn garment's `condition` for clothing, Milestone 3, and a sewn bag's `socket` when its strap breaks or is repaired, Milestone 4.

Shared changes outside crafting are:

- the seated exception in `player-activity-state` and the E order against Stand in `src/main.ts`, Milestone 2;
- the `strapImpact` event in `damage-model`, Milestone 4, optional as described above;
- the mask flag and the look points in `src/things/perception/actions.ts`, and `attention` in `src/crowd.ts`, Milestone 5;
- price rows and purchase offers at the craft store, Milestone 6.

### Existing behaviour and its future

|Now|After this item|
|---|---|
|Hobby gear: hold left click to sew a scenery strip|Holding still runs the machine as free practice on a scrap. The scenery pile of strips is removed through `replace`. Real work starts with E|
|Hobby gear: machine models in homes|That item keeps them. This item adds moving parts and stations|
|Rack faces "Fabric" and "Sewing" in `src/west-crafts-store.ts`|The racks stay. Goods on them can be bought from Milestone 6|
|Satchel in Inventory and purple hoodie fitting|Unchanged|

### Who depends on this

- hobby-knitting-sewing adds knitting and hobby progress. It uses the same garment units and stations.
- hobby-makerspace-crafts, home-workshops and campus-maker-spaces choose which rooms have stations. They call `station`.
- makerspace-equipment owns the machine models in makerspaces. An embroidery machine there can add a third route to `emblem-patches` as an unattended run of 30 s, crafting's time for D = 2, once crafting's machine runs are built.
- festival-and-party-costumes adds its own costumes and reads the visible tags of these five.
- reactions-to-player, resident-recognition-and-disguise and gaze-and-attention read `look` and the remark events.
- crafting-interface shows the list and the preview. Without it, crafting offers the first route the player can do.

## Coverage

|Part of the wish|Where|
|---|---|
|Sewing machines|Electric, iron, workshop and industrial machines and sergers, Milestones 1, 2 and 6|
|Fabric and patterns|9 cloths, 8 notions and 11 pattern envelopes, Milestones 1 and 2|
|Clothes|15 results: every `wear` row except the five costumes and the face mask|
|Costumes|Cape, ghost, wizard robe, festival dress and animal suit|
|Bags|Tote, drawstring bag, pouch, tool roll, crossbody and daypack|
|Patches|Mending and emblem patches|
|Repairs|Four kinds, Milestone 4|
|At home and in makerspaces|Milestone 6|
|Worn, and changes how residents see them|Milestones 3 and 5|

The rest of the 30 are the face mask and the cushion cover.

**Homes.** The gear spec draws a machine for a household with an adult when `hash(householdId, 'sewing') % 100` is below 12. On `public/assets/population.json` the game's hash gives 119 of 1,000 households, 28 of them with the iron machine, as in that spec. Add a hand kit to every household with an adult when `hash(householdId, 'sewing-kit') % 100` is below 60, a chosen share. That gives 588 kits. Every household with a machine also gets a kit, so 637 households can sew. Only households h0001 and h0002 have a home on the map today, and neither draws a machine or a kit (kit values 62 and 85). Keep the other records until the housing items place those homes.

**Makerspaces.** Kwartzlab gets two workshop machines, one serger, one rotary cutting table, one household iron and one steam press when its building has an interior. The numbers are chosen, and the game has no building ID for it today. Any other room gets a `sewing-bench` only when makerspace-equipment puts a sewing machine in it, and the closed ENV Makerspace gets none. If no Kwartzlab interior exists when Milestone 6 starts, keep a deferred record under its address, 145 Bedford Road, Kitchener, second floor, and replace the address with the building ID once the map has one.

**Shops.** The craft store at Westmount Place, building 225058919, sells the four materials-spec cloths, fleece, all notions and all patterns from its Fabric and Sewing racks. Today those racks are labelled scenery with no goods. Milestone 6 adds price rows for them with `registerPrices`, using `tax: 'ordinary'` (13%), and a purchase offer at each rack that ends in one `settle`. `tests/west-crafts.test.mjs` expects exactly 12 seat actions and 3 `inspect` choices in the store, so do not make the offers `inspect` points. Rare cloths come from tailors, second-hand shops, makerspace leftovers and dismantled garments, through the material sources of crafting-materials.

**Residents.** A resident with a machine or a kit can sew and repair with the same jobs. A resident repairs one open seam at home in their free time when daily-routine-planner offers the slot. That planner has no code today, so until it ships only the test control `residentRepair` starts one. Off screen, apply the result once without drawing it.

## Art direction

The look is a real home craft table with matte cloth, visible weave, steel pins and a slightly worn machine. Machines carry no brand or logo. The iron machine is black enamel with plain gold lines. The reference asset for finish and scale is the gear spec's `sewing-machine`, 413 × 169 × 310 mm.

Sources go in `tools/things/sewing-and-textiles/` and exports in `public/assets/things/sewing-and-textiles/`. If the gear item has no machine model when Milestone 1 starts, build one to that spec's size and 1,500 triangles here. Delete it when that item ships its own. The same rule applies to the serger and makerspace-equipment. The serger is 298 × 279 × 335 mm.

**Models.**

|Object|Full, triangles|Middle|Far|Colour draw calls|
|---|---:|---:|---:|---:|
|Machine or serger|1,500|600|200|1|
|Moving needle bar, foot and hand wheel|400|120|0|1|
|Workpiece in progress|2,400|800|200|2|
|Folded garment or cut|2,000|500|100|1|
|Worn or standing bag|4,000|1,200|300|2|
|Kit: tin, shears, pins, thread|1,200|400|100|1|

Worn garments use the clothing spec's budget of 48,000, 16,000 and 4,000 triangles for the whole dressed person. This item may not raise it.

The worst planned view is a full makerspace at full detail: 6 machines, 6 workpieces, 12 folded pieces, 2 worn bags and 2 kits. That is 11,400 + 14,400 + 24,000 + 8,000 + 2,400 = 60,200 triangles. It is 2.2% of the 2,694,867 triangles measured in the library view. Draw calls are 12 + 12 + 12 + 4 + 2 = 42. Cap this item at a chosen 48 colour calls and 48 shadow calls. Only the library figure is measured.

**Textures.** Use BC7 with mipmaps where the device has it and ASTC 4 × 4 otherwise. Both use one byte a pixel. One 1,024² set of colour, normal and packed roughness for tools is 3 × 1.33 = 4.0 MB. Nine weave sets of 512² with a normal and a packed map are 9 × 2 × 0.333 = 6.0 MB. One 1,024² set of two maps for seams, thread and patches is 2.67 MB. The total is 12.67 MB of GPU memory. Tint cloth in the shader, so colours add no textures.

**Materials.** Use the clothing spec's roughness of 0.84 for knit, 0.78 for denim and 0.76 for canvas. Chosen values for the rest are cotton 0.82, fleece 0.90, ripstop 0.45, brocade 0.55, wool 0.92 and fur 0.95. Weave must repeat at its real size, with about 20 threads per centimetre in cotton.

**Seams.** A seam is a thin raised strip with real stitches in the normal map, and a colour line of thread. Take the wander, loose ends and stitch variation from the grade table. Seams follow the pattern's seam map. A patch has an edge 1 mm thick.

**Motion.** The needle bar moves a chosen 30 mm up and down. At 60 frames a second there are 6 frames for each stitch, or 4 on the serger, so the needle can be drawn directly. Below 30 frames a second draw a blurred needle and keep the stitch count correct. Hands guide the cloth from both sides. The head bends towards the needle and dips slightly during sewing, as in the clip.

**Sound.** Make an electric machine with a motor tone and 10 needle beats a second, an iron machine with 3 clacks a second, a serger, pulled thread, shears, a presser foot, steam and a thread snarl. Loops start and stop at needle times, with an 80 ms release. At most 3 machines are heard at once. The audio system has no fabric or tool source, so register each asset as a positioned source within the shared 48 voices.

**Level of detail.** Change models by projected error. A reduced model may differ by at most 0.5 pixel at the real screen size. At 540 pixels high and a vertical field of 69.902°, one metre at 1 m covers 270 ÷ tan(34.951°) = 386.3 pixels, so a 4 mm error reaches 0.5 pixel at 3.09 m. At 2,160 pixels high it is 12.36 m.

## Milestones

```json
[
  {
    "title": "Sew a tote bag by machine or by hand and carry it",
    "goal": "Register cotton cuts, webbing, thread, one machine station and one kit. Play the timed cloth turns, stitching, failure and cancel, then put the finished tote on the shoulder and load it."
  },
  {
    "title": "Complete the 30 results, patterns and workshop tools",
    "goal": "Add every cloth, notion, route and pattern envelope with returned patterns and route masses. Add the serger, press, iron machine and workshop levels, and let the player work seated."
  },
  {
    "title": "Wear sewn clothes and costumes",
    "goal": "Register every wearable result with the clothing layer system. Dress and undress the player in each one, with masks, loose costumes, seams by grade and correct refusal when something does not fit."
  },
  {
    "title": "Repair seams and add patches to existing garments",
    "goal": "Add crafting jobs that change an existing unit. Close torn seams, replace fasteners and sew on patches while keeping the garment's identity, dirt, owner and history across a reload."
  },
  {
    "title": "Let residents notice what the player sewed",
    "goal": "Publish visible clothing, costume, tear and workmanship points. Hide masked faces from witnesses, make limited remarks from what each resident can really see and leave the outfit in their memory."
  },
  {
    "title": "Place sewing in homes, makerspaces and shops in both cities",
    "goal": "Connect every household machine and kit, makerspace bench and fabric rack, with resident use, deferred places and saved records. Finish level of detail, memory and frame time on the final map."
  }
]
```

## Acceptance checks

I worked these out from the code and the data. I did not run any of them.

### Shared start P

Milestone 1 delivers `node tools/things/sewing-and-textiles/check.mjs N OUT`, where N is the check number. It copies `tools/things/crafting-system/check.mjs`, which is its own runner and not the capture harness. Run on Ralph in a fresh muted Chrome with Metal, 960 × 540 CSS pixels, scale 1, `?qa`, empty storage and seed 12345. Like that file, set the page clock with `page.clock.setFixedTime(1797699600000)`, 19 December 2026 at noon in Toronto, store sky minute 720 and call `walk.clockQA.pin(t, 'Clear')`. Replacing `Date.now` alone does not set the game's date. A capture harness case also needs `registerCapture('sewing-and-textiles', ...)`, `when: '2026-12-19T12:00:00-05:00'` and `seed: 12345`.

Place the player with `walk.go(-22.71, 39.35, 1.54, 0.14)` on level 2 of the Dana Porter Library, floor 6.788 m, at 22.71 m west and 39.35 m south. The camera follows at yaw 1.54 and pitch 0.14 with a vertical field of 69.902°. The wide camera is at (−19.7, 9.2, 37.9) and looks at (−24.45, 8.15, 38.69) with a field of 76°. The crafting spec measured both views. The test station stands at (−23.51, 6.788, 39.35), 0.80 m west of the player, with its work point 1.10 m above the floor. Freeze residents, and allow no others near unless a check adds them. Every check saves the normal and the wide picture at its start and end. Milestone 1 delivers the test controls `seed`, `select`, `press`, `to(ms)`, `needle`, `power`, `force` and `trace`, for loopback `?qa` only. Milestone 4 adds `tear(joules)`, `strap(joules)` and `target`. Milestone 5 adds `observers`, `scene`, `event`, `theft` and `remark`. Milestone 6 adds `residentRepair`. A reload removes the test station and stock, so each check stages them again after one.

clothing-layer-system has no code today. It is a listed dependency, so it must ship before checks 10 to 18 can run.

For checks 16 to 18, `observers` supplies test poses, not bodies, because the help desk stands 4 to 5 m in front of P and 20 m ahead is outside the building. It uses real residents, the first eight people in `population.json` who are 18 or over and not absent, each with a numeric city ID. It replaces the nearest-residents list and calls perception's public `setPopulation`. `scene` registers a later perception scene with the chosen light and only the walls the check names. Both restore the game's own providers afterwards.

1. Milestone 1, normal view at P. Give one cotton cut of one half-metre at 105 g, one webbing at 45 g and one thread at 5 g, 155 g in total. Press E at 0 s with the machine route. The label says 2.4 s, rough and 10% risk. Expect the cloth to turn from 0 to 0.30 s, the needle to run from 0.30 to 2.30 s, contacts at 0.50, 1.10, 1.70 and 2.30 s and 20 stitches over 50 mm. The first draw for this player is 52. It is not below 10, so the tote is made at 2.30 s with quality 45. It weighs 134 g and the recorded waste is 155 − 134 = 21 g. Practice goes from 0 to 2 points. At 2.40 s press E to pick it up, then press the use input to put it on the shoulder. Put a 500 g fixture item in the hand, stand still for 1 s and press E on "Put in bag". The item is in the bag's `main` bin and the strap touches the shoulder.
2. Milestone 1 at P with the kit in place of the machine. Use the same stock. Press E once and hold it for 3 s. Expect exactly one job, 4 stitches with pulls at 0.50, 1.10, 1.70 and 2.30 s and 3 mm between stitches. The result is the same 134 g tote with quality 45. No machine sound plays.
3. Milestone 1, edge cases at P. In separate runs, press forward at 2.29 s, cut the power at 1.00 s, put the needle 0.021 m off at 0.50 s, close a wall between the player and the station before the press, and take the webbing away before the press. The first three end at the next update with no tote, all 155 g back, 0 practice points and the needle up within 0.10 s. The last two make no offer. Put the needle 0.020 m off and the job completes. With forward pressed at 2.31 s the tote stays made.
4. Milestone 1 at P. Force the draw to 9 and complete a machine job. Since 9 is below 10, it fails at 2.30 s. The thread card of 5 g is lost. The 105 g cut and 45 g webbing stay. Practice rises by 1. The snarl shows from 2.30 to 2.70 s. Repeat with a forced draw of 10 and expect a tote.
5. Milestone 1, wide view at P. Record the wide camera from 0 to 2.40 s of check 1. The player, the table and the lifts are visible, the hands stay on the cloth and at least 40 mm from the needle, and nothing passes through the table. Finish check 1, save, reload, stage the station again and find the same bag ID, colour, contents and practice.
6. Milestone 2 at P. Audit `results()`. Require 30 rows, 12 + 7 + 5 + 4 + 2 by difficulty, 60 routes, no two routes of a result with equal tools and slots, 18 rows with two common routes, 6 with one common route and 6 with none. Recompute every finished mass with the 85% rule. For example the tailored jacket is floor(0.85 × 5 × 350) + 12 + 2 × 40 = 1,579 g. Crafting's own checker accepts them all. Make each route once with forced success. No unit is made or lost beyond the record.
7. Milestone 2 at P, normal view. Set 0 points and give a work-shirt pattern, 5 half-metres of denim in cuts of 4 and 1, buttons, interfacing and thread. The denim is 980 + 245 = 1,225 g and all consumed stock is 1,225 + 12 + 40 + 5 = 1,282 g. Sit and press E. Expect 16 strokes, 9.60 s, turns at 0, 2.40, 4.80 and 7.20 s, 83 stitches, 30% risk and quality 35. Force success. The shirt weighs 1,093 g, the waste is 189 g and the same pattern unit is back. Force failure in a second run. Only 5 g of thread is lost. In a third run stand up at 4.00 s and lose nothing.
8. Milestone 2 at P, edge case. At a home machine offer the rain-jacket stock and pattern. It is refused, because the route needs `machine-sew` 2. At the test workshop with 100 practice points and spare level 0, the job takes 19.20 s with risk max(0, 40 − 40) = 0% and quality 50 + 50 − 20 = 80, fine. Turn the power off and an iron machine still sews a tote. It makes 6 stitches in 2.40 s.
9. Milestone 2, wide view at P. Show the workshop table with a serger, a workshop machine and one finished piece of each of the 30 results, folded in six groups of five. Each group fits on the test table without crossing. A reviewer can name the cloth type of each piece from its surface.
10. Milestone 3, normal view on the clothing court at 17.65 m east and 66.70 m south, ground 5.6905 m, 6 October 2026 at 17:00 UTC, Clear, yaw 2.45 and pitch 0.38. Use the clothing spec's test setup in checks 10 to 12: 1440 × 900 pixels, a 55° field, random seed 37 and sky minute 780. Give a T-shirt from check 6. Choose Wear. Clothing accepts one change, the unit moves from the hand to the body once and the old top goes to its chosen destination. Walk 10 m, turn, sit and jump. No skin or lower layer shows through and the seams move with the body. Take it off and find the same unit ID.
11. Milestone 3, wide view on the court from (23, 10, 62) looking at (16, 6.5, 68). Wear the ghost, wizard robe, plain cape, festival dress and animal suit in turn over the starting clothes. Each is recognizable in the wide picture. `look` has `mask: true` for the ghost and the animal suit and false for the other three. Shoes stay visible and planted.
12. Milestone 3, edge case on the court. Make clothing refuse the fit once, then delay it until the player has walked 5 m away. Both times the garment stays in the hand, the old outfit stays on and no unit is copied. Stage a fixture satchel on the shoulder socket, because the game's own satchels are held in the left hand. Try to wear a tote. Inventory refuses it and moves neither.
13. Milestone 4, normal view at P. Give a T-shirt in the hand, with one seam opened by `tear(5)`, which passes 5 J of test evidence to clothing's `damage`, and one thread card. Press E on the seam repair. At 2.30 s the seam closes. The unit ID, dirt, owner and mass are unchanged, the revision rises by 1 and no product is issued. Apply 3.9 J and nothing opens. Apply 4.0 J and one seam opens.
14. Milestone 4 at P, edge cases. Send the same repair receipt twice and see one change. Close the game after crafting accepts and before clothing accepts, reload and find the seam closed once with one thread card used. Try to repair the shirt while it is worn, and with the garment marked stolen. The worn one is refused. The stolen one is repaired and still stolen. Force a failure and lose only 5 g. With a loaded tote on the shoulder, `strap(7.9)` changes nothing and `strap(8)` drops it with its contents. A webbing repair lets it be worn again.
15. Milestone 4, wide view at P. Add a mending patch over a hole at the elbow and an emblem on the back of a hooded pullover. Take 4 pictures from the front, back, left and right at 2 m. Each patch lies on the cloth without a gap over 1 mm, moves with the sleeve and is still there after a reload.
16. Milestone 5, normal view at P with `scene` light 1 and no walls. Dress the player in a fine T-shirt. Put the first observer directly in front of the player, facing the player, with its head point exactly 5.000 m from `craft-front`. It reads "fine". At 5.001 m it does not. It reads the T-shirt with its head 20.000 m from `worn-torso` and not at 20.001 m. Back at 5.000 m, probes at 0 and 1 s agree. Force the draw to 24, which is below 25, and one praise line plays at 1 s. Force 25 in a new run and nothing plays. In a third run, on the court of check 10, call `remark` on one resident in `crowd.selected` who stands 6 to 15 m away. The head turns towards the player for 1.5 s and the arm does not wave.
17. Milestone 5, wide view at P. Use `scene` light 1. Put 8 observer poses in an arc 4 m in front of the ghost costume, facing it, and force all draws to 0. All 8 decide at 1 s and one surprise remark plays. The other 7 lose the slot and do not queue, so no more remarks play for that look that day. All 8 accounts then contain "ghost costume". At 25 s, past the 20 s limit, set `event('event-halloween')` and change to the wizard robe. One delight remark plays at the second probe that agrees. The picture shows the player and the text line, and no observer bodies.
18. Milestone 5, edge cases at P. Use `scene` and one observer pose 4 m in front at light 1. In separate runs add a solid wall between them, set light to 0, and turn the observer 180 degrees. No point is read in any of them. With light at 0.5 the limits are 10 and 2.5 m. From 4 m behind, `craft-back` and the appearance points are read and `craft-front` is not. In plain clothes call `theft`, which commits `Actions.prepare('bag', target)` with a test target, with the observer 4 m in front. The returned witness list contains the observer's numeric city ID. Repeat with the cloth mask. The list does not contain the observer, and the account still names the clothes.
19. Milestone 6 in data. Run the household draw over `population.json`. Require 119 machines, 28 iron and 91 electric, 588 kits from the kit draw and 637 households that can sew. None is lost. Records without a home on the map are deferred with a reason.
20. Milestone 6, normal view. Start outside the craft store at Westmount Place, 419.47 m east and 1,027.06 m south, facing the door at 422.58 m east and 1,024.54 m south, at noon, Clear. Walk in to the aisle between the Fabric and Sewing racks, centred at 461.95 m east and 1,005.68 m south and 1.907 m wide. Buy one cotton cut, one webbing and one thread together with cash. The goods cost 640 cents, 13% tax is 83.2 and rounds to 83, and the total of 723 rounds to 725 cents in cash. Starting with $45.00 in cash, $37.75 is left. The three units are in the player's custody and come off the rack once.
21. Milestone 6, wide view and edge case at P. Stage the worst planned view of 6 machines, 6 workpieces, 12 folded pieces, 2 worn bags and 2 kits as fixtures without collision. Their fit beside the library furniture is unknown, so first adjust the layout in the wide view and record it. Compare full and reduced detail in pairs at each change distance, at 540 and 2,160 pixels high. Require no visible difference and at most 0.5 pixel of outline error. Set one makerspace to deferred and reload. No machine floats, and no offer appears there.
22. Milestone 6, performance at P with the same full view. After 10 s of warm-up record 60 s on Ralph with the item off and on, three times each in alternating order. The added median frame time is at most 0.5 ms and the 99th percentile at most 1.0 ms. This item draws at most 60,200 triangles, 48 colour calls and 48 shadow calls, and its textures use at most 12.67 MB. With 8 observers it makes at most 8 probes a second of at most 8 points, or 64 sight rays a second. Count lamp rays separately, which occur where a scene has no baked light. With nobody near and no job it makes no probes, no draws and no saves. The time limits are chosen and not timed. Record the item-off times first and report them beside the result.

## Out of scope

- Knitting, weaving, dyeing and quilting. hobby-knitting-sewing owns knitting.
- Drawing and fitting garments on bodies, causing tears, washing, wetness, dirt and warmth. The clothing items own these.
- The recipe screen, recipe teaching and classes. crafting-interface and recipe-discovery own these.
- The words, voices, faces and lasting opinions of residents. reactions-to-player, resident-dialogue and relationships own these.
- Machine and room models beyond the temporary ones named here. hobby-and-sports-gear-home and makerspace-equipment own them.
- Selling sewn goods, tailoring as a job, uniforms that open doors, leather, shoes and upholstery.
