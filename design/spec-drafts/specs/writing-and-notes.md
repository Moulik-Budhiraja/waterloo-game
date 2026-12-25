# Writing on things and leaving notes

## Summary

The player can write and draw by hand on whiteboards, chalkboards, fogged glass, dusty or salty vehicles, snow and setting concrete. Marks end for a real reason, such as a wipe, a car wash, rain, melting or a replaced slab. The player can also leave a paper note, signed or not, under a wiper or on a door, desk or fridge. A resident who sees it reads it, remembers it and its apparent author, and responds. Residents write notes and boards of their own, about dishes or a blocked driveway for example. The same rules apply throughout Waterloo and Kitchener, and marks survive a reload.

## References

No footage was timed for this spec. Timings come from frame counts in [held-item-use](held-item-use.md) or existing code, or are marked chosen. "Search summary" means that the page itself was not read.

- [Nookipedia, Bulletin board](https://nookipedia.com/wiki/Bulletin_board), undated, consulted 23 December 2026. Take text and drawing on one sheet, and residents who post too.
- [The Sims wiki, Roommate](https://sims.fandom.com/wiki/Roommate), undated, search summary. Roommates leave complaints as notes. Take the consequence for the relationship.
- [GTA San Andreas wall spray clip](https://tenor.com/view/24025193), 5 December 2021, 20 frames per second, counted in held-item-use. Take 150 ms from raised arm (0.90 s) to paint (1.05 s), and 300 ms of recovery (2.40 to 2.70 s).
- [The Sims 3 reading clip](https://tenor.com/view/20240510), 4 February 2021, also counted there. Take 600 ms to raise a page and 1,000 ms to lower it.
- [Brysbaert, How many words do we read per minute?](https://www.sciencedirect.com/science/article/abs/pii/S0749596X19300786), 2019, search summary. Take 238 words per minute, the silent average for non-fiction.
- [CivilBlog, setting time by ASTM C403](https://civilblog.org/2026/08/28/setting-time-test-of-concrete-as-per-astm-c403/), 28 August 2026, search summary, and [NRMCA TIP 14](https://www.nrmca.org/wp-content/uploads/2020/04/Tip14w.pdf), April 2020, search summary. Initial set comes after 3 to 5 hours, about 15 minutes sooner per extra degree Celsius. Take it as the end of finger writing.
- [Family Handyman, finishing concrete](https://familyhandyman.com/masonry/pouring-concrete/how-to-finish-concrete/view-all), undated, and [Handprints in concrete](https://stampedsidewalks.com/guides/handprints-in-concrete), undated, both search summaries. Bleed water leaves after 45 to 90 minutes, and a print is then about 1/4 inch (6.35 mm) deep.
- [MooreCo, cleaning a dry-erase whiteboard](https://blog.moorecoinc.com/how-to-clean-a-dry-erase-whiteboard), undated, search summary. Ink left for 24 to 48 hours starts to ghost.
- [City of Waterloo, report illegal parking](https://www.waterloo.ca/parking/report-illegal-or-unsafe-parking/), page marked 2026, and [Traffic and Parking Bylaw 2008-077](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/traffic-and-parking-bylaw/), search summary. Nobody may park in front of or within 1.5 m of a driveway entrance.
## Player experience

The player looks at a classroom board and presses E. The hand takes a marker from the tray and the camera moves in over the shoulder. Holding left click and moving the mouse draws a line from the tip, which squeaks when fast. Q swaps to another colour or the eraser.

A bare finger works on other materials. On a steamed window its line fades back into the fog and reappears faintly the next evening. On a dusty car it leaves clean paint. In snow the player kneels and cuts a groove, or stands and uses a stick. A groove in wet concrete lasts for months.

For a note, the player clicks with the pad, types or draws in their character's hand, and presses Escape. A click on a windshield slides the paper under the wiper. Later the owner laughs, crumples it, moves the car or texts an answer. The player finds notes on their own fridge or car in the same way, with no marker or alert.

In a good version the line stays under the tip and people respond to the meaning. In a bad version it lags, floats or vanishes, or a resident gives thanks for an insult. There is no "Write" menu and no list of allowed messages.

## Behaviour and numbers

### Starting, drawing and stopping

- E with empty hands on a writable surface within a chosen 1.00 m starts writing. The offer has priority 70, below reading at 80, people at 100 and seats at 120. Interaction-arbitration measures reach horizontally from the feet, so this item checks height itself.
- With a marker, chalk, stick or eraser in hand, left click on a surface that accepts it also starts writing. This is a primary offer, so its `item` must equal the held item. Bare left click is a punch.
- In a parked car's seat there is no step. The hand reaches only the pane beside that seat, and the camera sits 0.45 m from it.
- On entry the body turns and steps to a stance 0.50 m from an upright surface, over at most 0.50 m and 0.45 s. The camera moves with it, like the current notebook tilt. A press from 0.30 s onward is kept and starts drawing at 0.45 s. Earlier presses are ignored.
- The writing camera sits 0.90 m from the surface on the free-hand side, 0.15 m above the contact point, with a 60 degree vertical field, so it shows 1.04 m of height. It follows when the contact point leaves the central 60% of the view. These values are chosen.
- While writing, the mouse moves the contact point at 1.0 mm of surface per CSS pixel, chosen. No look sensitivity setting exists: `src/camera.ts` turns by a fixed 0.004 radians per pixel. The contact point is clamped to a chosen 3.0 m/s.
- With the button up, the tip hovers 20 mm off the surface. On press it touches after a chosen 0.05 s, and movement in that time is kept. On release it lifts in 0.05 s and the stroke ends at the release position.
- Strokes are sampled at 120 Hz and joined with a centripetal curve. A press and release within 0.15 s and 2 mm makes a dot of one tip width.
- The hand reaches 0.60 to 2.00 m above the floor and 0.50 m to either side. Past 0.35 m the body shuffles along at up to 0.50 m/s. If that is blocked, the contact point stops at 0.50 m. A stroke never jumps.
- A and D also shuffle at 0.50 m/s with the button up. E, Escape, S, Space or Shift ends writing. The hand lowers in the counted 0.30 s, and walking works from its first frame.
- Q moves through the tray: dark, blue, red, eraser, in a chosen 0.35 s. Nothing in `src` uses Q, so this item handles it until held-item-use is built. QNC 1506's tray shows only a dark and a red marker, and Milestone 1 adds the rest. Tools return there afterwards unless the player brought them.
- Touch enters and leaves with the interact context button. Dragging on the surface draws directly under the finger.

### Tools and marks

| Tool | Surface | Width | Effect |
|---|---|---|---|
| Dry-erase marker | Whiteboard, clear dry glass | 3 mm | Opaque ink in #1D2D3A, #246497 or #A83D3A, the colours in `src/eng-south-study.ts` |
| Chalk | Chalkboard, dry concrete and asphalt | 9 mm | #E9E8DF at 55% to 85% coverage following grain |
| Felt eraser | Boards | 127 × 51 mm | Removes ink or chalk |
| Fingertip | Fog, vehicle dirt | 9 mm | Removes the film |
| Fingertip | Snow | 20 mm | Groove up to 40 mm deep |
| Fingertip | Concrete | 12 mm | Groove up to 6.35 mm deep with a 1.5 mm raised edge |
| Open palm | Fog, dirt, boards | 80 mm | Wipes, and leaves 10% haze on boards |
| Stick or similar thin item | Snow, concrete | 25 mm on snow, 12 mm on concrete | Same depths, from standing, within 1.20 m |

All widths are chosen. Rain washes chalk off paving by the dirt rule below. Holding right click, or two fingers on touch, uses the open palm on fog, dirt or a board.

For a fingertip in snow or wet concrete, the player kneels in 0.45 s and reaches 0.20 to 0.80 m ahead and 0.45 m to each side. Standing up takes 0.30 s, then walking works.

### How long each mark lasts

**Boards.** Ink stays until wiped. An erased stroke leaves a ghost with opacity g = 0.04 + 0.14 × clamp((age − 24) / 24, 0, 1), where age is in hours. The opacities are chosen. A cleaner with spray removes ghosts. The draws below are chosen. The game has no evening cleaner, and the `uw-course-timetable` release is not ready, so it holds no classes. Until then, teaching rooms use chosen class starts at 08:30, 10:30, 13:30 and 15:30 on term weekdays, and wipes happen as records.

- Before a scheduled class the instructor wipes it with probability 0.85.
- A new group in a study room wipes it with probability 0.60.
- The evening cleaner reaches each board at 22:00 on weekdays and wipes it with probability 0.50.
- "Do not erase", "save" or "please leave" on the board cuts those to 0.085, 0.18 and 0.025.

**Fogged glass.** Let F be the pane's fog from 0 to 1. A finger line has its own fog, and its contrast against the pane is C = F × (0.25 × o + (1 − 0.25 × o) × exp(−t / 240)). Here t is the seconds since the stroke while the pane stays fogged, and o is the remaining skin oil, falling linearly from 1 to 0 over 7 days. After the pane clears and fogs again only the oil term returns. A palm wipe removes the oil in its path. At F ≥ 0.80 a line releases one drip per 0.15 m of its lower edge, running 60 mm at 20 mm/s. All these figures are chosen.

Only the fogged side takes a mark. In winter that is the inside, so the words read reversed from outside. A line needs F ≥ 0.30 to form.

**Vehicle dirt.** Let D be dirt on that panel from 0 to 1. A finger sets the line's own dirt to 0. New dirt adds equally to both, capped at 1, and contrast is their difference. Rain multiplies both by exp(−mm / 5). A wash, or contrast below 0.05, deletes the line. A panel takes a mark at D ≥ 0.25. The rain constant and limits are chosen. Glass on a dirty car follows the same rule and a wiper sweep clears its arc.

**Snow.** A groove starts at depth g₀ = min(snow depth, 0.040 m). New snowfall A in metres reduces it to g₀ × exp(−A / 0.030), and it can never be deeper than the snow that is left. It ends below 0.003 m, or when the snow is below 0.005 m. A 0.040 m groove therefore ends after 0.030 × ln(0.040 / 0.003) = 0.0777 m of new snow. The surface layer does not report A, and its depth stops rising at 0.05 m while snow still falls. So this item adds up A itself, at the layer's 1/12,000 m/s times exposure while precipitation is `snow` or `icePellets`. At full exposure 0.0777 m takes 932 s. At 10 °C the layer melts 1/36,000 m/s, so 0.05 m reaches 0.005 m and the mark ends after 1,620 s. Footprints, tyres and shovels remove what they cover. Snow under 0.010 m deep takes no mark.

**Concrete.** Initial set takes T_set = clamp(240 − 15 × (T − 20), 90, 480) minutes, where T is `celsius` from environment-state because no slab temperature exists. Maturity M is the sum of minutes elapsed divided by the T_set of each minute. A new pour has M = 0.

- Below M = 0.30 a mark closes completely in 60 s. At 20 °C this ends at 72 minutes, inside the source's 45 to 90.
- From M = 0.30 the groove holds. Its depth is 6.35 × (1 − (M − 0.30) / 0.70) mm.
- A depth below 1.0 mm leaves no mark, so writing ends at M = 0.8898, or 213.5 minutes at 20 °C.
- After M = 1.00 marks never fade. Only removing the slab ends them.
- Two rules wait for road-maintenance, because no crew exists. A crew trowels out every mark up to its last pass at M = 0.60, 144 minutes at 20 °C. One who sees the player write later shouts, walks over and trowels it out if M is below 0.8898.

All ages above run on game time, one second per real second, which stops while the clock is pinned. Movement times run on frame time.

### Paper

A pad holds 50 yellow 76 × 76 mm sticky notes or 50 white 140 × 216 mm sheets. Pad, pen, marker, chalk, eraser and note are new Inventory kinds that this item issues with its own definitions, in whole grams and millimetres: a sticky note is 1 g and a sheet 3 g, both 1 mm thick. A sheet does not fit the 170 × 100 mm pocket, so it goes in the hand or a bag. This item's record counts the sheets left.

- Left click with the pad raises it in the counted 0.60 s, to the existing reading distance of 0.425 m.
- Typed keys appear as handwriting after a chosen 0.03 s per character. Letters are 5 mm high, with a 3.3 mm advance and an 8 mm line pitch.
- The sticky note's usable 66 × 66 mm holds 20 characters on 8 lines, or 160. The sheet's 120 × 196 mm holds 36 on 24 lines, with a chosen cap of 600. At the cap typed keys do nothing.
- Holding left click and dragging draws on the same paper in 0.5 mm pen lines. One sheet can hold text and at most 1,024 drawing points.
- Escape, or a tap outside the paper on touch, lowers it in 0.30 s, still in the hand. While the pad is up, movement keys type letters. A hit, or a touch by a vehicle or door, lowers it and keeps the words.
- An empty sheet can be placed and means nothing. The pen name, or a name after "from" or a dash, counts as a signature. The game has no player name, so this item saves a pen name, "Alex" until the player signs "from" another. A reader links it to the player only if they already remember the player. If they also know a resident of that name, the author counts as unknown. A false name is believed until contradicted.

### Placing and taking

Left click with a finished note within 1.00 m places it, or within 1.20 m for a windshield, which is behind the fender.
| Target | Contact | Note is in place | Hand free |
|---|---|---|---|
| Sticky note on a fridge or door, or any note on a desk or table | 0.30 s | 0.35 s | 0.65 s |
| Fridge, sheet under a magnet | 0.30 s | 0.50 s | 0.80 s |
| Outside door, sheet in the frame gap or mail slot | 0.30 s | 0.60 s | 0.90 s |
| Windshield, under the wiper | 0.35 s | 0.70 s | 1.25 s |

These times are chosen. The spot is fixed at the press and checked again at contact. Moving more than 0.10 m, a hit or a lost target before the note is in place cancels, and the note stays in the hand. The wiper lifts from 0.35 s and lies on the paper at 0.95 s. A moving car, a wiper in use or missing, or an occupied driver seat refuses with an empty reach.

No vehicle has a separate wiper today, in `src` or in the GLB part names. Milestone 4 adds one hinged blade to each car model and hides any wiper drawn there.

E on a placed note opens the reading view, and left click there takes it. Taking another person's note is allowed and can be witnessed. Inventory's `take` marks a unit stolen when the taker is not its owner, so use it only for notes meant for someone else.

A sticky note falls when the local wind exceeds 10 m/s or its surface is wet above 0.30. Paper under a wiper falls above 20 m/s, or when the car passes 14 m/s. A sheet in a door gap falls above 15 m/s. Fallen paper becomes a loose object that can still be read. Rain adds wetness W = mm / 2, and legibility is 1 − W. Compare with wind-field's `speed`, which includes gusts and never exceeds 25 m/s. Its `gust` is a 0 to 1 pulse, not a speed. These limits are chosen.

### Who sees a note

Finding a note needs sight through perception. A letter of height h millimetres is readable from min(20Q, 5Q × h / 10) metres, where Q is perception's visibility from 0 to 1. At Q = 1 a 5 mm note reads from 2.5 m and 40 mm letters from 20 m. The viewer must also be within 60 degrees of the surface normal. Mirrored writing halves the range. The paper itself, unread, can be noticed at up to 20Q m.

Perception's `print` detail stops at 5Q m and ignores letter height. So probe the note as an `appearance` point, which reaches 20Q m, take Q from the row that `probe` writes to its debug array, and apply the letter range and the 60 degrees here. Put the point 0.02 m in front of the paper, so its own support does not hide it. Light is 0 on a loaded floor that is not the active room, and outdoors after dark, so nobody there sees anything. Building windows block sight. Only simulated cars' glass (0.8) and train glass (0.5) let it through.

- A person about to use the object looks at it for 0.5 s before touching it.
- The intended readers are the vehicle's permitted drivers, the door's or fridge's household, or the desk's assigned person. A greeting ("Bea," or "to Bea") narrows it to that person. Others in the household read it and leave it.
- A passer-by who can see another's note reads it with a chosen probability of 0.10 per person and note. They remember it but act only on danger.
- While the area is unloaded, the reader finds the note at each scheduled use of that object with probability 0.90.

A resident stops, takes the paper by 0.35 s, raises it by 0.95 s and reads for 0.8 + words × 60 / 238 s. The response starts then. If interrupted, they pocket a sticky note or hold a sheet, and finish when free.

### Understanding a note

A deterministic local parser uses English and French word and pattern lists from the item folder. It returns one main intent, any time, place, object, amount and name, the signature, and a confidence from 0 to 1. Matched patterns add their listed weights. The highest total wins, and ties go to the earlier table row. A total below 0.40 is unclear. "Not", "don't" or "never" within three words before a pattern moves the match to its listed opposite, or removes it. The words never instruct a script or language model. Everybody aged 7 or over reads English, because 1,297 of the 2,493 population records do not list `en`. A French note is unclear without `fr`. Role residents made by `live.ts` list `English`, not `en`, so accept both.

The chance of agreeing is a chosen p = clamp(0.35 + 0.10 × T + 0.05 × L, 0.05, 0.95), where T and L are the reader's trust and liking toward the believed author from relationships. An unknown author gives a fixed 0.20.

| Intent | What the reader does | Lasting effect |
|---|---|---|
| Danger or fact | Goes to check at once. Believes it only if true | Later notes by a proven liar are agreed to at 0.05 |
| Threat | Keeps the paper. Reports it with probability 0.50 if the author is known, else 0.25 | Insult outcome toward a known author |
| Insult | Crumples it. Confronts a known author when they next meet | Insult outcome |
| Complaint or request to stop | Complies with probability p + 0.20, up to 0.95. Otherwise ignores it or writes back | A promise if agreed |
| Request for help | Agrees with p and replies either way | A promise if agreed |
| Invitation | Agrees with p if free, and plans it. Asks back if time or place is missing | A promise if agreed |
| Apology | Accepts with p + 0.20, up to 0.95 | Accepted-apology outcome |
| Thanks or compliment | Smiles and keeps it with probability 0.50 | Only a reply counts, as one warm exchange |
| Affection | Treated as a compliment until a dating owner exists | None here |
| Offer or sale | Replies with p if they need it | None until a deal |
| Question | Answers if they know, by the reply route | Remembered |
| Drawing only | Looks for 2 s and keeps it with probability 0.30 | Remembered as a drawing |
| Unclear | Turns it over, shrugs, leaves it | Remembered as a strange note |

The reply route is the first available: speech if the known author is within 12 m, a phone message if they have the number, or a paper note where the author goes. An unknown author gets paper in the same place with probability 0.30. Replies are written 5 to 60 game minutes after reading. Dialogue may quote up to 8 of a note's words, but never one on the slur list.

Every reader gets one resident-model observation: channel `sight`, the reader as `subject`, the believed author or `null` as `actor`, `event` `note-read`, the place, and an `outcome` text with the note ID, intent and reaction. `objects` stays empty, because it accepts only registered item IDs and `books`. This item's record keeps the words. Learning the author later adds one `correction` whose `corrects` names that memory, and then applies the relationship effect.

An unsigned note is linked to the player only if the reader saw the player place it, or a witness tells them. Gossip cannot carry this: `reputation-and-gossip` accepts a fixed list of acts without notes, and only the station shove feeds it. So this item calls perception's `relay` when a witness and a reader who know each other are within 3 m. Memories with the player as actor are never trimmed, so one session or placement emits at most one visible event.

The player can talk only to a selected crowd resident with a city number, through `connections.talk`, and to Nora, through `neighbours.greet`. Milestone 5 passes the line about the note to both. Every other reader, including Bea, Ivo and Maya, says it aloud once within 3 m. Activity bodies can disappear on reset, so the line waits in the record until spoken.

Boards, windows, cars and slabs use the same parser, and only a named person replies. An owner who sees someone writing in their car's dirt objects aloud, but it is not a crime.

### Notes and boards by residents

Residents use the same tools, timings, sight and storage. Writing takes a chosen 1 s plus 0.35 s per word.

- **Dishes.** Messaging-backend defines a `dishes` topic that falls due at the later of the sighting and 30 minutes after use, but nothing publishes one. The future owner of dirty dishes must call `channel` first. Until then only the check fixture does. If the responsible housemate is out and the author is within 5 m of the fridge, the author writes a note with probability 0.35. Otherwise the topic is published and messaging sends its text. One event never produces both. The note names a person only if the author knows who did it.
- **Blocked driveway.** A vehicle that does not belong there blocks when its outline is on the driveway, or on the street in front of it or within 1.5 m of the entrance edge, for 10 minutes. A household member must see it. If the driver is within 12 m they speak. Otherwise the first time they leave a note under the wiper with probability 0.60. A second time within 30 days they leave a note and report the car to bylaw with probability 0.50, only stored until bylaw-enforcement exists. A resident driver who reads it moves the car at once and avoids that driveway for 30 days with probability 0.80. All but the 1.5 m rule are chosen.
- **Everyday notes.** The kinds are listed in Coverage. Each has at least 12 sentence patterns with variable names, times and objects, and asserts an event only if it happened.
- **Boards.** A teaching room's board shows the subject of its last class. Study rooms show problem sets, diagrams, a grid game or "do not erase". Content comes from 60 authored stroke layouts, all used in a building before one repeats that day.

## States and edge cases

- **Interruption.** A hit, fall, moving vehicle or door, loss of focus or phone call ends any state in 0.30 s. The finished part of a stroke stays.
- **Order for a stroke.** Press, `begin`, contact at 0.05 s, `markStarted`, samples, release, `markFinished`, save request. A press beyond reach moves the hand and makes no mark. If the surface disappears in mid-stroke, `markFinished` comes before `cancel`.
- **Order for a note.** Press, `begin`, `contact`, `notePlaced`, `finish`. A cancel before `notePlaced` changes nothing, and nothing after it can undo it. Inventory moves the note in the same step.
- **Walls, glass and doors.** Closed doors, panes and floors block the hand. A note on a door moves with it. One on glass is legible only from its written side.
- **Contacts.** A tool stops at the surface without force, but snow and concrete deform. Attached paper has no collision. Wet concrete does not hold a person, and takes prints once footprints-and-tracks exists.
- **Broken surfaces.** Marks go with a broken board, pane or panel, and the replacement is clean.
- **Conflicts.** Each surface's owner decides its depth, fog or dirt, and this item only the mark. Two writers' strokes stand in time order. When two people claim one place for a note, the lower simulation tick wins, then the lower resident ID, and the other goes 90 mm aside.
- **Reload.** A mark restores from its strokes and stored times, then applies the elapsed game time. Decisions due while unloaded are drawn in time order from a seed of surface ID, due minute and a fixed name. A half-placed note is in the hand. Marks on a traffic car end with it. Parked and owned vehicles keep them.
- **Time skip.** Game-clock `skip`, `elapse` and `waitUntil` advance the same rules through one `participate` entry. If one participant throws, the clock step fails for everybody, so this item catches its own errors there.
- **Weather and season.** Frost on glass is not fog and takes no marks. The fallback pours no concrete below 5 °C.
- **Saved storage is full or denied.** Marks and notes keep working, and the next checkpoint tries again without a dialog. A stored record that `accepts` rejects is protected, so that session starts empty and does not save.
- **Startup.** An error in `setup` stops every feature and the map. So catch a missing texture, model or word list here, switch off that surface kind and report it in `stats`. An error in `update` removes this item and everything that requires it for the session.
- **Surface loading fails or arrives late.** Each surface has a generation number. An older result is discarded and its tiles released. If the mark texture cannot be made, the strokes stay saved, the surface shows clean, and the next load retries once.
- **Stop and restart.** Teardown finishes the stroke, saves, removes offers, listeners and tiles, and returns tools. The host cannot restart one feature alone, so the next page load rebuilds from the save.
- **Offensive text.** The words never leave the player's computer. Residents respond to them as an insult or threat.
- **Children.** A resident under 7 looks at drawings and takes text to an adult at home.

## Interfaces

Put gameplay, the parser, word lists and `thing.ts` in `src/things/writing-and-notes/`. Put Blender sources, the board audit and the check driver in `tools/things/writing-and-notes/`. Put exports in `public/assets/things/writing-and-notes/`. Declare these in `requires`, all installed today: save-state, game-clock, environment-state, surface-weather-layer, wind-field, resident-model, relationships, perception, inventory-and-ownership, held-props-and-grips, interaction-arbitration, player-activity-state, ui-framework, character-animation, material-library and messaging-backend. An ID that is not installed stops startup, and `ctx.get` throws for any ID not in `requires`. Later owners therefore require this item and register with it.

### What this item provides

- `registerSurface(row)` takes an ID, owner, part, level, kind (board, chalk, glass, dirt, snow, concrete), a frame in metres with writable polygon, facing side, readers, and `state()` returning the kind's live value. It returns an idempotent remover. An unknown kind and different rows with one ID both throw an error naming the row.
- `registerSource(kind, adapter)` lets a later owner replace one fallback: `fog`, `dirt`, `tracks`, `concrete`, `inspect`, `hold`, `classroom`, `bylaw` or `routine`. An unknown kind or a second owner throws. The remover brings the fallback back.
- `surfaces(bounds, level)`, `marks(surfaceId)`, `notes(filter)` and `read(noteId, observer)` are pure and return copies. `read` returns text only if that observer has read the note or holds it.
- `mark`, `erase`, `placeNote`, `takeNote` and `writeNote` each take a command with producer, serial from 1, actor, game time and the expected revision of that one surface or note. They return committed, duplicate, stale, refused or disposed. A batch reads each revision just before its own command.
- `understand(text, languages)` returns the parsed meaning.
- `channel(event)` returns `note` or `message`, always the same for one occurrence key.
- `subscribe(filter, listener)` delivers `markStarted`, `markFinished`, `markErased`, `markEnded` with its cause, `notePlaced`, `noteTaken`, `noteRead`, `noteAnswered`, `noteLost`, `surfaceReady` and `surfaceFailed`, each once and after the state is readable. Events are queued and delivered at the next update. A throwing listener is reported and the others still run.
- The saved record is `waterloo.thing.1.writing-and-notes`, version 1. It holds strokes, surface keys, notes, the pen name, sheets left per pad, waiting lines, the note ID of each memory, decision serials, `channel` answers and fallback concrete panels.

Expected callers are study-and-desk-work-actions, social-roommates, quest-roommate-dispute, household-chore-actions, bylaw-enforcement and job-house-cleaner.

### What this item uses

- **[held-props-and-grips](held-props-and-grips.md).** `register(source, revision, profiles)` for marker, chalk, eraser, stick, pad and note, then `begin`, `confirm`, `finish` and `cancel` for each hold. A bare finger needs no hold.
- **[interaction-arbitration](interaction-arbitration.md).** `register({id, query, begin})`, with writing in the interact slot at 70 and placing in the primary slot. One interact offer at 240, like today's stop actions, ends writing. Report progress through its handle.
- **[ui-framework](ui-framework.md).** Escape opens the map in `src/input.ts`, and a second `installFilter` throws. So register the writing stance and the pad as this framework's surfaces, which gives them Escape, typed keys and focus. Mouse movement turns the camera through `Controls.relative`. Add a route there to the tip while writing, and handle right click, unused today.
- **[save-state](save-state.md).** Use `ctx.saved`, `accepts`, `save()`, `ctx.checkpoint()`, and `snapshot` and `watch` for status.
- **[resident-model](resident-model.md).** Use `forBody`, `get`, `household`, `known`, `recall`, `facts` and `commit(producer, serial, expected, changes, initiator)`. `serial(producer)` returns the last one used, so add 1. A commit made inside one of its notifications returns `invalid`, so queue it for the next update.
- **[relationships](relationships.md).** `apply` shares that producer serial. Its values stand: insult −2 liking and −1 trust, apology and promise +1 liking, and at most one warm exchange a day.
- **[perception](perception.md).** Use `probe` for sight, one `begin` per writing session for the visible act, and one `emit` for a session's squeaks with `R` 6 m or a placed paper at 2 m. Give each event the next serial, `world` `waterloo` and `revision` 0. `track` registers observers, not objects, so recompute the paper's point at each probe.
- **[inventory-and-ownership](inventory-and-ownership.md).** Every note, pad and tool is one unit. Its `serial(producer)` returns the next one to use. Build `expected` from `preview`. For one intended reader with a resident ID, placing is a `give` to them into an anchor place, so taking it is not theft. Any other note stays the author's until the first intended reader takes it, by `move`, not `take`. The journal is replayed at every load and never shrinks, and a note adds about four entries, so Milestone 4 must measure load time with 2,000 notes. Unloaded resident notes stay out of Inventory.
- **[messaging-backend](messaging-backend.md).** `command('send', …)` with intent `note` or `answer` for a reply, only when a phone contact exists, and `publish(topic)` for a dishes event assigned to messages.

Nothing below is installed. The linked items have only specs, the others nothing. Until an owner registers through `registerSource`, use the fallback.

| Dependency | Hook needed | Fallback now |
|---|---|---|
| [held-item-use](held-item-use.md) | Families through its `register(source, revision, families)` | Grips and arbitration offers, and Q as above |
| [classroom-kit](classroom-kit.md) | `surfaces(group)`, `places(filter)` and `changed` | Boards found by the Coverage audit, registered from their room code |
| [daily-routine-planner](daily-routine-planner.md) and [off-screen-resident-simulation](off-screen-resident-simulation.md) | A reserved plan entry, and scheduled object uses | A promise in this record, and chosen use of doors and fridges at 08:00 and 18:00, vehicles at 08:30 and 17:00 |
| bylaw-enforcement | `report(vehicle, place, time)` | A stored report |
| inspect-and-read | `inspect(objectId, face, pose)` with ready, taken and closed | The notebook camera: 0.45 s tilt, page 0.425 m from the eye. E closes it |
| rain-on-glass | `fog(paneId, side)`, a per-pane line mask input, and `fogChanged` | The fog rule below, drawn by this item |
| vehicle-paint-dirt-and-salt | `dirt(vehicleId, panel)`, line mask input, `washed`, `rained` | The dirt rule below |
| footprints-and-tracks | `groove(regionKey, polyline, width, depth)` and `trackAdded` polygons | Grooves in this item's own snow patches. Existing footsteps within 0.15 m of a stroke cut it |
| road-maintenance | `poured(slabId, polygon, time)`, `finished`, `replaced` | One seeded sidewalk panel, below |

**Fallback fog.** Inner glass temperature is T_in − 0.36 × (T_in − T_out), chosen for ordinary double glazing. The dew limit is the humidity at which that glass is at its dew point, with saturation pressure 6.112 × exp(17.62 T / (243.12 + T)). The fog target is clamp((RH − limit) / 10, 0, 1) in percentage points, approached with a time constant of 120 s rising and 300 s falling. At 21 °C inside and −10 °C outside the limit is 48.9%. No indoor humidity signal exists, and `humidityPct` is outdoor air. So rooms hold a chosen 40%, and kitchens 65% at minutes 420 to 480 and 1050 to 1170, which at 0 °C outside gives light fog of about 0.3. A bus holds a chosen 40% plus 1 point per rider in rain or snow, up to 70%.

**Fallback dirt.** Each vehicle gets a fixed base value from its ID, uniform from 0.30 to 0.90 between 1 November and 30 April and from 0.10 to 0.50 otherwise. Rain reduces it by the rule above, a wash sets it to 0, and it climbs back linearly over 14 days. These values are chosen. No vehicle dirt or salt exists in `src`, so this item draws the film over plain paint. The only car wash, an April to October chore at one home in `src/yard-life.ts`, reports nothing, so derive `washed` from the end of its `choreTime` window.

**Fallback concrete.** On each weekday from 15 April to 15 November at 5 °C or more, one existing 1.5 × 1.5 m concrete sidewalk panel is replaced at 10:00, with four cones and a tape but no crew. The date picks it from 60 panels that the audit script draws from walkable concrete at least 1.5 m wide. It stops when road-maintenance registers, and finished panels keep their marks.

### Existing code and who decides

Keep the boards, trays and markers in the engineering, health, biology, mathematics, Coutts and QNC rooms. Keep `WHITEBOARD=75` and `CHALKBOARD=76` in `src/mesh.ts`. Some boards use other materials: PAINT in `src/eng-study.ts`, PLASTER in `src/quantum-classrooms.ts`, and no board material for `writingBoard` in `src/west-furnish.ts`. Find boards in their room code, not by material alone. Authored writing baked on a board stays until its first wipe, then becomes erased strokes here. No test, selector, save key or replay changes. `src/household.ts` keeps its porch delivery, `src/yard-life.ts` its car wash, and `src/home-life.ts` the person washing dishes in the Ryan Hall kitchen at minutes 480 to 510, 765 to 795 and 1110 to 1170.

Interaction-arbitration decides what E or left click means, by slot and priority. `channel` decides whether a dishes event becomes a note or a text.

## Coverage

- **Boards.** The classroom-kit spec counts 28 writing assemblies: 8 in QNC, 10 in PAS, 6 in B2 and 4 in PHY. On 23 December 2026 `src/*.ts` held `WHITEBOARD)` 25 times in 16 files, and a whiteboard helper call or `CHALKBOARD)` 35 times in 7. These are places in code, not boards. The audit `node tools/things/writing-and-notes/audit.mjs` must load every room, list each board, and fail if one has no surface ID.
- **Glass.** Every pane within reach in loaded homes, public rooms, vehicles, buses and trains.
- **Vehicles.** Hood, roof, doors, trunk, windshield, rear and side glass of every visible car. Of the 1,595 population vehicles only `v0001` is placed in the map today.
- **Snow and concrete.** Every outdoor ground cell with enough snow, and every pour.
- **Notes.** `public/assets/population.json` holds 1,000 households. Of these 740 have more than one member and 97 contain housemates. A housemate home has a fridge note with probability 0.60 and another shared home 0.25, so 97 × 0.60 + 643 × 0.25 = 218.95 are expected. An outside door has one with probability 0.03 per household, a windshield 0.004 per vehicle and an assigned desk 0.10. These rates are chosen. Only homes `h0001` and `h0002` have a location today, so most notes stay as records until their home or vehicle is placed.
- **Kinds.** Fridge: 35% chores, 20% shopping, 15% food labels, 10% schedules, 10% thanks, 5% bills, 5% guests and quiet hours. Door: 40% missed visits, 25% parcels, 20% "back soon", 15% requests and lost pets. Windshield: 40% tight or blocking parking, 25% lights or tyres, 20% compliments, 15% bumps. Desk: 40% call back, 30% meetings, 20% borrowed items, 10% thanks. The next kind listed replaces one whose event does not exist.
- **Boards in use.** At noon on a term weekday 0.70 of teaching boards and 0.60 of study-room boards have writing. Outside term, 0.15 and 0.30.
- **Homes with a pad.** 0.80 of homes and 0.95 of offices have a pad and pen. Bookstores and convenience stores sell them.

## Art direction

Ink is slightly glossy with darker line ends, and thins above 0.8 m/s. Chalk breaks up over the board grain. Fog lines are clear, wet bands with beaded edges. Dirt lines show the real paint between thin ridges of dust. Snow grooves have broken edges, rims of 20% of the depth and blue shade. Concrete grooves have a rounded base and soft raised edge, darker while damp. Paper has fibre, a slightly curled free edge, pressed pen lines and creases. Each resident always uses one of 12 handwriting styles, made as our own single-stroke letters.

Material-library has no mask input today. Until it does, boards and glass use a film mesh 0.5 mm in front, and vehicle panels a copy of their own curved triangles. Snow and concrete move the surface mesh near the camera, so grooves cast shadow.

**Masks.** Strokes are drawn into tiles of 256 × 256 texels with coverage and colour index, two bytes per texel. Texel size is the largest of 1, 2, 4 or 8 mm that fits in one screen pixel on the surface, or 1 mm. A 2.708 × 1.736 m QNC board needs 77 tiles at 1 mm and 24 at 2 mm. The pool of 256 tiles holds one board at 1 mm and seven at 2 mm. Empty tiles are not stored. When it is full, surfaces covering the fewest pixels use the next size.

**Texture memory.** The pool is uncompressed RG8, because masks change during drawing: 32 MB, or 42.7 MB with mip levels. Paper in the world uses one 2048 × 2048 RG8 atlas at 0.5 mm per texel, 10.7 MB with mips, for 28 sheets and 12 sticky notes visible at once. The page in the hand uses 560 × 864 texels, 1.0 MB. Paper fibre, magnet and pad use three 512 × 512 KTX2 UASTC maps, 1.0 MB with mips. The desktop total is 55.4 MB. Phones use 96 tiles, or 16.0 MB with mips.

**Triangles and draws.** A sticky note has 128 triangles and a sheet 192, so 40 notes are at most 7,680. A marker has at most 600, an eraser 300, and a pad and pen 800. A wiper blade has at most 60 and is separate only on the nearest 8 cars, or 480. Snow and concrete patches are 0.5 m cells with a 10 mm grid of 5,000 triangles, at most 16 shown, or 80,000. Films add 48 for boards and panes and 6,000 for vehicle panels. The total is at most 95,908 triangles and 9 draw calls: board, glass and vehicle films, ground patches, sticky notes, sheets, wipers, held tool and held page. These limits are chosen. Today's baseline is not measured, so check 22 measures it first.

**Distance.** Groove patches change to normal detail once under one pixel deep, and paper to a flat 2-triangle sheet under 12 pixels high. Check 21 measures that no change shows.

Use referenceFor and compareReference from the [art reference set](art-reference-set.md), with the backed Arts Quad bench for paper and tools and the compact sedan for the windshield note. Without a recorded approval, label it interim.

**Limits on strokes.** Points are stored as two signed bytes in steps of 2 mm, or 0.25 mm on paper, and lines are simplified to within 1 mm, or 0.15 mm on paper. A surface holds at most 8,192 points, about 680 letters or 21,848 base64 characters. Past that the marker runs dry over 0.10 m until something is erased. The whole record is capped at 512,000 characters: 256,000 for boards, glass, dirt and snow (11 full surfaces), 128,000 for concrete at up to 1,024 points per slab (43 full slabs), and 128,000 for notes (142 of the longest). When a share is full, drop ghosts first, then resident-made content, which its seed can remake, then the player's marks nearest their natural end on unloaded surfaces. Concrete marks are never dropped. Concrete borrows from the first share, then new slabs refuse marks.

## Milestones

```json
[
  {"title": "Write, draw and erase on boards", "goal": "Players draw on a real classroom board with three colours or chalk, erase, leave ghosts, and find it unchanged after a reload."},
  {"title": "Write on fogged glass and dirty vehicles", "goal": "Finger lines form on the correct side, from outside or the driver's seat, fade, return from skin oil, and end by clearing, rain or washing, using the stated fallbacks."},
  {"title": "Write in snow and setting concrete", "goal": "A new kneeling pose and a stick make grooves with real depth, snow fills or melts them, and setting concrete keeps them for good."},
  {"title": "Compose, place and read paper notes", "goal": "The player types or draws on a pad, places, reads and takes notes on fridges, doors, desks and under a new hinged wiper, and wind and rain act on them."},
  {"title": "Residents find, understand and answer notes", "goal": "The right resident sees a note, reads it, forms one memory and responds to its meaning, author and truth, in loaded and unloaded areas."},
  {"title": "Residents write their own notes and boards", "goal": "Residents leave notes and boards for actual reasons, including dishes and blocked driveways, without duplicating messages."},
  {"title": "Cover both cities within budget", "goal": "Every eligible surface is registered, rates match Coverage, long absences resolve, and distant marks match near ones within the stated budgets."}
]
```

## Acceptance checks

### Common setup

Run `node tools/things/writing-and-notes/check.mjs N OUTPUT`, which Milestone 1 supplies and each later milestone extends. It opens the real game with `?qa` in headless Chrome with Metal at 960 × 540, scale 1, en-CA and empty storage. It applies `prime` from `src/things/capture-harness/browser.mjs` and serves `**/conditions` as `tools/things/capture-harness/run.mjs` does, with `when` `2026-10-06T12:00:00-04:00` (a Tuesday, minute 720), `seed` 421 and `sky` `Clear` unless a check says otherwise. A `when` ending in `Z` is refused. Wait for `body.ready` and `walk.things.ready`, call `walk.freeze()` and await `walk.streaming.drain()`. For a room, go near its door, then use `walk.rooms.load(layout, level)`, `walk.rooms.enter` and `room.ready`. Set the pose and `walk.chase.place(yaw, pitch)`, call `walk.update(0,true)`, and set the wide camera just before `walk.render()`. Step with `__take.advance(tick)` at 60 ticks per second. An event that takes over 90 s of real time fails.

`prime` stops mouse movement and replaces the page's timers, so checks draw with `writingQA.input` and cannot measure frame time under it.

`walk.writingQA` does not exist yet, and appears only on a loopback page with `?qa`. Milestone 1 gives it `reset`, `fixture(name)`, `input(script)`, `advance(seconds)`, `force(name, value)`, `read`, `stats`, `fault` and `compare`. `advance` runs this item's own time, because the preset clock stands still. `force` replaces what this item reads: random draws, fog, indoor humidity, dirt, snow depth, slab temperature, rain, wind, positions, scores and schedules. A `snowDepthM` pin alone does not set the surface depth. Each milestone adds its fixtures, and a reload runs `fixture` again before reading the save. Other residents and vehicles stand still. Call `registerCapture('writing-and-notes', adapter)` only when `'__take' in window`. Every check records the player camera and the wide camera.

Places are in metres east, up and south. They were calculated from the code and have not been seen in the game.

- **B** is QNC 1506 on level 1, in front of the left board. The player's feet are at (−162.6603, 2.005, −128.3244), yaw 0.463095 and pitch 0.19. The board's face centre is (−162.9652, 3.804, −128.9350), computed from `src/quantum-classrooms.ts` and the recorded room poses. The wide camera is at (−160.0895, 4.515, −127.2049), aimed at the face centre with a 60 degree field.
- **Q** is the Arts Quad paving at (46.24, 5.4864, 44.16), yaw 0.644 and pitch 0.19. The wide camera is at (46.24, 11.4864, 53.16), yaw 0, down 0.5. The `car` fixture puts a sedan's centre at (44.6035, 43.3253), at right angles to the view with its nose to the right, so its side is about 0.75 m ahead and the windshield is straight ahead. The `slab` fixture puts a 1.5 × 1.5 m panel centred at (45.6997, 43.4403), 0.90 m ahead. Both hide the two standing talkers from `src/crowd.ts` at (45.34, 42.96) and (46.57, 42.16), who are in the way.
- **K** is the Community Kitchen, building 440380006 level 1. Go to (−391.6, 72.27) first. Its fridge is a plain 1.41 × 1.877 × 0.85 m box in `laundry()` of `src/west-jerome-residence.ts`. Both fixtures put the feet 0.60 m from the face, yaw 2.3054. `fridge`: feet (−393.0333, 3.099, 75.2429), note centre (−393.4786, 4.499, 75.6451), wide camera (−391.5150, 4.999, 75.5006) aimed at the note. `window`: feet (−392.9589, 3.099, 76.8858), wide camera (−391.9942, 5.899, 76.0144) aimed at the glass at (−393.4041, 4.599, 77.2880). Both wide cameras have a 60 degree field and look past or over the player.
- **H** is the driveway at (−530.294059, 4.591663, 742.045802), yaw −0.061610 and pitch 0.48. The wide camera is 30 m above and 15 m south, yaw 0, down 1.107149. No located household lives there, so its fixture supplies the household, driver and cars.

### Checks

1. Milestone 1. Normal view at B, empty hands. With `writingQA.input`, press E at 0 s, hold the button from 1.00 s, move 200 pixels right evenly until 2.00 s, release. Expect a 0.1825 m step settled by 0.45 s, a marker in the hand, `markStarted` at 1.05 s, and one dark line 0.200 m long within 0.002 m and 3 mm wide within 1 mm. The tip and line end differ by at most 0.003 m on every frame. Press S at 3.00 s and expect movement on the next step.
2. Milestone 1. Wide view at B. Play the fixture script "hello" with 100 mm letters in blue, tap Q twice to reach the eraser and wipe its right half. Expect the hand to reach each letter, the left half untouched, and the right half at 0.04 opacity. Force the erased ink's age to 24, 36 and 48 hours and expect 0.04, 0.11 and 0.18 within 0.005. Reload and expect the same picture within check 21's limits.
3. Milestone 1. Edge case at B. Hold the button and move 2,000 pixels left with a solid barrier 0.60 m left of the body. Expect the body to stop there, the line to stop 0.50 m from its centre, and no jump. Lose focus in mid-stroke and expect the finished part to stay and the button up. Fill the board to 8,192 points and expect the next line to fade over 0.10 m, with a stored string of 21,848 characters.
4. Milestone 2. Normal view at K, `window` fixture, `when` `2026-10-06T20:00:00-04:00`, which is dark and after the dish washer's window. Force 21 °C inside, −10 °C outside and 60% indoor humidity. After `advance(600)` expect fog of 1 − exp(−600 / 120) = 0.993. Draw a line and expect clear glass 9 mm wide. With fog pinned at 1, expect a contrast of 0.526 within 0.02 at 240 s after the stroke.
5. Milestone 2. Continue from check 4 with the wide view. Set humidity to 45%. After 900 s expect fog below 0.993 × exp(−3) = 0.050 and no visible words. Set humidity to 60% again one hour later and expect the same words at about 0.25. Wipe with the palm, clear, fog again and expect nothing there.
6. Milestone 2. At Q with `car`, panel dirt forced to 0.60. Draw on the near door in the normal view and record the wide view. Expect a clean line that follows the door's curve, at contrast 0.60. Add 0.30 dirt and expect 0.60, then 0.40 and expect 0.30. In a fresh trial 5 mm of rain gives 0.60 × 0.368 = 0.221. Report `washed` from the fixture and expect no mark.
7. Milestone 2. Edge case. At Q, fog the inside of the car's side glass to 1 and draw from outside. Expect finger contact and no mark. In the driver's seat, the player's only car seat today, with that side turned to the wide camera, write "FR" on the pane and expect it reversed from outside. Force door dirt to 0.24, then 0.25, and expect no line, then a line.
8. Milestone 3. Normal view at Q with `sky` `Snow`, depth set to 0.050 m by `force`. Press E while looking at the ground 0.50 m ahead and draw a 0.30 m line. Expect the player kneeling by 0.45 s and a groove 20 mm wide and 40 mm deep with raised edges and shadow. Standing with a stick, draw 0.50 m letters and expect them readable in the wide view.
9. Milestone 3. From check 8 with melting and footprints off, add 0.0777 m of snow at the preset rate and expect the groove to end at 932 s within 10 s. In a second trial at 10 °C without snowfall expect 1,620 s within 10 s. In a third, walk across the line and expect only the stepped part to go.
10. Milestone 3. Normal and wide views at Q with `slab` at 20 °C. Write one letter each at 60, 72, 156 and 213 minutes and try again at 215 minutes. M is 0.25, 0.30, 0.65, 0.8875 and 0.896. Expect the first to close within 60 s, then depths of 6.35, 3.18 and 1.02 mm within 0.1 mm, and at 215 minutes no mark.
11. Milestone 3. Edge case. Advance the slab by 365 days, reload twice, and apply rain and snow. Expect the three letters unchanged within 0.1 mm. Pour again at 4 °C and 30 °C and expect setting at 480 and 90 minutes. Report `replaced` from the fixture and expect a smooth slab with no stored strokes.
12. Milestone 4. Normal view at K, `fridge` fixture, sticky pad in hand. Click at 0 s, type "Bea, thanks for the soup. From Alex" at 10 characters per second from 1.00 s and press Escape. Expect the page up at 0.60 s, all 35 characters handwritten on two or more lines, and the note in the hand after 0.30 s. Click the door and expect contact at 0.30 s, `notePlaced` at 0.35 s and a free hand at 0.65 s, each within one step. Press E and read the page. Type 161 characters on another note and expect 160.
13. Milestone 4. Wide view at Q with `car`, a finished sheet in hand and the windshield aimed at. Click and expect the wiper up from 0.35 s, `notePlaced` at 0.70 s, the wiper down at 0.95 s and the end at 1.25 s, with paper entering glass or blade by at most 0.002 m. Cancel a second trial at 0.60 s and expect the note in the hand and the wiper down. Place notes in the `door` and `desk` fixtures, a door panel at Q's `slab` position and the console top in QNC 1506, by the table's times.
14. Milestone 4. Edge case at Q. With a sheet under the wiper apply 1 mm of rain and expect legibility 0.50, then another 1 mm and expect unreadable run ink. On dry trials force a wind `speed` of 19.9 and 20.1 m/s and expect it to stay, then fall. Expect the same of sticky notes on the outside door at 9.9 and 10.1 m/s. Deny storage, place a note, and expect it present with no error on screen.
15. Milestone 5. Wide view at K, `fridge` fixture, with Nora (p0003) as reader and Bea (p0004) away. Their bodies stand on Lester Street today and never enter K, so the fixture supplies bodies bound to their resident IDs, hides the street ones, and gives Nora an earlier memory of the player. Place a signed note, "Nora, can you please take out the recycling tonight? Alex", as a `give` to Nora, and force liking 1 and trust 0. Expect her to look for 0.5 s, take the paper and read its ten words for 3.32 s. She agrees at 0.35 + 0.05 = 0.40: a draw of 0.399 gives a promise and a reply, and 0.401 a polite refusal. Expect exactly one memory and one `noteRead`.
16. Milestone 5. At K, normal view, run 60 fixed sentences, five for each of the 12 rows of the intent table other than drawing, including "don't", French, a sarcastic line and random letters. Require the listed intent for at least 54, no insult read as thanks or the reverse, and visibly different responses to thanks, insult, apology and threat.
17. Milestone 5. Edge case. Leave an unsigned insult while nobody sees, and expect no relationship change. In a second trial a pinned witness who knows the reader sees the placing, stands within 3 m of them and tells them through `relay`. Expect one insult outcome, −2 liking and −1 trust, still once after a reload. Place "Your lights are on" at Q with the lights off and expect the fixture's driver to check, then doubt the known author. With the area unloaded, force find draws of 0.899 and 0.901 at the first use and expect found and not found.
18. Milestone 6. Normal and wide views at K with check 15's bodies. The fixture stands in for the owner of dirty dishes: Bea leaves a pan at minute U, Nora sees it, and the fixture calls `channel` and publishes the `dishes` topic only if the answer is `message`. At U + 29 min 59 s expect no note or message. At U + 30 min, with Nora 4 m from the fridge, Bea out and a channel draw of 0.349, expect Nora to place one note naming the pan, and no message. With 0.351 expect one new entry in messaging `history` and no note. With the culprit unknown expect a note without a name.
19. Milestone 6. At H, normal and wide views. Put another resident's sedan 1.51 m from the driveway entrance edge along the street for 11 minutes, seen by a household member, and expect nothing. At 1.49 m expect no note at 9 min 59 s. After 10 minutes with a draw of 0.599 expect a note under the wiper about the blocked driveway. Return the driver and expect them to read it and drive away. On a second time within 30 days with a report draw of 0.499 expect one stored report, or one bylaw report if bylaw-enforcement is installed. Repeat at 1.49 m with the player's car and read the note by hand.
20. Milestone 6. Edge case at B. With fixture classes, end one class, begin another 20 minutes later and force wipe draws of 0.849 and 0.851. Expect a wiped and an unwiped board. Write "do not erase", use draws of 0.084 and 0.086, and expect wiped and kept. Then unload the building for three classes with fixed draws and expect the same final board as in a loaded run.
21. Milestone 7. At B, Q with snow letters, Q with a marked car, and K with a fridge note, capture the ordinary and a full-detail version from the same pose at 2, 4, 8, 16 and 32 m, where the room allows it, and from 20.7 m above, the start of the fast-travel flight. Require at least 99.9% of pixels within 8 of 255 in every channel and a mean difference of at most 1 of 255, and the same between adjacent detail levels at one pose.
22. Milestone 7. Performance, wide and normal views at B, without `prime` and unfrozen. First measure everything below on the same machine with this item switched off, because no baseline exists. Fill eight boards, place 40 notes and draw without stopping for 60 s. The limits are chosen. Allow at most 9 more calls, 95,908 more triangles, 55.4 MB more texture memory from `stats`, and rises of 0.5 ms in the median and 2.0 ms in the 99th percentile browser frame interval. The rolling `ms` of `walk.info()` does not count. Time a full save of 512,000 characters and require at most 8 ms of main-thread time.
23. Milestone 7. Edge case and map coverage. Run the audit over every room, vehicle and home record. Require a surface ID for every board, zero duplicate IDs, and both cities present for glass, vehicles, snow and notes. With seed 421 count the fridge note records of all 740 shared homes. The expected value is 218.95, standard deviation 12.0, so accept 183 to 255. Print the other counts. Place one mark or note at each of B, Q, K and H, tour them with the normal camera and require all four. Load two results for one surface in reverse order and expect the newest picture and no leaked tile.

## Out of scope

- Spray paint, tags and stickers: graffiti-stickers-and-wear and crime-graffiti.
- Fog, drops and frost: rain-on-glass and frost-and-dew. Vehicle dirt, salt and washing: vehicle-paint-dirt-and-salt and car-washes. Snow depth: surface-weather-layer. Prints and tracks: footprints-and-tracks. Slabs: road-maintenance.
- Posters, books and exhibits: inspect-and-read. Phone messages: messaging-backend.
- Wider roommate conflict: social-roommates and quest-roommate-dispute. Parking tickets: bylaw-enforcement. Towing: tow-trucks.
- Forgery for gain, posted mail and sharing writing between real players.
