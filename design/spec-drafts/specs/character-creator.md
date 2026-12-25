# Character creator

## Summary

A new life opens with a creator in the real Arts Quad. The player chooses a face, body, height, build, skin, hair, voice and starting clothes, and sees that person stand and walk on the actual path while the city carries on. Every choice comes from the generators that make the residents. Twelve presets and a randomise button make one press enough to start. Height moves the player's own camera, so a tall player sees over a crowd, and supplies the reach that the ledge item uses for higher catches. A background of new student, co-op student or local worker in Waterloo or Kitchener sets the starting home and belongings. Confirming hands over control on the spot, with no loading screen and no teleport.

## References

I read these web sources on 24 December 2026, or only a search result where the entry says so. I timed no footage, because this computer cannot play video, so every timing is chosen or inherited.

- [The Sims 4 creator notes](https://thesims4blogger.com/post/67874213242/platinumsimmers-create-a-sim-in-the-sims-4-as), read. Take the moving preview.
- [The Sims 4 creation guide](https://primagames.com/games/sims-4/guides/the-sims-4-eguide/make-a-new-you/creating-a-sim), search result only. Take its randomiser toggle per feature as one lock per section.
- [GTA Online character creation](https://gta-top.com/en/gta-online/character-creation), read. It has 11 facial features, each with three presets and a manual option. Take that pairing, but not its permanent choice of sex or its heritage pictures.
- [Dragon's Dogma 2 height guide](https://game8.co/games/Dragons-Dogma-2/archives/447021) and [character height page](https://dragonsdogma.fandom.com/wiki/Character_Height), search results only. Take the effect of height on reach, but no stamina, speed or carrying effect.
- [Red Dead Online protagonist](https://reddead.fandom.com/wiki/Red_Dead_Online_protagonist), search result only. Avoid its limit that body choice fixes height.
- [Xbox Accessibility Guideline 106](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/106), updated 2 December 2026, read. Narration should give every control's name, role, value and position, and announce slider changes.
- [UW first-year residence](https://uwaterloo.ca/campus-housing/first-year-transfer), read. First-year students are guaranteed a place, hence the new student's home.
- [UW move-in guide](https://uwaterloo.ca/campus-housing/movein-guide), read. Move-in is 3 to 6 September 2026. Take its school supplies, toiletries, bedding and electronics as belongings.
- [UW facts](https://uwaterloo.ca/about/facts), read, 2024/25. 77% of students are in co-op, hence its own background.
- [UW co-op sequences](https://uwaterloo.ca/future-students/co-op/study-work-sequences), read. The first work term falls between January of first year and second year, by program. The co-op student is therefore past the first residence year.
- [Waterloo 2021 census bulletin](https://www.waterloo.ca/media/qbgdm5ul/2021-census-report.pdf), named by the wishlist. Its text could not be extracted, so no number relies on it.
- Project sources: the specs linked under Interfaces, [third-person-camera](third-person-camera.md) and [ledge-grab-and-mantle](ledge-grab-and-mantle.md).

Two offline calculations used the map's static collision data, without people, vehicles or drawn surfaces. The later code trace could not repeat them, so milestone 1 must measure the quoted line and camera clearances again.

## Player experience

The Arts Quad is the first picture, with a person already standing in it. The panel reads "Who are you?" and one large button reads "Start here". A player who does not care presses it once and is walking.

A change shows at once on the person in the light of the quad. Dragging the height slider makes them grow against buildings and passers-by while the camera stays still. Pressing Walk sends them along the path and back, which shows the gait and the back of the hair. Dragging over the scene orbits the camera. Choosing Face brings the camera close and the person stands still. "Your view" switches to the ordinary game camera behind the person, to show how much a short or tall body sees.

Randomise makes a new person, except for locked sections, and Undo brings back the previous one. Background cards say in one sentence where the player lives and what is waiting there.

On "Start here", the panel closes, the camera moves behind the same person, and the keys work.

A good version feels like meeting someone outdoors. A bad version shows a mannequin in a grey room, swaps to a different-looking model at the start, freezes on each slider step, scales a body like a balloon, or offers a fake choice. Do not add a confirmation question, a name form, a tour or a forced animation.

## Behaviour and numbers

### When it opens

Read the storage before `CityState` and the feature host are created in `start()` in `src/main.ts`, because those owners write records during startup. Keep the result for this item. Apply the first matching row. Open the panel only after the host is ready and `start()` has made its `travel(0)` call, since that call would otherwise move the person.

| Condition | Result |
|---|---|
| The page has `?qa`, `?ion`, `?shift` or `#platform5` | Do not open and write nothing. With `?qa`, `creatorQA` or the added flag `&creator=first-run` can open it. The flag skips this row |
| The creator record has phase `complete` or `legacy` | Do not open |
| The creator record has phase `draft` or `committing` | Open, or finish the commit, as described under States |
| `waterloo.city.1`, `waterloo.households.v1`, `oak.care.1` or a life-scoped `waterloo.thing.1.*` record exists | Write phase `legacy` and do not open |
| None of these records exists, or storage cannot be read at all | Open |

Device records are not a life. Today they are the things `audio-mix-and-priorities`, `localized-text-system` and `subtitles-and-captions`. Keep their IDs in a list that a build test compares with the registered definitions. `waterloo.atmosphere.v1` (weather) is not a life either. An unreadable existing record counts as an existing life. An existing player keeps the orange student, cash and items until they choose a change in `wardrobe-and-appearance-screen` or start a new life through `title-screen`.

Milestones 1 to 4 have no way to issue a home or belongings, so until milestone 5 turns the first run on, only the QA routes open the creator or write its record.

Write phase `draft` before the panel appears, so that a reload reopens the creator although other owners have by then written records.

### Place, walk and light

Use `places[0]` in `src/hud.ts`, the present starting point. It is 57.8 m east and 58.1 m south, and the ground there is 5.207 m.

- The walking line has yaw 3.316 rad (chosen for a clear line; the place's own yaw is 1.438). Forward is `(−sin yaw, −cos yaw)`, which gives (+0.174, +0.985).
- The line is 12 m long (chosen, for 12 / 1.62 = 7.4 strides) and ends at (59.88, 69.92), where the ground is 5.093 m.
- The offline probe found this heading clear for 29.9 m for a column of radius 0.45 m and height 2.10 m.
- Walking uses the controller's normal 1.93 m/s, so each leg takes 12 / 1.93 = 6.22 s.
- At each end the controller makes its ordinary turn. Start the return leg when the facing is within 0.05 rad of the line (chosen, below a visible sidestep).

The real player controller walks the line under this item's activity token. `src/input.ts` has no scripted input today: a blocking panel makes `permits('move')` false and zeroes the keys, and `controls.synthetic` is a QA flag that skips walking. Add `controls.script`, either `{yaw, forward}` or null, accepted only from the token's holder. Apply it after the permission check and pass its yaw to `collect(seconds,input,yaw)` in place of the camera's. Falls, custody and lifts still clear the input afterwards. Draw the draft body at that controller's pose and hide the old body.

If the centre of a person or animal, or the surface of an object, is within 0.9 m ahead (chosen, about half a stride of warning), set `forward` to 0 and stand. The controller's response of 18 per second stops 1.93 m/s in about 1.93 / 18 = 0.11 m, so the gap ends near 0.79 m. `separateContacts` in `src/crowd.ts` already holds standing residents at 0.69 m between centres, so the rule must act before that push. Resume after the way has been clear for 0.5 s (chosen).

The city, clock and weather keep running. The panel already stops the player from starting a conversation, fight or arrest. A dog bite in `src/connections.ts` checks only whether the player is in a car, so add the creator's token to that test.

When the sun is below 0 degrees elevation, add one shadowless lamp at the preview camera's default direction and distance. It gives 40 lux at the framing centre (chosen, enough to read colour under the night exposure).

Use the existing `night-light-rendering` service, not a three.js light. Call `register('character-creator')` and `replace` one fixture of kind `spot`, gate `owner`, `halo:false`, `rangeM` 12, 4300 K (chosen, neutral between sun and street lamps), inner 18 and outer 24 (chosen half-angles in degrees, since the feet are 14.9 degrees from the axis). The service multiplies candela by an attenuation of (1 − (d / 12)⁴) / max(d², 0.25).

| Framing | Attenuation | Candela for 40 lux |
|---|---:|---:|
| Body, 4.32 m | 0.05269 | 759 |
| Body with the sheet, 9.60 m | 0.006406 | 6,244 |
| Face, 0.825 m | 1.4692 | 27.2 |
| Feet, 1.11 m | 0.8116 | 49.3 |

Each change repacks the light field, whose cost was not timed. Therefore switch the lamp on and off in one step, do not follow a dragged orbit, and `patch` it only on a framing change or when the person has moved 0.25 m (chosen). At 1.93 m/s that is 7.7 patches per second, to be measured in milestone 1. The lamp goes out with the panel through `dispose()`. Do not change the time of day.

### Preview camera

The preview uses its own camera with a 35 degree vertical field of view (chosen, for less facial distortion than the live camera's 55 degrees outdoors). Supply it through the `camera` override of `src/things/material-library/bridge.ts`, which `render()` in `src/main.ts` already reads. Level of detail, sky and crowd still follow `chase.camera`, so request L0 for the person directly. Clear the override on close, and whenever `lens.presentation.primary` is false, so that a capture harness camera is not replaced.

| Framing | Height shown | Centre above ground | Distance |
|---|---:|---:|---:|
| Body | 2.725 m | 1.1445 m | 2.725 / (2 tan 17.5°) = 4.32 m |
| Face | 0.52 m | barefoot eye height − 0.01 m, plus the sole | 0.52 / 0.6306 = 0.825 m |
| Feet | 0.70 m | 0.25 m | 0.70 / 0.6306 = 1.11 m |

The Body framing never depends on the chosen height. A 2.18 m person fills 80.0% of the frame height and a 1.30 m person 47.7%.

The camera sits at a fixed compass direction from the person, 130 degrees measured as `(sin, cos)` in (east, south). At the start this places it at (61.109, 55.323), with yaw 2.269. The person walks at 10 degrees on that measure, so the outbound leg shows a view 120 degrees from the front and the return leg one 60 degrees from it. While standing the person faces the camera with yaw −0.873.

In the offline probe the arm at 130 degrees was clear along the whole line for both 4.32 m and 9.60 m. Directions from 220 to 340 degrees shorten to as little as 1.48 m because of nearby objects. Use `phys.cameraLimit` for every orbit direction. If the arm falls below 2.2 m in Body framing, keep the last clear direction rather than cut through an object.

The framework makes everything outside a blocking panel `inert`, so the canvas receives no pointer events. Put the drag area inside the creator's own surface, over the free part of the scene. Dragging changes the orbit by 0.4 degrees per CSS pixel (chosen, so that 360 px gives 144 degrees). Limit vertical drag to −10 through 35 degrees. The mouse wheel or a two-finger pinch moves between Body and Face distance. Double-clicking restores the framing's default. Framing changes ease over 0.35 s (chosen).

The avatar's `visibility(distance)` rule in `src/people.ts` hides the body below 1.196 m. `src/life.ts` passes it the arm of `Chase`, not the distance of the camera that draws. A short `Chase` arm would therefore hide the person. Bypass the rule only while this preview camera draws.

"Your view" shows the live `Chase` camera at its default distance of 4.85 m, with the height rule below. Pressing it again returns to the preview camera.

### Panel

Use one `blocking` definition named `creator` in the ui-framework. Today that draws one centred panel of at most 390 px with a flat list, and ×, Escape, back and an opening phone all close it. Milestone 1 adds these options to `src/things/ui-framework/`, off by default: `dismissable:false`, which removes × and makes Escape, back and the phone leave the panel open; side and bottom docking; tabs with a remembered scroll position; a fixed footer; swatch and picture-card items; `press`, `release` and `cancel` events for a range; and Ctrl+Z and Ctrl+Shift+Z, which its key filter now stops. Range commands must not return a promise, because a pending one drops further input.

- When the viewport is at least as wide as it is tall, dock the panel at the right. Its width is min(390 px, 55% of the width). This is 390 px at 960 × 540 and 264 px at 480 × 320.
- Otherwise use a bottom sheet 55% of the height. At 320 × 480 that is 264 px and leaves 216 px for the person.
- Centre the person in the free area with a projection offset.
- With the sheet, multiply the distance by viewport height / free height. At 55% this is 4.32 / 0.45 = 9.60 m, so the whole person still fits.
- Keep "Start here", Randomise, Undo and Redo in the footer.
- Use the framework's colours, Inter type, 44 px targets and 3 px focus outline.

The tabs are Presets, Body, Face, Skin, Hair, Clothes, Voice and Background, in that order. Face, Skin and Hair use Face framing, and the others Body framing. A Shoes button in Clothes shows the Feet framing. The Walk toggle changes to Body framing, and choosing Face framing stops the walk.

Keys and touch follow the framework. Escape returns to the Presets tab. W toggles Walk through the item's `binding:'KeyW'`, but only when the focus is outside a text or range control.

### Choices

| Section | Controls | Range and source |
|---|---|---|
| Body | Height | 130 to 218 cm in 1 cm steps. Also show feet and inches |
| Body | Waist | 55 to 160 cm in 1 cm steps |
| Body | Build | Slight −0.8, narrow −0.4, medium 0, broad 0.4 and full 0.8 on the generator's frame channel |
| Body | Muscle, legs, arms, depth | −1 to 1 in steps of 0.05 |
| Body | Shape 1 or Shape 2 | Selects the body generator's F or M reference curve. Show pictures, not a sex label |
| Body | Age | 18 to 64 years in 1 year steps |
| Face | 17 face-generator channels | −1 to 1 in steps of 0.05 |
| Face | Asymmetry, freckles, moles, scar | The generator's accepted values |
| Skin | Depth and undertone | 10 × 3 = 30 swatches |
| Skin | Eyes | Six irises: #35211A, #65402A, #916538, #777049, #587973 and #577690 |
| Hair | Style, fit and texture | 16 families × 4 builds × 4 textures = 256, plus buzz, bald and balding fits |
| Hair | Facial hair, pigment, dye and grey | The generator's accepted values |
| Clothes | Style, palette and worn set | 8 styles × 20 palettes = 160 collections |
| Voice | Voice key | The 144 adult rows in voice-pipeline's `table` |

Name the generator's face channels in ordinary words: cheek fullness, jaw width, chin height, chin projection, cheekbones, eyelids, eye tilt, eyelid fold, brow arch, brow height, nose bridge, nostril width, nose tip, nose length, mouth width, lip fullness and ear projection. If a generator's range differs from this table when it lands, use the range that its preview function returns.

Shape 1 and Shape 2 change only the body and never limit another section. Do not ask for or infer sex, gender, race or ethnicity.

The minimum age is 18 (chosen, so that every player is an adult). The maximum is 64 because the wardrobe generator's adult recipe ends there. The body generator's adult controls begin at 20, so for ages 18 and 19 use its age-20 input and pass the true age to the face, clothes and saved facts.

Clothes use the wardrobe generator's opening recipe with means band 2, so b = 1 and there are 25 + 2 × 1 = 27 pieces. No job is assigned yet, so there are no role pieces. The player chooses a style, a palette and which of the 27 are worn. The rest go home. The preview may never show any other piece.

The voice list has nine groups of 16, since 9 × 16 = 144. Label the groups Local, Mandarin, Arabic, Hindi, Spanish, Punjabi, Serbian, Romanian and French accent. Number the voices in each group and show their style. Until voice-pipeline has an accepted take for a key, disable its Listen button with "No recording of this voice yet" and still save the choice. The shipped index has no takes, so every button starts disabled. That service accepts only the `resident` and `service` namespaces, and an unknown consumer throws. voice-pipeline must therefore add a `character-creator` consumer, in the player namespace its spec promises, that previews one key and reports whether it has a take. Until then call nothing. With a take, Listen plays one neutral effort or greeting of at most 3 s (chosen). Pressing it again restarts it.

### Height and build in play

Let H be barefoot height in metres and D = H − 1.74. The present student is 1.74 m, so every camera rule gives today's value when D is 0. The four catch rows use the limits of the ledge-grab-and-mantle spec, which is not built. Today `Walker.grab` in `src/physics.ts` and `src/things/jump-and-landing/flight.ts` catch up to 1.84 m, or 0.975 + 1.84 = 2.815 m from a standing jump, at every height.

| Result in metres | Rule | H 1.30 | H 1.74 | H 2.18 |
|---|---|---:|---:|---:|
| Barefoot eye height | 0.935 H | 1.2155 | 1.6269 | 2.0383 |
| Overhead reach | 1.255 H | 1.6315 | 2.1837 | 2.7359 |
| Camera change | 0.935 D | −0.4114 | 0 | +0.4114 |
| Present `Chase` focus above the feet | 1.38 + 0.935 D | 0.9686 | 1.3800 | 1.7914 |
| third-person-camera reference | 1.60 + 0.935 D | 1.1886 | 1.6000 | 2.0114 |
| Highest catch while rising | 2.30 + 1.255 D | 1.7478 | 2.3000 | 2.8522 |
| Highest catch falling at 2.0 m/s or faster | 2.10 + 1.255 D | 1.5478 | 2.1000 | 2.6522 |
| Catch from a standing jump | rising limit + 0.975 | 2.7228 | 3.2750 | 3.8272 |
| Catch from a sprint jump | rising limit + 1.264 | 3.0118 | 3.5640 | 4.1162 |

This item adds the camera change to the present `Chase` in `src/camera.ts`. Its `height` field is unused. Add `rise` to every height measured from the body: the `1.38` collision focus, the `1.374` focus, the look-at height `aim` and the framed `1.075`. Raising all four keeps the pitch the same at every height. Leave the fall view's `focusY − 1.38` unraised. `rise` is an input with a default of 0. It changes only on commit, on load and while "Your view" is shown. Keep the seated term, the shoulder orbit and the collision arm. While seated, multiply `rise` by 0.52 (chosen, near the seated share of stature). While swimming use 0, because the water sets that view. third-person-camera takes over the same number when it replaces `Chase`.

ledge-grab-and-mantle owns catching. It adds `playerStature().catchRise`, which is 1.255 D, to its two limits and to its 2.10 m for planting the feet. It must also raise its lip search from 3.60 m to at least 4.12 m to cover the tallest sprint jump. Until it does so, every height catches at today's 1.84 m.

Under the height slider show "Eye height 1.63 m" and "Reaches 2.18 m", from the preview body's returned values. Add "Can catch a 3.27 m ledge from a standing jump" only when the ledge owner reports support for height. Round catches down to 0.01 m.

Build and waist change silhouette, garment fit, seating contact and the contact shadow. Neither they nor height change speed, jump rise, stamina, strength, damage, prices or how residents treat the player. The collision capsule stays at 1.74 m and radius 0.29 m until player-controller accepts a new one, so a tall player never becomes stuck in a doorway.

### Presets

Ship the following 12 people (chosen). They cover all 10 skin depths, all five builds, both shapes and all eight clothing styles. The first is shown on opening. Each face uses the generator's ordinary draw with seed 100 plus the preset number. Label them by number and a short visual description, never by a name or origin.

| No. | Shape | Age | H, waist cm | Build | Depth, undertone, iris | Hair family, texture | Style |
|---:|---|---:|---|---|---|---|---|
| 1 | 2 | 19 | 174, 82 | Medium | 5, neutral, 1 | Crop, straight | Casual |
| 2 | 1 | 20 | 163, 74 | Narrow | 2, warm, 1 | Braids, coily | Street |
| 3 | 1 | 22 | 157, 70 | Slight | 6, neutral, 1 | Bob, straight | Classic |
| 4 | 2 | 24 | 188, 94 | Broad | 0, neutral, 1 | Fade, coily | Athletic |
| 5 | 1 | 31 | 171, 98 | Full | 8, cool, 5 | Loose, wavy | Thrift |
| 6 | 2 | 28 | 166, 78 | Narrow | 4, warm, 2 | Part, wavy | Tailored |
| 7 | 2 | 46 | 178, 112 | Full | 9, cool, 6 | Buzz 6 mm, straight | Workwear |
| 8 | 1 | 38 | 178, 80 | Broad | 3, neutral, 1 | Bun, curly | Outdoors |
| 9 | 2 | 57 | 169, 92 | Medium | 7, warm, 4 | Balding, straight | Classic |
| 10 | 1 | 63 | 152, 86 | Medium | 1, warm, 1 | Twists, coily | Casual |
| 11 | 2 | 21 | 203, 90 | Slight | 6, cool, 3 | Locs, wavy | Street |
| 12 | 1 | 26 | 142, 72 | Broad | 4, neutral, 2 | Pony, curly | Athletic |

If a generator rejects any row, the build test fails and names the field. Change that row by the smallest accepted step and record it in the manifest. Depth is the skin item's anchor number, from 0 (deepest) to 9 (lightest). Irises count from 1 in the order under Choices. Draw every field that the table omits, such as hair pigment, palette, worn pieces and voice, from the same seed through its creator channel, and freeze the result in the preset manifest.

Show the presets as three columns of 112 px cards with two 11 px gaps, which is 336 + 22 = 358 px, or the 390 px panel less 32 px of padding. In a narrower panel use two columns. Each card's portrait is a 224 × 280 image rendered by the item's tool.

A preset replaces the unlocked sections and leaves Background unchanged.

### Randomise, locks and undo

Randomise takes one unsigned 32-bit seed from `crypto.getRandomValues`. Derive a separate seed for each channel with the generators' own hashing rule, using the channel names `creator/body`, `creator/face`, `creator/skin`, `creator/hair`, `creator/clothes` and `creator/voice`. A lock on one section therefore never changes the result of another.

- Body picks Shape 1 or 2 with probability 0.5 each, then uses the body generator's ordinary draw of height, waist and controls for that age.
- Age is uniform in whole years. The ranges are 18 to 20 for a new student, 19 to 24 for a co-op student and 19 to 64 for a local worker (all chosen).
- Face, skin and hair use their generators' ordinary resident draws.
- Style is uniform over 8, palette over 20 and voice over 144.
- Randomise never changes Background.

All sections start unlocked. If a new value does not fit a locked one, such as a hair envelope and a hat, redraw the unlocked section for up to 16 attempts (chosen). After that keep its previous value and show "Kept your hair because the new style did not fit".

Undo holds the last 20 accepted drafts (chosen). One slider drag, preset or Randomise is one entry. Changing a lock, tab or camera adds none. Redo is cleared by the next edit. Ctrl+Z and Ctrl+Shift+Z work.

### Timing of an edit

| Event | Rule |
|---|---|
| Press on a slider or card | Focus and value show in the next frame |
| Drag | Apply facial targets, colour and simple body targets every frame when already loaded |
| Drag needing a new fit | Request it after 0.12 s without a new value (chosen). Keep the last complete person visible |
| Release | Request the final fit at once and add one undo entry |
| Fit ready | Swap body, head, hair and clothes together in one frame |
| Fit takes over 0.5 s | Show the framework's small busy mark on the control (chosen) |
| Pointer cancelled or window loses focus | Return to the value at the press |
| Second edit while the first loads | Abort the first request. A late result is released and never shown |

Only the latest value is kept. Release unshown handles within one frame of being replaced.

### Backgrounds

| Background | Home requested from housing-registry | Default age | Belongings besides the 27 pieces |
|---|---|---:|---|
| New student | One bed in a first-year UW residence | 18 | Laptop, two notebooks, pen set, bedding set, two towels, toiletries bag, laundry bag and desk lamp |
| Co-op student | One room in a shared Northdale student house | 20 | Laptop, notebook, work bag, lunch container, bedding set, two towels, toiletries bag, pot and one place setting |
| Local worker in Waterloo | One basement apartment in Waterloo | 29 | Work bag, lunch container, bedding set, two towels, toiletries bag, pot, pan, two place settings and small toolbox |
| Local worker in Kitchener | One basement apartment in Kitchener | 29 | The same as the worker in Waterloo |

Every player already owns a backpack, a phone and a wallet through `bindCity` in inventory-and-ownership. Do not issue second ones. The first list follows the UW move-in guide, and the others are chosen. The worker starts without a job, because the careers items own work.

Every background starts with the present $45.00, 4,500 cents, opened by the economy. The lease begins with the current month paid (chosen, so the first minute is not a debt). Later rent uses the housing owner's terms.

Choose the home by asking `available(filter)` for offerable spaces, sorting by key and taking index floor(u × count), where u, from 0 to below 1, is the draw for channel `creator/home`. The card names the building or street. A small Change button takes the next available home in key order and wraps at the end.

Pack a new student's belongings with `setPhase(bed,'boxes',receipt)`. residence-traditional-rooms reserves `boxes` for the move-in event. This start is that event, and onboarding-first-day must not send a second one. Other homes use their ordinary storage. The outfit, the existing backpack, phone and wallet, the work bag if listed and the door key are with the player at the start. The pack holds 12 items and 10 kg, so everything else goes to the home.

A background with no available home inside the loaded map is disabled, with the reason "No home for this background on the map yet". Kitchener starts this way, because every surveyed Kitchener home lies outside the present map. Enable it once the query returns a home. Never place a Kitchener worker in Waterloo.

Before housing-registry exists, enable the first three cards, state "Your address will be ready later", and save the wanted home without claiming one. The inventory owner keeps the 27 pieces. Hold the other home belongings in the start receipt and issue them when the home is assigned.

### Confirming

1. The press begins on "Start here". Nothing changes until release inside the button. Releasing outside cancels.
2. On release, freeze the draft, disable the controls and show busy. This is time 0.
3. Validate all sections, resolve the body's uniqueness through unlocked controls, and prepare the final body at full detail. A conflict returns to editing with the section named.
4. Save phase `committing` with the complete draft, home key, 27 garment keys, belongings, one start ID and the exact requests of step 5. The start ID is `start/` plus a random 128-bit life ID.
5. Commit the home, then the garments and belongings, and then the key and boxes. Both owners identify a request by its producer and serial, not by a text ID. Take each serial from the owner, and save the request before sending it. Send housing the background as its eligibility evidence.
6. Publish body, face, skin, hair, clothes and voice together in one frame, then set the camera rise.
7. Save phase `complete` and emit `created`.
8. Close the panel. Blend from the preview camera to `Chase` over 0.6 s (chosen). Accept movement from the first frame of the blend.

The person stays where they are on the line, with the facing they have. `Chase` starts behind them with pitch 0.084, today's value for this place. No input from the panel carries over into the game. `src/input.ts` already ignores key repeats and never sees a key pressed under the panel, so a held key must be released and pressed again.

Aim for 1.0 s between release and movement when all assets are loaded (chosen, to feel like one action). At 20 s, the generators' stall limit, return to editing and offer Retry.

## States and edge cases

| State | Leaves to | Rule |
|---|---|---|
| `closed` | `loading` | An empty profile, title-screen's New life or a QA control opens it |
| `loading` | `editing`, `limited` | The scene is ready, then the first preset is prepared |
| `limited` | `editing` | A generator is not registered, or a later request to it failed. Its section is disabled with a reason |
| `editing` | `committing` | "Start here" is released |
| `committing` | `complete`, `editing` | All receipts are accepted, or one is refused |
| `complete` | `closed` | Control has been handed over |

**Missing generators.** The body, face, skin, hair and clothing items have specs but are not built at the time of writing. The feature host has no optional lookup: `ctx.get(id)` throws unless the ID is in `requires` and present. Therefore export a small registry, `parts.join(kind, provider)`, with the kinds `body`, `face`, `skin`, `hair`, `clothes`, `wardrobe` and `housing`. It throws on an unknown kind. Each owner joins during its own setup. When a kind has not joined, show the present orange student for that part and disable the section with "Not available yet". The player can still set voice and background and start. In QA a detached fixture, labelled "fixture" in the capture, may stand in for a generator. It must never load in normal play or count as finished integration. If a generator's setup throws, the host rolls back and neither the map nor the creator appears, so no fallback is possible.

**Partial load failure.** If one part of a person fails, keep the whole previous person. Offer Retry on the affected section. If the first preset fails, show the orange student.

**Late results.** Give every request a revision number and an `AbortSignal`. Release any result whose revision is not the current one. Opening the creator twice in one page must leave no handles from the first time.

**Reload while editing.** Save the draft 0.5 s after the last accepted edit (chosen, to avoid a write for every slider step). After a reload, restore the draft, locks, tab and background. The camera and the undo list start fresh.

**Reload while committing.** First give inventory's `reconcile` the saved requests, as every load must. Then send each request again, unchanged. Both owners return the original result for a request that they already accepted, and perform one that they never received. A changed request with a used serial is refused, so never rebuild one. If the home has since become unavailable, cancel the unaccepted steps and return to editing with the home section named. Accepted garments keep their keys, so a second attempt does not duplicate them.

**A refusal part way.** If the home is refused, nothing has been issued, and the player picks another. If inventory refuses after the home was accepted, retry twice, at 1 s and 3 s (chosen). Then cancel the home with a new housing request and return to editing.

**Storage.** With save status `unavailable`, allow the whole creator and show "This browser cannot save. Your person will last until you close the page." With `conflict`, `corrupt`, `newer`, `unsupported` or `migration-failed`, do not open and do not overwrite the record. The recovery screen belongs to save-and-load-menu, which is not built. Until then start as the orange student with the notice "Your saved person could not be read". If a second tab completes a life while this one is editing, save-state notices only at this tab's next write. Add a browser `storage` listener for the creator's key, as `src/fleet-world.ts` does for its own. On that event close this draft and tell the player that a life was started in another tab.

**Interruptions.** Hiding the tab stops the walk and any voice sample. Returning leaves the person standing. A resize or rotation recomputes the panel and camera within one frame. After a lost graphics context, prepare the current draft again. If another modal is open, wait for it to close. The creator cannot open while the player is flying, in a lift, in a vehicle or in custody.

**World events.** Weather and icy ground act on the draft as on any person, and the walk continues. A fall can occur, because `take()` in `src/things/physics-and-ragdoll/falls.ts` never reads the activity token. While `falls.player` is set, stop the walk, let the fall play, and disable "Start here" and Walk. Enable them again when the person has stood up. A closed or changed path uses the 0.9 m stop rule. If the start point itself is blocked, test it and then rings of 8 points at 1, 2 and 3 m (chosen) with the controller's `arrivalY(x,z)`, which tests one point. Take the first that returns a height, and leave Walk disabled. If none does, stay at the start point.

**Clothes and weather.** The first worn set suits the current temperature by the wardrobe owner's tags. A player may still choose shorts in January without penalty.

**Reduced motion.** Framing changes and the final camera change cut. Walk remains available.

**After the start.** The background is a historical fact and does not change when the player moves or changes work. Other items can change the appearance. Ageing does not reopen the creator.

**Changed generator versions.** Save the accepted values with their revision. A later generator must keep the accepted look or migrate it through its own owner. If a saved value is gone, keep the last complete person and report it.

## Interfaces

Put the item in `src/things/character-creator/`, its tools in `tools/things/character-creator/` and its images in `public/assets/things/character-creator/`. Its `requires` list may contain only services that are in the catalogue, since an unknown ID stops the host. Use `ui-framework`, `save-state`, `character-animation`, `player-controller`, `player-activity-state`, `inventory-and-ownership`, `voice-pipeline`, `localized-text-system`, `environment-state` and `night-light-rendering`. The generators and housing-registry join through `parts` instead. During setup call `register('character-creator', …)` on player-activity-state, because it refuses `begin` from an unregistered owner. Call `checkpoint()` only after the host is ready.

### Provided

- `firstRun(storage, address)` is pure and runs before the city state is created. It returns `open`, `resume`, `finish` or `closed`, with a reason.
- `Creator.open({reason})` returns a promise that settles with the start receipt. title-screen calls it for New life.
- `Creator.read()` returns the state, draft revision, disabled sections and pending work.
- `playerStature()` returns `{height, eye, reach, rise, catchRise, crown}` in metres. `subscribeStature(fn)` reports a new accepted body. Before a creation it returns the values for 1.74 m.
- `background()` returns `{id, city, homeKey, homeStatus, receipt}`. `homeStatus` is `assigned` or `awaiting-housing`.
- `accepted()` returns the frozen values and generator revisions of the player's opening appearance.
- The event `created` carries the start ID, background and home key, once per life. A listener that throws or waits must not delay the others or the start. Other items never observe a draft.

Dependants use these as follows.

- `player-home` reads `background()` and the committed home.
- `onboarding-first-day` waits for `created`. It may then move the player to the UW ION stop, and needs its own skip.
- `haircuts-tattoos-and-beards` changes the look through each generator's edit function and never edits the creator record.
- `third-person-camera` reads `rise`, and `ledge-grab-and-mantle` reads `catchRise`.
- `perception` can read `crown` to decide whether the player shows above a hedge or a car. It does not read it today.
- `watcard` can take its photograph from the accepted person after `created`. `player-voice-efforts` uses the saved voice key.

### Used

- [human-body-generator](human-body-generator.md): `previewBody(input,seed)`, `prepareBody`, `bodyFor` and `watchBody`. Use the eye height and reach it returns. If they differ from the table by more than 0.005 m, the generator's values decide.
- [face-generator](face-generator.md): `previewFace(input,seed)`, `prepareFace` and `controlsFor`.
- [skin-and-eye-materials](skin-and-eye-materials.md): `prepareFinish`, `finishFor` and its confirmed creator edit.
- [hair-and-facial-hair](hair-and-facial-hair.md): `previewHair(input,seed)`, `envelopeFor`, `prepareEdit` and `commitEdit`.
- [clothing-layer-system](clothing-layer-system.md): `previewOutfit(descriptor,units,pose,signal)`, `prepareChange` and `commitChange`.
- [wardrobe-generator](wardrobe-generator.md): the opening recipe in a temporary namespace, then one issue of the accepted set by its owning provider. The creator is never an inventory source for clothes.
- [voice-pipeline](voice-pipeline.md): `table` from `cast.ts`, and the player preview route that it must add. `coverage()` reports residents, not keys.
- [character-animation](character-animation.md): the live player pose, and `previewPose`, which returns one sampled pose of a cloned body for the portrait tool. This item adds no clips.
- [ui-framework](ui-framework.md): `register`, `present`, `dismiss`, the `preview` mount, range, toggle and button items, and the additions listed under Panel. Its `button` icons are map symbols only, so they cannot hold a portrait. Build no second form system.
- [save-state](save-state.md): record `waterloo.thing.1.character-creator`, version 1, with `accepts`, `save()` and `checkpoint()`.
- [inventory-and-ownership](inventory-and-ownership.md): register the background belongings under provider `character-creator`, with item keys made from the life ID, background and list index. Issue them once. Store the accepted `Request` objects in the creator record and give them to `reconcile(source,receipts)` on every load. It quarantines any item whose terms are missing or differ. Kinds without a drawn mesh stay as named items in storage until their owner supplies one.
- [housing-registry](housing-registry.md): `available`, `preview`, `commit`, `home` and `terms`.
- `wardrobe-and-appearance-screen` has no spec. The creator needs `appearanceDraft()`, which composes the previews into one releasable person, `turnControl()`, the shared drag camera, and layer lists for owned clothes. Until it lands, this item supplies `composePerson(draft,signal)` in its own `person.ts` and the drag rule above, for that item to import.

### Precedence and existing code

The player's confirmed value wins over a seed, a preset or an authored cue. A generator's refusal wins over a creator value. The housing owner decides whether a home is available, and the inventory owner whether an item exists.

Keep `places[0]`, `Person`, `Walker`, the controller and the orange student. The student remains for legacy saves, `?qa` pages and missing generators.

- `start()` in `src/main.ts` needs the early `firstRun` read and the later opening. The map's `travel()` is already refused while any activity is held, but `go()` refuses only another travel. Give `go()` a check for the creator's token and keep its signature.
- `src/input.ts` gains `controls.script`, null by default.
- `src/camera.ts` gains `rise`. Its callers, including the tests that construct `Chase` and the QA pages that tick it, keep 0 by default. third-person-camera inherits the input.
- `src/people.ts` gains the preview bypass for `visibility`. Its distances do not change.
- `waterloo.city.1` keeps its key and $45 default. The creator never writes it.
- 191 files in `tools` contain `newContext` or `goto`, and such scripts normally start from a fresh profile. The `?qa` rule protects those that pass that flag, as `tests/play.mjs` does. Five never mention it and open a `url`: `audio-mix-and-priorities/milestone.mjs`, `door-handling/encounters.mjs`, `food-and-drink-items/game.mjs`, `held-props-and-grips/counter.mjs` and `world-streaming/scale.mjs`, all under `tools/things/`. Check the address each is given, and give it either `?qa` or a stored `legacy` record before this item is turned on.

The QA control is `walk.creatorQA`, which milestone 1 adds, available only on localhost with `?qa`. It has `open({profile,seed,preset})`, `person(east,south)` and `clear()` to place and remove one standing person, `commit(values)`, `set(section,values)`, `randomise(seed)`, `walk(on)`, `camera(framing,degrees)`, `hold(name)`, `release(name)`, `fail(name)`, `housing(fixture)`, `read()` and `dispose()`. The names for `hold` and `fail` are the five generators, `home`, `inventory`, `save` and `publish`. `commit(values)` publishes the person and closes the panel without a home or belongings. A hold set before a reload lasts in session storage until `release`. The housing fixture also returns after a reload. It throws on any unknown name. It uses isolated storage and never touches a real life. Register an adapter with `registerCapture('character-creator', {prepare,ready,target,observe,dispose})`.

## Coverage

The creator appears only in the Arts Quad, once per life, with one person shown and at most one more being prepared.

Beyond the counts under Choices there are 218 − 130 + 1 = 89 heights and 160 − 55 + 1 = 106 waists. Generators can refuse some pairs. The player chooses the preset and background, so neither has a frequency.

Homes come only from housing-registry's available spaces.

| Background | Where homes can be now | Known data |
|---|---|---|
| New student | UW residences on the shipped map | Outlines include Claudette Millar Hall 382872689, Minota Hagey 43250609, Village 1 141712445, Ron Eydt Village 43250588 and New Residence Building 1581001101, which is unavailable until it opens in 2027 |
| Co-op student | Northdale | student-lodging-houses surveys 56 houses with 83 dwellings there |
| Local worker in Waterloo | Basement apartments within the walkable edge | additional-residential-units places 16 to 27, including outlines 220492104, 239780411 and 554696339 |
| Local worker in Kitchener | None on the present map | 38 active surveyed outlines wait for Kitchener map pages |

Use the housing owner's live count, never these counts. An outline without a usable room is not available.

The changed height applies everywhere, including interiors, stairs, vehicles, seats and water. Where another owner sets the camera, such as a vehicle, bus or custody scene, that owner decides whether `rise` applies.

## Art direction

The scene is the real quad with no added set or logo. The person must read clearly against lawn and buildings. The panel is flat ink #172222f5 with the framework's yellow #ffcf36 used only for focus, selection and "Start here". Skin swatches are unlabelled circles 44 px wide, with an accessible name such as "Skin 5 of 10, warm", never a region or food name.

The preset portraits share one light, one 35 degree lens and one pale grey-green ground, #CBD2C8 (chosen). They show head and shoulders, rendered from the actual preset.

Materials, wear and seams come from the body, skin, hair and clothing owners. Clothes are clean and lightly used, with no maker's name. Every framing uses L0, including 9.60 m with the bottom sheet. Pores, lashes and hair roots must hold up at 0.825 m.

| Cost | One | Worst case | Total |
|---|---:|---:|---:|
| Complete dressed person, L0 triangles | 48,000 | 1 drawn | 48,000 |
| Person colour calls, L0 | 24 | 1 drawn | 24 |
| Prepared replacement in memory, not drawn | 48,000 | 1 | 0 drawn |
| Skin maps, BC7 or ASTC 4 × 4 | 1.048656 MB shared set | 1 | 1.048656 MB |
| Preset portraits, decoded | 224 × 280 × 4 = 250,880 bytes | 12 | 3.010560 MB |
| Night preview lamp | One fixture, no shadow. Repack time not measured | 1 | 0 calls |

The person limits belong to clothing-layer-system and human-body-generator, and this person replaces the present student. A shadow pass may repeat each colour call once. The creator adds no scene mesh or 3D texture. Portraits are page images in WebP, at most 40 kB each and 480 kB together (chosen). They are released when the creator closes. During a swap both persons may be in memory for at most one frame after publication.

Render beside the present orange student, 1.74 m tall, as the provisional reference asset until the generated body is approved.

## Milestones

```json
[
  {"title":"First run, panel and scene","goal":"Detect an empty life safely and, through the QA routes, open the creator over the real Arts Quad with its panel, camera, walk line, night lamp and keyboard and touch access, using the orange student where generators are missing."},
  {"title":"Body, height and the player's view","goal":"Edit height, build and shape through the body generator, show measured eye height and reach, and feed the chosen height to the present game camera and the ledge hook without changing the 1.74 m result."},
  {"title":"Face, skin, hair, clothes and voice","goal":"Compose one complete person from the residents' generators with atomic swaps, clear refusals, cancelled late results and an honest state for voices without recordings."},
  {"title":"Presets, randomise, locks and undo","goal":"Ship twelve accepted people with matching portraits, seeded randomising that respects section locks, and undo and redo that restore exact drafts."},
  {"title":"Background and one-time start","goal":"Assign the home, clothes and belongings of each background exactly once, survive a reload or refusal at every step, hand over control on the spot, and turn on the ordinary first run."},
  {"title":"Height and backgrounds across the map","goal":"Verify the chosen person, camera and homes in interiors, water, vehicles and every available home on the map, keep old saves and tools working, and meet the performance limits."}
]
```

## Acceptance checks

These checks come from the code and data, and none has been run. The builder must run each one and keep the capture.

Unless a check says otherwise, use desktop Chrome on Ralph at 960 × 540, scale 1, a clean isolated profile and `?qa`. Use a capture harness case with `when` `2026-09-24T13:00:00-04:00`, `sky` `Clear`, `seed` 1, `pose` [57.8, 58.1, 3.316, 0.084] and `level` `ground`. The harness has no wind field, so record the wind that the case gives. Checks that reload use `&creator=first-run`. Open with `creatorQA.open({profile:'empty',seed:1,preset:1})`, which also clears other actors from the line. Wait for the state `editing` and for the named preview revision, never for a number of frames.

The normal player view N is `Chase` behind the player at yaw 3.316, pitch 0.084 and distance 4.85 m. The preview view P is the 130 degree Body framing, recorded through the harness's `player` camera. The wide recording camera W is a harness `fixed` camera at (69.56, 55.00), elevation 10.2 m, aimed at (58.84, 64.01), elevation 6.2 m, which is yaw 2.270 and downward pitch 0.278. Harness cameras always use 56 degrees. W does not follow the player's aim.

If a required generator is absent, use its labelled fixture and report "fixture passed, integration open". That does not complete the milestone.

1. Milestone 1, opening. Run `firstRun` on eleven stored profiles. Expect `open` for an empty one and for one with only the subtitles record and `waterloo.atmosphere.v1`. Expect `resume` for a creator `draft` and `finish` for `committing`. Expect `closed` for `complete`, `legacy`, only `waterloo.city.1`, only `waterloo.households.v1`, only `oak.care.1`, only the inventory thing record, and an unreadable city record. The original bytes of the last five must be unchanged. Open a page with `?qa` and an empty profile, and expect no creator. Add `&creator=first-run`, and expect it at the Arts Quad, seen in P and W.

2. Milestone 1, P, W and N. At 0 s the student stands facing the camera at (61.109, 55.323). At 1 s press Walk. Record P and W together for 16 s. Each leg takes about 6.22 s plus the controller's start and stop. The person must stay within 0.10 m of the line, turn at both ends and show no foot sliding beyond character-animation's limit. P must keep its compass direction within 0.1 degrees. At 17 s press "Your view" and expect N.

3. Milestone 1, edge cases of the panel. Repeat the standing view at 960 × 540, 480 × 320, 320 × 480 and 540 × 960. Expect a side panel of 390 and 264 px, then a bottom sheet of 264 and 528 px. The whole student, footer and focused control must be visible without overlap. In the portrait views the requested distance is 4.32 / 0.45 = 9.60 m. Complete every control by keyboard alone, then by emulated touch. Read the accessibility tree and require a name, role, value and position for each control.

4. Milestone 1, blocked walk and night. At 0 s start walking. When the student passes 4 m, place a standing person with `creatorQA.person` at 7 m on the line, (59.02, 64.99). Expect the student to stop with 0.69 to 0.90 m between the two centres, and the placed person not to be pushed. At 10 s call `clear()` and expect walking to resume after 0.5 s, within one update. Repeat the standing P view with `when` at 23:00. The service's `current().sources` must hold one source owned by `character-creator`. `resolve([thatSource],point)` from `photometry.ts` must give 40 ± 2 lux at the framing centre, since 759 × 0.05269 = 40.0. Do not use `service.at`, which adds the street lamps. After closing, no source with that owner may remain.

5. Milestone 2, scale in P and W. Set 130, 174 and 218 cm with medium build. The camera must not move. In the 540 px frame the sole-to-crown heights, without hair or shoes, are 1.30 / 2.725 × 540 = 257.6 px, 344.8 px and 432.0 px. Allow 3 px, measured by an orthographic projection at the body's depth. The panel must read eye heights of 1.22, 1.63 and 2.04 m and reaches of 1.63, 2.18 and 2.74 m.

6. Milestone 2, seeing over a crowd in N. Commit each of the three heights with `creatorQA.commit`. Face yaw 3.316 with pitch 0 and distance 4.85 m. Milestone 2 adds `creatorQA.stage('crowd')`, which places a closed row of 1.74 m crown markers 3 m ahead and a 3 m wide board 20 m ahead, from ground elevation 5.207 to 7.207 m. The markers have the same 5.207 m base. The lens is 7.85 m from the row and 24.85 m from the board, and 24.85 / 7.85 = 3.1656. The lowest visible height at the board is lens + (1.74 − lens) × 3.1656. For lenses of 0.9686, 1.3800 and 1.7914 m this is 3.41, 2.52 and 1.63 m. The short and medium players therefore see none of the 2.00 m board, and the tall player its top 0.37 m, within 0.03 m. Use the camera's centre rays with the player's body and shoulder orbit excluded.

7. Milestone 2, unchanged default and numeric edges. With 174 cm, record 10 s of the same walk in N, and compare it with a recording from the commit before `rise`. Every camera position must agree within 0.001 m. For 130, 174 and 218 cm, `catchRise` must be −0.5522, 0 and 0.5522 m. Submit 129 and 219 cm, and expect a refusal with the previous person kept. Time a 10 m walk and a standing jump at each height and require equal speed and rise within 1%.

8. Milestone 3, one person in P, Face framing and W. Set skin depth 7 warm, curly bun hair, workwear and a changed nose. Walk for 14 s. Face, neck and hands must share one skin tone. Hair and collar must not cross by more than their owners' limits. The Face camera must be 0.825 m from its framing centre with the person still visible. Then call `creatorQA.commit` and view the same person in N. The saved descriptors in P and N must be identical.

9. Milestone 3, late and failed parts. Hold the hair generator. Choose style A, then style B 0.2 s later, then release B before A. Expect one swap to B, no frame of A and zero handles left from A. Next fail the face generator during a preset change. The whole earlier person must remain, with Retry on Face. Repeat ten openings and closings and require the live handle count to equal its first value.

10. Milestone 3, voice. Read the list and require 9 × 16 = 144 adult rows, each reachable. With the present empty index all Listen buttons must be disabled with the stated reason and send no request. A chosen key must survive a reload under `&creator=first-run`, once the 0.5 s draft save is durable. If accepted takes and the player preview route exist by then, play one from each group that has one and stop it by hiding the tab. Report groups without a take as open.

11. Milestone 4, presets in P, N and W. Select all 12 at 3 s intervals, then walk each for one leg and commit one of them with `creatorQA.commit` for N. Every row must be accepted by the real generators. Compare each portrait with a fresh render from the same preset, camera and light: mean absolute difference at most 2 of 255 per channel, and at most 0.5% of pixels differing by more than 12. All 10 depths, 5 builds, 2 shapes and 8 styles must occur.

12. Milestone 4, random edge case. Lock Body and Hair, then randomise with seeds 0, 1 and 4294967295. Locked values must be byte-identical, and the same seed must give the same person twice. Unlock everything, make 21 edits and undo 21 times. Twenty steps must return and the twenty-first must do nothing. Redo 20 times must restore the last draft exactly. Use the footer buttons, because the harness cannot press Control or Z, and test the two shortcuts in an ordinary page. Over seeds 1 to 10,000 the count for each of the 8 styles must be within 1,250 ± 133, which is four standard deviations, since √(10,000 × 1/8 × 7/8) = 33.1.

13. Milestone 5, starting in P, N and W. Use `housing` fixtures with one home for each background. For each one start walking, then press "Start here" at 3 s. With assets loaded, expect one `created` event and movement accepted within 1.0 s of release. The feet may move at most one normal walking step between the last P frame and the first N frame. Hold forward from 0.2 s before control returns, and require a new press before that key acts. Expect 27 garments, the listed belongings, one key, exactly one backpack, phone and wallet, and a balance of 4,500 cents.

14. Milestone 5, interruption. For each of `home`, `inventory`, `save` and `publish`, hold the step, reload with `&creator=first-run` and release it. That is four cases for each of four backgrounds with `housing` fixtures, or 16 runs. Each must end with one home, 27 garments, one set of belongings, one key, one start ID and no quarantined item, or return to editing with nothing assigned. Refuse the inventory step three times and expect the home reservation to be cancelled. With storage unavailable, expect the stated message and a playable session.

15. Milestone 5, homes. With no `housing` part joined, expect three enabled cards that promise no address, and `awaiting-housing` after the start. Then supply `creatorQA.housing` and expect one home and one issue of the held belongings. With a query that returns no Kitchener home, that card must be disabled. With one home it must become available without a reload.

16. Milestone 6, across the map. For 130, 174 and 218 cm, take N and an independent wide view at the Arts Quad, in the Arts Lecture Hall, on its stairs, in one of its seats, swimming at Silver Lake and in one parked car. For the hall, stairs and seat repeat the steps of `lectureHall` in `tests/play.mjs`, which enters layout `AL` at room point (−9.355, −18.49). For the lake start at (1075.7175, 397.1314) with yaw 3.74279, as `tests/silver-stroke.test.mjs` does, and hold forward until `swimming` is true. Record the car's position in the capture. The camera must not enter a ceiling or wall, and the player must pass the same doorways at all heights. Visit every home that `available` returns for each background. The assigned key must open it, and its belongings must be there. Report the count by background, with Kitchener listed as waiting if it is still zero.

17. Milestone 6, height detail and reduced drawing. Commit preset 4 set to 218 cm. From W, freeze one walking pose and capture forced L0, then the detail level that the game selects. Inside the person's outline the mean absolute colour difference must be at most 2 of 255, no more than 0.5% of pixels may differ by more than 12, and the outline may differ by at most 1 px. Repeat with preset 12 set to 130 cm.

18. Milestone 6, performance. Run this outside the capture harness, which replaces the page's timers. No frame time was measured for this spec. First record the same two views in the build before this item, and report them beside the results. Warm the scene and all 12 presets. Record 60 s in P with walking and one slider edit each second, then 60 s in N after the start. Require at most 20 ms at the 95th percentile, no interval over 50 ms, 1,500 calls and 5,000,000 triangles for the whole frame (all chosen). Where the earlier build already exceeds a limit, require no increase. The person may use at most 48,000 triangles and 24 colour calls. In a paired frozen scene, the creator with the student may add no scene mesh compared with the closed state. After closing, require zero creator lights, images, listeners and prepared handles.

19. Milestone 6, old lives and tools. With `&creator=first-run`, load a life saved before this item with $37.25 and two owned items. Expect both unchanged, the orange student, no creator and phase `legacy`. Run `tests/play.mjs` and the five listed scripts. None may stop at the creator unless its case asks for it.

## Out of scope

- `wardrobe-and-appearance-screen` owns later changes of clothes and looks. `haircuts-tattoos-and-beards` owns haircuts, dye, piercings, tattoos and beard growth.
- The body, face, skin, hair, clothing and wardrobe items own their meshes, ranges, fitting and materials.
- `voice-pipeline` owns recordings, and `player-voice-efforts` owns when the player makes a sound.
- `player-home`, `housing-registry` and `rental-market-and-leases` own rooms, rent, moving and eviction. The careers items own jobs.
- `onboarding-first-day` owns move-in day hints and any different starting place. `title-screen` owns New life and save slots.
- `third-person-camera` and `ledge-grab-and-mantle` own camera feel and climbing. `player-controller` owns any future collision size.
- `watcard` and the phone items own a displayed name and photograph.
- Playable children, adults over 64, photograph import, shared character codes and paid character changes are not included. `mobility-aids` owns aids and can add its own section later.
