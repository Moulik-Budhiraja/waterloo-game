# Using a laptop or a public computer

## Summary

The player can sit on any seat, open the laptop they own, and use it with hands that type and a screen that lights up in the world. At a lab or library computer, sitting down wakes the machine. The full-screen desktop takes over while the world keeps running, so people can speak to the player, hit them, or read the screen from behind. A resident may take a laptop left on a table. The player can chase that person, ask who saw it, and get the same laptop back.

## References

No footage could be played where this spec was written. Each timing below is read from the code, taken from a sibling spec or marked "chosen".

### Places and people

- [MFCF computer labs](https://uwaterloo.ca/math-faculty-computing-facility/services/mfcf-computer-labs), undated, read December 2026. MC 3004 has 26 machines, MC 3008 has 32 and MC 3010 has 15. Take the three rooms.
- [Which library floors have computers](https://libanswers.uwaterloo.ca/UsetheLibraryandServices/faq/141179), updated 2 October 2026. Take Dana Porter's main, 3rd and 6th floors.
- [Library computers](https://uwaterloo.ca/lib/services/computers), undated, read December 2026. Take the login and the 15 idle minutes, which `laptop-desktop-shell` uses.
- [Crime report summary, December 2014](https://uwaterloo.ca/special-constable-service/news/crime-report-summary-dec-1-2014-jan-5-2015). A campus laptop was stolen between 1:00 and 1:05 p.m. Another, taken from the MC third-floor lounge, was found later in DC. Take theft within minutes and recovery elsewhere.
- [Eiband and others, Understanding Shoulder Surfing in the Wild](https://dl.acm.org/doi/10.1145/3025453.3025636), CHI 2017, search summary only. Users noticed 7% of the incidents. Observers looked away (61%), kept looking (12.2%) or started a conversation (14.6%). Take a watcher who is easy to miss and this mix.
- [Moriarty, Crime, commitment and the responsive bystander](https://psycnet.apa.org/doiLanding?doi=10.1037%2Fh0076288), 1975, search summary only. Of people asked to watch belongings, 95% stepped in during a theft, against 20% of those not asked. Take both rates.
- [Asundi and others, Notebook computer use on a desk, lap and lap support](https://www.researchgate.net/publication/41002099_Notebook_computer_use_on_a_desk_lap_and_lap_support_Effects_on_posture_performance_and_comfort), 2010, search summary only. Take 6° more head tilt and 8° more wrist extension on a lap.
- [Laptop ergonomics guide](https://laptopneck.com/guides/laptop-ergonomics/), undated, read December 2026. Take the viewing distance of 50 to 100 cm.

### Games

- [De Santa Residence, GTA Wiki](https://gta.fandom.com/wiki/De_Santa_Residence), undated, search summary only. Take GTA V's direct change from body to full-screen page with no menu between.
- [Watch Dogs review, EGM](https://egmnow.com/egm-review-watch-dogs/), 2014, search summary only. Take the danger of not seeing what is behind you.

### In this project

- `design/specs/laptop-desktop-shell.md`, `held-item-use.md`, `pick-up-and-hold.md`, `home-electronics.md`, `computer-lab-kit.md`, `pickpocket-and-snatch.md`, `productivity-apps.md`, `everyday-motion-library.md`, `sitting-leaning-lying-poses.md`, `third-person-camera.md` and `performance-budget.md`. `sit-anywhere` has no spec, so its wishlist entry was used.
- The source files and features named below.

**Count from footage before tuning.** (1) GTA V safehouse computer: first movement to hands at rest, and to the page. (2) Leaving it: key press to normal camera. (3) Any laptop opening: lid contact to lid at rest.

## Player experience

**At a public computer.** I press E at a computer in Dana Porter. I sit, my hands go to the keyboard and the monitor wakes. The camera eases in, and the sign-in page fills my view with no second press. Escape puts me back in the chair, and the monitor still shows a small, soft version of my work.

**With my own laptop.** I sit at a café table and tap Q until the laptop is in my hands. I left click, set it down and lift the lid. The screen lights my hands and the desktop opens. On a bench it sits on my thighs. If books cover the desk, it stays in my hands.

**While I work.** I still hear the room. A friend says my name and the words appear over the desktop. I can stand and answer, or ignore them. If someone punches me, the desktop is gone at once.

**Being watched.** Steps end behind my chair, and a faint shape appears in the gloss of my screen. If I turn, they usually look away. One may ask what I am working on.

**Leaving it behind.** I press E and stand. The laptop stays on the table, open and lit. A coffee run is usually safe, but after half an hour in a busy room the table may be empty. If I am near, I see a real person walk off with it, and I can run after them.

**A good version** never makes me wait for a hand, and the thief was already in the room.

**A bad version** cuts to a menu, puts hands through the keyboard, teleports the laptop, announces the theft in a pop-up, or lets someone read my screen through a wall.

## Behaviour and numbers

Distances are metres unless stated. Game time normally runs at one game minute per real minute, as `src/things/game-clock/live.ts` does. When the player or the capture harness has pinned the time, no per-minute draw below happens by itself. Game minutes use the clock's instant, and seconds use simulated frame time.

### Which computer a press uses

The choice is fixed at the press.

1. **The seat belongs to a public computer.** Sitting starts it with no second press.
2. **The laptop is in hand and the player is seated.** Left click runs the surface test below.
3. **The laptop is in hand and the player is standing.** Left click only shows "Sit down to use the laptop" for 2.0 s (chosen). It never throws a punch.
4. **The laptop is open in front of the seated player with the desktop closed.** Left click returns to the desktop.
5. **The laptop is in the backpack.** The phone's present laptop choice only opens a page. Milestone 2 makes it run the taking-out and opening sequence as Open laptop, and adds a second choice, Put laptop away. These are the only way until `held-item-use` is built, and show only while the player physically has the unit.

Today a click with a laptop in hand does nothing: `equipment` in `src/main.ts` returns no offers when seated and the unit has no use. Milestone 2 registers a `primary` offer with `interaction-arbitration` for rows 2 to 4. Its `item` must equal the held item.

To use the laptop at a public computer, press Escape, then take it out.

### Surface test

The laptop needs a flat rectangle 0.32 wide and 0.22 deep, from the present unit's size of 320 × 220 × 24 mm. A `home-electronics` model uses its own width and depth.

- Search ahead of the seat point from 0.300 to 0.625 in steps of 0.025, first straight ahead, then 0.18 to the left, then 0.18 to the right. Take the first position that passes. The sideways limit is chosen to keep both hands on the keys.
- Sample a grid of four across by three deep, at −0.15, −0.05, 0.05 and 0.15 across and −0.10, 0 and 0.10 deep. Every sample must hit an upward surface between 0.50 and 0.95 above the seat's floor.
- The highest surface at all twelve samples must agree within 6 mm.
- The space up to 0.25 above it must be empty, for an open 0.22 lid plus 30 mm. Any object, another person's reach or another laptop there fails the position.

If a position passes, the laptop goes there. If a tabletop exists but no position passes, nothing moves and "There's no room on the desk" shows for 2.0 s. This includes a tabletop with less than 0.02 of space above the thighs. If no sample finds a tabletop, the laptop goes on the lap.

The lap position is 0.30 ahead of the seat point and 0.60 above its floor, chosen from a 0.46 seat and a 0.14 thigh. The body uses 6° more head tilt and 8° more wrist extension than at a desk. When `sitting-leaning-lying-poses` is built, use its thigh surface.

### Opening the laptop

Time 0 is the left click. All values are chosen unless a source is given.

| Time (s) | What happens |
|---|---|
| 0.00 | The surface is fixed. The activity operation `use`, owner `devices`, begins. The laptop leaves the carried pose. |
| 0.45 | The base touches the surface with one soft tap, matching the 450 ms contact in `home-electronics`. The right hand moves to the front edge of the lid. |
| 0.60 | The screen starts to wake and the camera push begins. The lid turns to 110° in 0.35 s, from `home-electronics`, with an ease in and out. On the lap it stops at 100°. |
| 0.95 | The lid stops at full brightness. The operation finishes, then `desktop.open({kind:'laptop',unit})` is called in the same step. |
| 1.20 | Both hands rest on the keys. |

The operation must finish first, because the activity rules refuse a menu during one. From the phone choice, close the phone first: `use` by `devices` is refused while the phone has focus.

Begin with `movement: 'cancel-on-move'`, since the default is `anchored`, and a target other than `gesture`. Add this item's subtype to the list in `route()` of `src/things/player-activity-state/live.ts`, or E will not cancel it.

- **Release** and holding do nothing. **A second click** before 0.95 is ignored, not buffered.
- **Cancel before 0.45** (movement, jump, E, a blow, custody): the laptop returns to the carried pose in 0.10 s, from `held-item-use`. Nothing is saved and the desktop never opens.
- **Cancel from 0.45 to 0.95:** the laptop stays on the surface and the lid closes at the same rate from its present angle.
- **After 0.95** only closing or leaving applies. The event `opened` is sent once, at 0.95.

`held-item-use` owns taking the laptop out of the pack (0.54 or 0.78 s). In the fallback, this item plays a fixed 0.78 s take-out and commits `hold` at its end. It must be a `use` operation, since `pickup` and `drop` are refused while seated.

### Sitting at a public computer

Time 0 is the step in which `life.seat` is set. The 1.50 s wake belongs to `laptop-desktop-shell`.

- **0.00 s:** call `setOccupied(station,'player')`. The hands begin to move.
- **0.35 s:** the left hand is on the keyboard and the right on the mouse (chosen).
- **1.16 s:** the camera push begins, 0.34 s before the desktop.
- **1.50 s:** the shell opens the desktop.

If the player stands, shifts seat or opens the phone before 1.50, the push stops and returns, and the shell cancels its own opening. Without the shell, this item opens the present Computer page at 1.50. Today a seat is refused only while a resident stands or sits within 0.494 m of it.

### Camera

Use `detail.look` in `src/close-view.ts` with the screen's rectangle. At its present rates the push takes 1 ÷ 2.95 = 0.339 s and the return 1 ÷ 4.45 = 0.225 s. The push stops 0.82 from a 0.55 × 0.319 monitor. It clamps every distance to 0.82 to 2.16, so add an optional `distance` to `Inspection` in `src/actions.ts` that skips the clamp, and pass 0.55 for a laptop (chosen from the 50 to 100 cm guide). The lens stays within 34 to 77 degrees.

Call `look` after the seat has moved the player, because the view ends when they move over 0.105. It also ends when something solid blocks the line from 1.37 above the floor to the screen. Then there is no push, and the desktop still opens on time. Do not set `dismiss`, which would hide every other offer.

Pass `seconds` as infinite, so that the desktop closing releases the view, not the default 8 s limit. With reduced motion, cut instead. When `third-person-camera` is built, ask through `requestView`.

### Leaving, closing and standing

- **Escape or Leave** closes the desktop. The player stays seated with their hands beside the keys, and the laptop stays open.
- **Q** with the laptop open in front of the player packs it. The lid shuts in 0.30 s (chosen), the hands lift it at 0.45 and `held-item-use` finishes its change.
- **E, forward, back or jump** stands the player up. On a table, the laptop stays open where it is and is anchored in the world in the same step. On a lap, the lid shuts in 0.30 s and the laptop stays in both hands. If the player also holds food or a book, `src/life.ts` gives E to that first.
- **A or D** on a seat joined to a neighbour slides the player there in 0.328 s. A table laptop is anchored as on standing. A lap laptop shuts and moves along. At the end of a row the outward key does nothing. With no joined neighbour at all, A and D stand the player up.
- **Fast travel** calls `life.reset()`, which clears the seat without `stand()`, so watch `life.seat` too. Today `travel()` in `src/main.ts` refuses a trip while the hands hold a load, so a carried laptop must be packed first.
- **Collecting it.** Within 1.6 of the laptop and 0.65 in height, the present bag reach in `src/encounters.ts`, E offers "Pick up laptop". The lid shuts from 0.10 to 0.40 s after the press, and the unit is held again at contact, 0.45 s.
- **Sitting again at the same seat** with the laptop still there holds it again without a press. Left click opens the desktop.

A public computer stays signed in and taken after the player stands, until the shell's 15 minutes pass.

### Hands

The hands follow the player's real input. All times are chosen unless a source is given.

- **A key press that edits text:** one finger of the nearer hand goes down 4 mm and returns within 0.08 s. For faster keys the next finger starts before the last returns, and no press is dropped.
- **Nothing for 0.60 s:** the fingers rest on the keys. After 6 s the posture changes from `desk-forward` to `desk-back` or `desk-chin`.
- **Pointer on a public computer:** the right hand is on the mouse within 0.25 s, and the mouse moves up to 60 mm.
- **Pointer on a laptop:** the right index finger is on the trackpad within 0.15 s.
- **`play(seconds)` from another item:** one press each 0.24 s, the mean in `everyday-motion-library`.

Read `typing`, `reading`, `running` or `idle` from `productivity-apps.activity()` when it exists. Until then, listen to the desktop's key and pointer events. This item receives only that a key was pressed and its half of the keyboard, never text.

Each press plays one of eight quiet key sounds, never the same twice in a row. A laptop key is 34 dB at 1 m and a lab keyboard 40 dB (chosen). Each wrist must stay within 15 mm of its target key row, and no fingertip may be more than 2 mm below a key top.

Until the motion library is built, use the arms of `studyPose` in `src/study-terrace.ts`, and move its hands to the key rows with `reach` and `wrist` from `src/gestures.ts`.

### The lit screen

- The laptop screen shows the shell's world picture: up to two redraws a second, within 12 m, with no private words.
- The present monitors are baked into the room's merged mesh with one fixed picture and cannot change alone. Milestone 1 lays one plain lit quad 1 mm in front of the player's monitor from the wake. Milestone 3 gives it the picture.
- White is 120 cd/m² for both kinds, from `home-electronics`. A 14 inch 16:10 screen is 0.302 × 0.188 = 0.0568 m², so it gives 120 × 0.0568 = 6.8 cd straight ahead. At 0.55 that is 6.8 ÷ 0.3025 = 22.5 lux on the face. A 0.55 × 0.319 monitor gives 120 × 0.1755 = 21.1 cd, which is 37.4 lux at 0.75.
- Light on the player's hands and face comes from one pooled light with no shadow, in the picture's mean colour, at the device in use. Create it at load with zero intensity, so that opening a laptop never recompiles materials. `src` creates no point, spot or area light today, so its cost on every lit material is unmeasured: time it first. If it breaks the budget, light only the hands, face and laptop with a term in their own materials.
- A locked or sleeping laptop dims to zero in 0.40 s. An idle open laptop sleeps after 10 game minutes, when the shell locks it.
- Without the shell, show one still page of plain blocks with no words, at the same brightness.

### Interruptions

- **A blow, push, bite or vehicle contact:** call `desktop.leave('interrupted')` in the same step. The hands leave the keys within 0.10 s and the camera returns in 0.225 s. On a table the laptop stays. On a lap it slides to the floor 0.35 ahead of the seat, shut and undamaged (chosen). If the player is knocked down, a table laptop is anchored where it is.
- **Someone starts to talk to the player:** the words show in the built caption band, which the shell places above its taskbar, with the voice from the speaker's direction. The desktop stays open. The speaker waits 8 s (chosen), then gives up without losing trust.
- **Building alarm or closing notice:** the same caption and sound, with the shell's closing rule.
- **Arrest or custody:** `desktop.leave('interrupted')`. The laptop is anchored if on a table and held if on a lap.
- **Power cut:** a public computer goes dark at once. A laptop continues on battery.
- **Phone call:** the shell and phone decide.

A friend is a resident whose trust in the player is above 0. If one is within 6 m and can see the player's face, they speak with probability 0.05 each game minute, then wait 10 game minutes. These are chosen, giving 1 − 0.95^10 = 40% in ten minutes.

No resident starts a conversation today, and `city.voice.turn` speaks only while a talk panel is open. Milestone 4 delivers this with the voice service's `speak(request)` and a caption. Only packed takes have sound, so a line without one is caption only. To answer, the player must stand: `talk()` in `src/connections.ts` refuses a seated player, and needs a resident in `crowd.selected`, within 3 m, in clear sight and not in an encounter.

A blow is found by `encounters.hurt` increasing. The present code already closes the phone panel then, but leaves the player seated.

### Watching over the shoulder

**What can be read.** Give the screen two perception points, 0.03 in front of its centre so that its own frame does not hide them. Both have `detail: 'print'`, the outward `normal` and a new `selfLit` flag, which makes `resolve` in `senses.ts` count the light on the point as 1. Without it a dark room hides a lit screen, and indoor light reads 0 outside the active room or before its light map loads. The roles must differ: `app` has `V: 1` and `words` has `V: 0.5`. A sleeping screen has no points.

- The observer must be conscious, facing it within 55° sideways and 45° up or down, and within 60° of the screen's normal.
- `app` is seen within 5 m × `q`, perception's present limit for print.
- `words` is seen within 2.5 m × `q`, because its `V` halves the limit. This is chosen from a 5 arcminute eye test: 2.5 m × tan 5′ = 3.6 mm letters.
- `q` is the product of light, visibility, transmission and weather: 0.5 in fog, 0.75 in rain or snow, and 1 under shelter. A wall, closed door or any furniture barrier makes it 0. One clear pane makes it 0.8, so the limits become 4.0 and 2.0, but only vehicles have clear panes today. Room glass with a barrier counts as wall, and people never block sight.

**Who comes.** While the screen is lit and the player is seated, make one draw each game minute. Let `n` be the residents within 12 m on the same floor who are conscious, adult, free to walk, not staff on duty and not in an encounter. The probability is `0.01 × min(n, 6)`. After a visit wait 5 game minutes. These are chosen: a busy room gives one watcher in about 1 ÷ 0.06 = 16.7 minutes.

The watcher is drawn evenly from those `n`. They walk at 1.33 m/s to a point 1.40 behind the seat and 0.45 to one side, the free side nearest them. It must be at least 0.66 from the player's saved standing place, so standing up never puts two bodies together. If neither side is free and readable, drop the visit. They stay 4 to 9 s, drawn evenly, and then go back.

**Moving a resident.** Both watchers and thieves use this path.

- A route from a seated resident's chair fails, because it is inside a barrier. First move them to the nearest point within 1.0 that is clear at radius 0.3.
- `plan(request)` only finds a route. Await `handle.result`, then call `guide(id, handle, heading)`, which writes `crowd.guidance` each step.
- The guidance row is released one step after arrival, cancel or failure, and the resident would snap back to their chair. Write this item's own row for each pause, and release it only after they are home.
- A guided resident takes the action `walk` at the next crowd scan, at most 0.228 s later. Perception then puts their eye at 1.58, not the seated 1.15. This holds only while they are in `crowd.selected`.
- `encounters.unavailable(id)` hides a resident. Use it only for a thief who is away. The damage model already owns that one shared hook, so wrap it and restore it. Leave the same ID out of this item's own perception results, which would still place them in their chair.

**What the player notices.** The watcher's last two steps are heard from their true position. Within 2.5 m, a soft head-and-shoulders shape shows in the screen's gloss on their side, at 8% opacity, fading in over 0.6 s (chosen to be easy to miss). It blocks no clicks. A screen reader or high contrast setting adds the caption "Someone is behind you".

**Being caught.** If the player's camera faces within 35° of the watcher's head while the desktop is closed, the watcher reacts once, 0.40 s later. They look away and walk off after 1 s (61%), keep looking for 3 s more (12%), say "What are you working on?" or a line for the app they saw (15%), or leave at once (12%, chosen to fill the sum). The others follow the study.

**What it changes.** The event `watched` gives the resident, the device, the app's ID and whether words were readable. The resident's memory stores one `resident-model` observation: subject and actor `player`, channel `sight`, event `laptop-watched`, `place` the building and level, `outcome` the app ID and `objects: []`. That list accepts only `books` and known resident items, so a laptop unit ID there makes the whole commit `invalid`. Use the next serial and revisions read just before. The resident may mention it when the player talks to them within a day. Gossip does not carry it, and no password is learned.

### An unattended laptop

A laptop is **left** when it is anchored in the world. It is **unattended** when the player is more than 4.0 away, or a wall or closed door has blocked the line for more than 5 s. Perception counts glass and furniture as walls, so test only this item's list of `wall`, `door` and `floor` layers without them. Coming back within 4.0 with a clear line ends this at once. The first 30 s unattended are always safe. All are chosen.

**Who steals.** Each adult resident has a fixed draw from their ID, and one in ten is an opportunist (chosen). Friends, staff on duty, children, sleepers, injured people and anyone in an encounter never count. Let `w` be the opportunists on the same floor who can see the laptop within 12 m and can walk to it.

**When.** After the safe period, make one draw at each game minute with probability `0.015 × min(w, 4)`.

With `w` = 1 that is 0.015 a minute: 7.3% in 5 minutes, 14.0% in 10 and 36.5% in 30. With 4 or more it is 0.060: 26.6%, 46.1% and 84.4%. With 0 it is never. These are chosen, not measured, and a real library is safer.

**How.** The thief is drawn evenly from those `w`. All times are from the draw.

1. They walk at 1.33 m/s to the nearest point within 0.90 of the laptop's centre that is clear at radius 0.3.
2. On arrival they look left and right for 0.60 s.
3. They reach, with contact 0.45 s later. At contact one inventory `take` moves the unit to their `right` hand, and `stolen` is sent. `take` needs the thief as actor and a `case`, `location` and `place`.
4. An open lid shuts from 0.10 to 0.40 s after contact.
5. They walk to the floor's exit at 1.33 m/s with the laptop under one arm.

The game has no "exit" object. Use the nearest reachable street door, stair foot in `room.stairs` or lift stop on that floor.

If the player comes within 4.0 with a clear line before contact, or picks the laptop up first, the thief looks away and goes back. Nothing is recorded.

**Bystanders.** At step 2, the nearest other resident who can see the thief and the laptop makes one draw. With probability 0.20 they call out "Hey, is that yours?" and the thief gives up. Someone asked to watch it makes the draw instead, with probability 0.95. The player asks by standing and talking to anyone within 6 m of the laptop while it is on a table: "Can you watch my laptop?" They agree if their trust is 0, the default, or more. They watch for 30 game minutes or until they leave. In a busy room the 10-minute risk falls from 46.1% before bystanders to 1 − (1 − 0.06 × 0.05)^10 = 3.0%.

**While the player is away.** When the floor unloads, keep the last `w` and up to eight candidates. Draw per elapsed game minute with the same formula, for at most 1,440 minutes. A hit skips the walk and commits the same `take`. An asked watcher still makes their draw.

**At closing.** No campus building has closing times today: `building-access-hours` will supply them, and until then only the test control closes one. If the building closes with the laptop inside, it goes to that building's service desk. One commit holds two inventory changes: `lose` with the player as actor, then `lodge` with the same case and a world place at the desk. E at the desk offers "Collect my laptop", which uses `recover` with that case, because a plain `hold` leaves the loss mark. This item's own desk list starts with the IST Service Desk on Dana Porter's level 2. It has no staff, so the offer is on the desk itself. In a building with no row the laptop stays on the table, with no draws while closed.

### Chase and recovery

- The thief notices the player when they can see the player coming within 8 m at more than 2.2 m/s, or when the player calls out. They then run at 3.55 m/s, the present fleeing speed. The player runs at 5.8, so an 8 m lead lasts 8 ÷ (5.8 − 3.55) = 3.6 s.
- Indoors the run is a new navigation route at that pace, because `Encounters.step` refuses points inside buildings. Do not set `crowd.flee`, which would cancel the route.
- Within 1.6 of a thief holding the laptop, E offers "Take back laptop", with contact 0.45 s later. If `character(id).resolve` is 0.47 or less, they let go and the unit returns through `recover`. Above 0.47, where residents fight back today, they pull away: the hand slips, the thief gains 1.0 m, and the offer returns after 1.5 s. The second hold always succeeds. These three rules are chosen.
- A blow that starts an encounter cancels the route and makes the thief drop it. Encounters drop only satchels today, so this is new. It lands shut 0.35 beside them, and E collects it through `recover`, which clears the theft.
- The thief is **away** after reaching the floor's exit, or after 10 s more than 11 m from the player and out of sight. Their usual place stays empty for 60 game minutes. Then they are back with the laptop in their hand and marked stolen, since a resident's satchel is only 300 mm long. Talking to them offers "That's my laptop", with the same resolve rule. After 3 game days the unit passes to `stolen-goods-and-pawn`. Until that exists they keep it.
- **Witnesses** come from perception's own `prepare(sample, poses, time)`, with the thief as actor, action `transfer`, and the points `hand` and `object` at detail `action`. `commit()` publishes it, and `facts` lists who saw both. Do not use `Actions.prepare`, whose actor is always the player. Detail `action` reaches 10 m × `q`, so in a dark room there may be no witness. Gossip carries only the shove story. For one game day, talking to a witness offers "Did you see who took my laptop?" They give the thief's clothing colour and direction, and the name if they know it.

The three questions are new. `talk()` builds its choices itself, so milestone 5 adds one hook there that returns extra choices for the resident.

## States and edge cases

Each state gives where the unit is, then what ends it.

- **Packed:** in the pack. Q or the phone choice.
- **Carried:** held, shut. Seated click, or Q.
- **Opening:** held. 0.95 s, or cancel.
- **In use:** held, desktop open. Escape or interruption.
- **Resting:** held, lid open, desktop closed. Click, Q or E.
- **Left:** anchored in the world. Collecting, theft or closing.
- **Being taken:** anchored. Contact, or the thief stops.
- **Stolen:** held by a resident. Recovery, drop or hand-over.
- **At the desk:** lodged. Collecting.

A unit in use stays held even though it rests on the table, because the desktop's sign-in needs physical access and an anchored unit has none.

- **A refused inventory change.** If anchoring fails on standing, the laptop shuts and stays in the hands. If `take` fails, the thief leaves empty-handed with no event. If `hold` fails on collecting, the laptop stays on the table.
- **A late result.** Every sequence has a generation number, and results for an old one are dropped. If `desktop.open` returns after the player stands, call `leave('interrupted')`.
- **The desktop refuses to open** (custody, another menu, broken screen). The laptop stays open and resting. Show the shell's message.
- **The model has not loaded.** The sequence waits at time 0, up to 2.0 s, then cancels with the laptop still carried.
- **The route fails.** A thief or watcher with no route within 12 s goes back. A thief holding the laptop who cannot reach an exit becomes away once out of sight, or after 60 s.
- **The table is destroyed.** A left laptop falls to the floor below, shut. Its condition is for `damage-model`.
- **The room is rebuilt or streamed out.** The anchor holds the place, level and position, so the laptop returns within 1 mm.
- **Saved while opening.** Reload gives the last committed state: carried before 0.45 s, resting in front of the seated player after it. The desktop does not reopen by itself.
- **Reload with a left laptop.** It keeps its lid angle, safe period, watcher and draw number. Elapsed draws are not repeated. With a thief on the move, the thief becomes away and holds the unit.
- **Skipping time** runs the elapsed draws in order and stops at the first hit.
- **Fast travel or driving away** counts as unattended.
- **Several laptops.** The player has one today. Up to four can be left. A fifth stays held.
- **Rain and snow outdoors.** Without a roof, the click shows "It's too wet here." Rain does not damage a left laptop here. Test outdoor tables with the live furniture mesh.
- **Moving seats** on a bus or train have only a lap position. Leaving always takes the laptop along.
- **Night.** Sight of the laptop follows perception: one point 0.10 above its base with detail `appearance`, plus the `app` point while the screen is lit. So in a dark room only a lit screen draws a thief.
- **Startup.** One feature that throws during setup stops every feature and the map. Load the model after setup, catch its failure, and draw the present `Notebook` instead.
- **Seasons** change only the outdoor weather rule. **Residents using laptops** keep their present pose.

When two rules could decide:

- The body: a fall, custody or an encounter wins over any sequence here.
- The screen: the shell decides, but a broken or unpowered device wins.
- The seat: `life.seat` or `sit-anywhere` decides.
- The unit: the inventory's committed result wins.

## Interfaces

### Module

Code goes in `src/things/laptop-and-computer-use/`: `surface.ts`, `sequence.ts` (timelines), `hands.ts`, `screen.ts`, `watch.ts`, `left.ts` (unattended rules), `thief.ts` and `thing.ts`. The tool goes in `tools/things/laptop-and-computer-use/` and the model in `public/assets/things/laptop-and-computer-use/`.

It requires only features that exist now: `resident-model`, `inventory-and-ownership`, `perception`, `navigation`, `player-activity-state`, `interaction-arbitration`, `held-props-and-grips`, `voice-pipeline`, `subtitles-and-captions`, `game-clock`, `save-state` and `capture-harness`. An unknown name in `requires` stops the whole game, so look up unbuilt ones when needed and use the fallback. It provides the service `laptop-and-computer-use`, version 1.

```ts
read(): {state, unit?, station?, lid, surface: 'table'|'lap'|'station', hands, watchers, left: Left[]}
surface(seat, size): {kind: 'table'|'lap'|'blocked', point?, side?, height?}  // pure
open(unit): Result            // the same sequence as a click
close(): Result
play(seconds, hands: 'type'|'mouse'): () => void   // body only, returns a stop function
exposed(): {device, app, watched: boolean, unattended: boolean}
askWatch(residentId, unit): Result
steal(residentId, unit): Result                    // for quests, starts at step 1
subscribe(filter, fn): () => void
```

Events are `opened`, `closed`, `interrupted`, `left`, `collected`, `watched`, `caught`, `approached`, `stolen`, `recovered` and `lodged`. Each has the unit or station, the actor, the game minute and a serial. Queue events and send them on the update after the commit, because inventory listeners run inside it. A failing listener is logged and does not stop the others. `Result` is `{ok:true}` or `{ok:false, reason}`. An unknown unit, resident, event name or hand kind returns or throws a reason.

### What it uses

| From | Used | Until it is built |
|---|---|---|
| `sit-anywhere` | Seat point, facing, end of sitting, start of standing. No spec exists. | `life.seat`, `life.stand`, `life.shift` in `src/life.ts` |
| `held-item-use` | `HeldUse.register` with family `laptop`, both hands, `cancel` | The phone choice Open laptop |
| `laptop-desktop-shell` | `open`, `leave`, `sessionAt`, `picture`, `subscribe` | The present phone pages `Laptop` and `Computer`, and the still page |
| `home-electronics` | `laptop-14`, `laptop-15`, `setInput` | This item's one model |
| `computer-lab-kit` | `stations`, `setOccupied`, `screenSurface` | `workstation` in `src/furniture.ts`, key centre 0.114 toward the seat and 0.777 high |
| `pick-up-and-hold` | `Pickup` for collecting | The collect sequence above |
| `pickpocket-and-snatch` | `source` adapters for its `thefts` list | This item's own list |

Four more are built today:

- `perception`: `probe` and `prepare`. Add `selfLit` to `Point` in `senses.ts`.
- `navigation`: `plan`, `guide` and `cancel`, profile `walk`, pace 1.33 or 3.55.
- `inventory-and-ownership`: `hold`, `stow`, `drop`, `take`, `lose`, `lodge` and `recover`.
- `held-props-and-grips`: carried pose and grip. Add a laptop profile in `profiles.ts`.

**Inventory authority.** `take`, `lose`, `lodge` and `recover` are accepted only from the producer that issued the unit. The holder may also commit `hold`, `stow` and `drop`, but use one path for all. The present laptop is `book.units.fold`, issued by the city's property code. Add the actions `rest`, `collect`, `steal`, `recover` and `lodge` for it in `bindCity` in `src/things/inventory-and-ownership/city.ts`, which already has the combined commit `settle`. Read every `expected` revision just before the commit. A world place needs `{anchor, city, room, level, xyz, q}` with a unit quaternion.

**Interaction offers.** "Pick up laptop" and "Take back laptop" use the slot `interact` and priority 170. Today's values are 100 for talk, 120 for seats, 160 for doors and 240 for standing. Aim rank is compared first. Register one provider with `query`, `begin` and `cancel`. `begin` returns `'pending'`, then the sequence reports `contact`, `commit` and `finish`. Only one is ever offered for a unit.

**Activity.** All sequences are operations of the owner `devices`. `controls.reconcile` in `src/main.ts` takes the carried load from `city.propHands`. Extend that function so it returns a carried laptop as kind `prop` with two hands, or it is cleared. Never return a resting laptop.

### Existing code

- **Replace** the `Working` mesh and the fixed position (−19.51, 7.545, 46.47) in `src/device-services.ts`. `tick()` shows it only at one seat. Keep `Notebook` and `Mobile`, which the market and the phone use.
- **Do not widen** `pc`, which is true only near (−19.936, 47.16). It also controls leaving the phone on that desk, whose mesh, text and inventory place are fixed there. Add a separate `station` test from the seat's workstation, and use it for Use computer and for `terminal`, which clears when the player leaves the station.
- **Extend** `src/actions.ts` and `src/close-view.ts` (distance), `src/connections.ts` (extra talk choices), `src/main.ts` (offers, hands, `walk.laptopQA`) and `src/things/player-activity-state/live.ts` (E cancels).
- **Keep** `client`, which `src/connections.ts`, `src/recovery.ts`, `src/things/messaging-backend/thing.ts` and `src/things/phone-network-and-numbers/live.ts` read.
- **Keep** the `laptop` prop in `src/furniture.ts`. 43 calls in `src` place it, and the player can use none of them.
- **Do not call** `city.state.incident` when a resident steals from the player. It fines the player.
- **Tests that must keep passing:** in `tests/`, `device-market`, `device-rival`, `custody`, `inventory-and-ownership` and `player-activity-state`, all `.test.mjs`. None uses `Working` or the laptop page. `tools/world/findings/system-devices-play/replay.mjs` uses both and must be run again.

### Hooks for later items

- `laptop-desktop-shell`: calls to `open` as the lid stops, and `leave` with `interrupted` or `taken`.
- `job-co-op-software-developer`, `job-office-worker` and `hobby-coding-side-projects`: `play`, `exposed`, `opened` and `closed`.
- `comp-hackathon` and `event-hack-the-north`: `surface` for a team table, `askWatch` for teammates.
- `job-it-help-desk` and `quest-fix-it`: `surface` and `open` for another person's unit, when the inventory permits it.
- `stolen-device-contents`, `stolen-goods-and-pawn` and `crime-catalogue`: `stolen` and `recovered`, with case, minute and thief.

### Saved state

Save version 1 holds up to four left units. Each has the unit ID, lid angle, unattended minutes, safe seconds left, watcher and end minute, candidates, last draw number and case. It also holds up to 16 open thefts and the last watcher minute. The inventory holds the unit's place. A record whose unit is not anchored is dropped on load.

### Test controls

None of these exists today. Milestone 1 adds `walk.laptopQA` to the `walk` object in `src/main.ts`, present only with `?qa`, and the capture adapter `laptop-and-computer-use` with `prepare`, `ready`, `target`, `observe` and `dispose`. Observations hold only finite numbers, text, lists and plain objects. Each milestone adds the controls its checks name.

- `issue()` gives the player the present laptop through the city's own purchase path. `carry()` commits `hold` for it. `sit(x, z)` sits at the nearest seat within 0.10 m. `click()` and `key(code)` send one input at the next step. Use `key('KeyQ')` for Q, which the harness's case inputs do not allow.
- `read()` returns the state, times, lid angle, distances from hands to keys, light level and the event list.
- `resident(id, {x, z, yaw, resolve, trust, opportunist})` holds one resident at a pose. `population(false)` hides all others and stops perception reading them.
- `hit(id)` calls `encounters.damage` with that resident as source. `speak(id)` starts milestone 4's speech.
- `force({watch, thief, bystander, reaction, stay, resolve})` fixes any draw. `minute(n)` runs `n` draws and also advances the safe period, watcher expiry and the 60-minute and 3-day timers, because the harness pins the clock. `close(ref)` closes a building.
- `probe(observer, layers)` runs perception's own test on the screen points with a staged observer and barriers. `census()` reports the coverage counts.

## Coverage

The rule covers every seat, with no approved list.

**Laptop seats.** The game's real `Room` objects were built in Node and the surface test above was run at every indoor seat: 346 rooms and 18,845 + 2,991 + 10,309 = 32,145 seats.

- **Table, 18,845 seats (58.6%).** 18,021 work straight ahead, 414 to one side and 410 to the other. Most tables are 0.74 to 0.80 high.
- **No room, 2,991 seats (9.3%).** Most have a monitor or a resident's things.
- **Lap, 10,309 seats (32.1%).** Lecture seats, sofas and benches.

Table, no room and lap by building: PSE 1,693, 144 and 31. MC 1,685, 341 and 360. RCH 1,482, 8 and 294. DC 602, 284 and 11. Dana Porter (LIB) 500, 58 and 21. SLC 445, 19 and 96.

The scan did not test the 0.02 thigh rule or a person's reach, so `census()` may differ by up to 2% per class. Explain a larger difference.

**Outdoor seats.** The site has 3,189 inside the playable area. Their tables load only in the browser, so they were not sorted.

**Public computers.** `computer-lab-kit` counts 2,441 stations over 346 floors, including MC 3004, 3008 and 3010. Dana Porter's level 2 has the present working computer. Every station works the same way.

**Cafés.** Williams Fresh Cafe has table room at 41 of 41 seats and Lazeez at 15 of 15, from an earlier run of the scan.

**Homes and Kitchener.** Later interiors need no data from here.

**Theft and watching** run on any floor with residents. The rooms hold 3,164 in the study role.

## Art direction

**Silhouette.** A thin slab with a rounded front, a hinge line and a screen 20° past upright, at the unit's 320 × 220 × 24 mm. Shut, it reads as one dark-edged plate from 10 m. If `home-electronics` is built, use its models and add none.

**Model.** Build it in Blender from `tools/things/laptop-and-computer-use/laptop.py`. Separate the base, the lid on a hinge pivot, the glass and the picture. Model 78 keys, a trackpad 110 × 70 mm, two feet strips and three ports on the left. The keys have 1.2 mm of travel. The base is 14 mm thick and the lid 8 mm, which with a 2 mm gap makes 24 mm.

**Materials.** Library anodised aluminium, `#8B8F94`, roughness 0.42, with plastic keys at `#23262A`, roughness 0.6. Polish the space bar, trackpad edge and palm areas, and scratch the lid finely. Key legends are in the texture. The lid has no logo and at most one sticker drawn by us.

**Screen.** Matte glass with 4% reflection. The picture is emissive at the brightness above, never brighter than a white wall in daylight. At night the light shows on hands and chin but not on the wall behind the player.

**Distance.** Use 3,000 triangles up to 6 m, 900 up to 20 m and 120 beyond, with a 0.5 m overlap and the same outline. The picture stops redrawing beyond 12 m but keeps its last image.

**Budgets.**

The worst case is four laptops at once.

- **Triangles:** 4 × 3,000 = 12,000.
- **Draw calls:** body, lid and picture, 4 × 3 = 12.
- **Body textures:** three shared 1024 × 1024 maps in BC7 or ASTC 4 × 4, 3 × 1.33 = 4.0 MB.
- **Pictures:** 512 × 288 RGBA with mipmaps, 786,432 bytes = 0.75 MiB each, 4 × 0.75 = 3.0 MiB.
- **Lights:** one, no shadow.

The atlas holds the lid at 640 × 440 pixels, 2 per mm, the key deck at 640 × 440 below it, and a right column 384 wide for the edges, underside and ports. 440 + 440 = 880 and 640 + 384 = 1,024, so all fit. The time budget is 0.20 ms per frame on Ralph for all code here, and 1.0 ms for one surface test, which runs only on a press. Both are chosen, not timed. Milestones 1 to 3 must measure the hands, the surface test and the light first.

**Reference.** `design/specs/art-reference-set.md` has no approved laptop. Render beside its Person asset if delivered, or beside the present player model and the `workstation` in `src/furniture.ts`.

## Milestones

```json
[
  {"title": "Sit at a public computer and type", "goal": "At any workstation in Dana Porter or the MC the hands go to the keyboard and mouse, the camera moves in and the desktop or the present Computer page opens. A plain lit quad covers the monitor, hands follow real input, Escape returns to the chair, and the first test controls exist."},
  {"title": "Open, use and pack an owned laptop on a table or lap", "goal": "The surface test picks a table, the lap or a refusal. One physical unit is set down, opened, used and packed, and every cancel point returns it safely."},
  {"title": "A lit screen the world can see", "goal": "Laptop and monitors show a live picture with no private words, light the player's hands and face at night, sleep and lock, and look the same at every distance level."},
  {"title": "Interruptions and leaving the laptop behind", "goal": "Blows, resident-started speech, alarms and custody act on a player at the screen as stated. Standing leaves the laptop on the table, where it survives streaming and reload and can be collected."},
  {"title": "Theft, bystanders, chase and recovery", "goal": "An unattended laptop can be taken by a real resident who walks to it. Bystanders and an asked watcher can stop it, the new talk choices work, the thief can be caught, and the same unit returns to the player."},
  {"title": "Watching over the shoulder", "goal": "Residents behind the player can read the screen within the stated distance and angle, the player can notice and catch them, and walls, glass and darkness act as stated."},
  {"title": "Every seat and station on the map", "goal": "The laptop works at all indoor and outdoor seats and every public station, the census matches the coverage figures, closing time is handled, and the speed budget is met."}
]
```

## Acceptance checks

None of these checks has been run. Places and counts come from code and data read outside the game.

Run them on Ralph in Chrome with Metal, at 960 × 540, pixel ratio 1, English and normal text size. Use the capture harness with `?qa` and case fields `seed: 1`, `level: "2"`, `sky: "Clear"` and `when: "2026-09-17T13:00:00-04:00"`, a Thursday. Its `wait` list must include `game`, `fonts`, `terrain` and `pose`. Await `walk.things.ready` and `body.ready`, call `walk.freeze()`, and step with `__take.advance(tick)` at 60 steps a second. Every time below allows ± one step of 16.7 ms. Positions are metres east and south, angles are radians and camera heights are above the floor. Each milestone delivers the test controls its checks use.

**Setup C, the library computer.** Load level 2 with `r = walk.rooms.load(walk.plan.layouts.find(l => l.b.ref === 'LIB'), 2)`, go there with `walk.go`, and await `r.ready`. The floor is at 6.788. Call `walk.p.teleport(-20.705, r.y, 47.544, -1.107)`, `walk.chase.place(-1.107, 0.19)` and `walk.update(0, true)`. The seat is at (−19.936, 47.160), and √(0.769² + 0.384²) = 0.86 away. Press E for 80 ms. Time 0 is the step in which `walk.life.seat` is set.

**Setup T, a library table.** Load the same floor and call `issue()`. Put the player at (−25.446, 45.587), yaw 3.010, which faces the seat at (−25.577, 46.578), 1.00 away. Press E, then call `carry()`. The seat faces 0.4634, so the laptop's centre is 0.325 ahead at (−25.577 + 0.325 × 0.447, 46.578 + 0.325 × 0.8945) = (−25.432, 46.869). The table is 0.782 above the floor.

**Wide cameras.** For C, eye (−21.7, 2.24, 46.18) and target (−19.62, 0.93, 47.51). For T, eye (−27.99, 1.60, 46.67) and target (−25.43, 0.90, 46.87). Set them on the camera after `walk.update` and before `walk.render`. The harness's own fixed cameras take angles, not a target. If something hides the target, move the eye toward it until it is clear and record the new position.

1. **Milestone 1, sitting down.** Use setup C with no more input. By 0.35 s both hands are on the keyboard and mouse. The push starts at 1.16 s, and at 1.50 s the desktop opens, or the present Computer page if the shell is missing. The lit quad on the monitor is on. Record the normal view for 2.0 s and save the wide view at 1.0 s. In the wide view no hand passes through the desk and the player is seated.
2. **Milestone 1, hands.** After check 1, sign in and open a text field. The present Computer page has none, so without the shell send the keys to the page and check only the fingers. Send ten `key` inputs 0.24 s apart. `read()` lists ten finger presses, the first and last 9 × 0.24 = 2.16 s apart. Every wrist error is at most 15 mm and no fingertip is over 2 mm below a key top. After 0.60 s without input the fingers rest.
3. **Milestone 1, edge cases.** (a) Hold S from 1.0 s: no page opens, the player stands and no hand stays on the desk. (b) Press Escape at 3.0 s: the page closes in the next step, the camera is back within 0.24 s and the player's position differs by less than 1 mm. (c) Put the player at (−170.813, −227.441), yaw 0, on MC level 3, floor 7.873, and press E at the seat (−170.813, −228.441) in MC 3008. The timings of check 1 hold.
4. **Milestone 2, on a table.** Use setup T and `click()`. The base touches at 0.45 s, the lid moves from 0.60 to 0.95 s and stops at 110° ± 1°, and the page opens at 0.95 s. There is one `opened` event. The laptop's centre is within 5 mm of (−25.432, 46.869) and its base within 2 mm of 0.782 above the floor. Save the normal view at 0.50 s and the wide view at 0.95 s.
5. **Milestone 2, on the lap.** `sit(-21.771, 32.260)`, where the scan found no table, and `click()`. The surface is `lap`, the lid stops at 100° ± 1° and the base is 0.60 ± 0.01 above the floor. No part of the laptop passes through the legs in a side view from 1.5 m.
6. **Milestone 2, refusal and cancels.** (a) `sit(-19.936, 47.160)`, press Escape once the page opens, call `issue()`, `carry()` and `click()`. The surface is `blocked`, the text "There's no room on the desk" shows for 2.0 s, and the laptop stays in the hands. (b) In setup T press S at 0.30 s after the click: the laptop is back in the hands by 0.40 s and nothing is saved. (c) Press S at 0.70 s: the laptop ends shut on the table, with no `opened` event. (d) Click five times within 0.5 s: there is one `opened` event. (e) After every case exactly one laptop exists in the inventory and one is drawn.
7. **Milestone 2, packing.** In setup T with the laptop open and the page closed, send `key('KeyQ')`. The lid is shut by 0.30 s, and the laptop is in the pack when `held-item-use` finishes. Without that item, use the phone's Put laptop away choice. The unit ID is the same as at the start.
8. **Milestone 3, light at night.** Use setup T with `when` at 22:00 and the room's lamps and light map set to 0 by a control `dark(true)` that this milestone adds. Open the laptop, then close the page. `read()` gives 22.5 ± 1.5 lux at a point 0.55 in front of a white screen. Save both views. The hands are visibly lit and the picture has no readable words. Put the laptop to sleep: the light is 0 by 0.40 s.
9. **Milestone 3, detail levels.** In setup T hold a separate camera on the laptop at 6 m, then 20 m, and capture the full and reduced models from the same pose. No pixel differs by more than 8 of 255 in any channel, and at most 0.1% of those inside the laptop's outline differ by more than 4. If the room is too small for 20 m, use the same laptop outside at (−5.907, 14.515).
10. **Milestone 3, edge case.** Open the laptop ten times in a row. No material is compiled after the first opening, and texture memory is the same after the second and the tenth. Force the picture to fail: the still page shows and the game continues.
11. **Milestone 4, interruption.** In setup T with the page open, call `hit(id)` for a staged resident, because a seated player cannot start a fight. Wait 0.64 s between hits. The page closes in the same step, the hands are off the keys within 0.10 s and the laptop stays on the table. Repeat on the lap of check 5: the laptop is on the floor 0.35 ahead of the seat and shut. Save the normal view of each.
12. **Milestone 4, speech.** With the page open, stage a friend at 2.0 m and call `speak(id)`. The words show in the built caption band, clear of the shell's taskbar. The page stays open and typing continues. After 8 s the friend stops, and their trust is unchanged.
13. **Milestone 4, leaving and reload.** In setup T with the laptop open, press E. The player stands and the laptop is anchored within 1 mm of where it was. Save the wide view. Walk to MC until the library floor unloads, and return. Then repeat with a page reload in an ordinary `?qa` browser session, because a reload aborts a harness run. Both times the laptop is at the same point with the same lid angle. Press E within 1.6: it is held again 0.45 s after the press.
14. **Milestone 5, a theft.** After check 13's first step, use `population(false)` and make the resident seated at (−20.746, 45.538) an opportunist. That seat is inside a barrier, so they first move 0.32 to the clear point (−21.046, 45.638). Move the player to (−20.705, 47.544), which is √(4.727² + 0.675²) = 4.77 from the laptop and over 4.0. Force the thief draw to hit and the bystander to fail. For the first 20 s nothing starts, because the safe period is running. Then call `minute(1)`: the resident walks to a point within 0.90 of the laptop. The straight distance to the free point (−25.577, 47.378) is √(4.531² + 1.740²) = 4.85, so the walk takes at least 4.85 ÷ 1.33 = 3.6 s. Contact is 0.60 + 0.45 = 1.05 s after arrival. There is one `stolen` event, the thief holds the unit, and the player gets no fine. Record the wide view, and one normal view aimed at the table.
15. **Milestone 5, stopping it.** Repeat check 14 four times. (a) Walk back inside 4.0 before contact: the thief leaves empty-handed. (b) Before leaving, stand and ask a staged resident, or call `askWatch`, and force them to act: they call out and nothing is taken. (c) After contact, run at the thief: they run at 3.55 ± 0.1 m/s. With resolve forced to 0.30, E within 1.6 returns the same unit ID and clears the theft. (d) With resolve forced to 0.60, the first E fails and the second succeeds.
16. **Milestone 5, the odds.** Call the pure draw 100,000 times with fixed seeds for ten minutes each. The share stolen is 14.0 ± 0.5% for `w` = 1, 46.1 ± 0.5% for `w` = 4 and for `w` = 9, and exactly 0 for `w` = 0. With a watcher asked and `w` = 4 it is 3.0 ± 0.3%.
17. **Milestone 5, away from the room.** Leave the laptop, travel to MC, and run `minute(10)` with a forced hit at minute 6. On return the table is empty, the thief's place is empty and the inventory shows them holding it. Nobody saw this theft, so no witness is offered. After check 14's visible theft, stand and talk to a staged resident who saw it: they offer the question and give the direction. After `minute(60)` the thief is back, and "That's my laptop" recovers the unit with resolve forced to 0.30.
18. **Milestone 6, a watcher.** Use setup C with the page open and force a watcher with a stay of 6 s. They stop at 1.40 behind and 0.45 to the right, which is (−20.987, 48.188). The screen is 0.75 ahead of the seat. Their eye at 1.58 is √(2.15² + 0.45² + 0.526²) = 2.26 from its centre at 1.054, and 17.8° from its normal, inside 2.5 m and 60°, so `watched` reports both `app` and `words`. The shape appears on the right at 8% opacity. Save the page and the wide view.
19. **Milestone 6, being caught.** During check 18 press Escape and turn to face the watcher. Force each reaction in turn. Each starts 0.40 s after the camera is within 35° of their head, and happens once.
20. **Milestone 6, what blocks reading.** Call `probe` with staged observers and, for (d) and (e), staged layers `{id, kind, axis, at}` of kind `clear` and `wall`, because no room has live glass. (a) The seated neighbour at (−20.746, 45.538) sees nothing, at 67.5° from the normal. (b) The observer of check 18 with the room dark still reads words. (c) With the screen asleep they learn nothing. (d) With one clear pane between, the word limit is 2.0, so at 2.26 they learn the app but no words. (e) With a wall between, they learn nothing.
21. **Milestone 7, census.** Run `census()`. It visits 346 rooms and 32,145 indoor seats, or the new totals if the map data has changed. Table, no room and lap are within 2% of 18,845, 2,991 and 10,309. It lists all 3,189 outdoor seats by class, and every public station has a keyboard point. No seat gives an error.
22. **Milestone 7, places.** Open and pack the laptop with `sit` at: Williams Fresh Cafe (271.325, −268.615), floor 7.979, where the laptop's centre is (271.632, −268.783); Lazeez (256.973, −258.856); and the outdoor seat (−5.907, 14.515). Save a normal and a wide view of each, with the wide camera 2.2 to the right of the seat, 1.0 behind and 1.6 high. With `sky: "Rain"` at the outdoor seat, the click shows "It's too wet here."
23. **Milestone 7, closing.** Leave the laptop in setup T, call `close('LIB')` and run one step. The unit is lodged at the IST Service Desk on level 2, and E there returns the same ID through `recover`. In a café with no desk row it stays on the table and `minute(60)` takes nothing.
24. **Milestone 7, speed.** Record outside the capture harness, because it replaces the page's timer. First measure setup T for 60 s with no laptop, then with only the pooled light added. Then add four open laptops within 6 m, a watcher and a thief walking, and measure 60 s from the same view. At the 95th percentile the code here takes at most 0.20 ms per frame and the whole frame at most 20 ms, the laptop limit in `performance-budget`. One surface test takes at most 1.0 ms. The added cost is at most 12 draw calls and 12,000 triangles. If the scene alone is already over 20 ms, report both numbers and allow an increase of at most 0.3 ms.

## Out of scope

- Desktop, files, apps, sessions and world picture: `laptop-desktop-shell`, `productivity-apps`, `in-game-web`.
- Login rules, printing and session limits: `public-computer-terminals`, the shell.
- Sitting, standing and new seats: `sit-anywhere`.
- Choosing the item in hand: `held-item-use`. Carrying it on the back: `equipment-on-body`.
- Other models, batteries and charging: `home-electronics`, `computer-lab-kit`.
- The player stealing a resident's laptop: `home-electronics`, `pick-up-and-hold`. Bags and pockets: `pickpocket-and-snatch`.
- Reading or selling a stolen device: `stolen-device-contents`, `stolen-goods-and-pawn`.
- Police response and offence names: `crime-catalogue`.
- Residents' own typing: `study-and-desk-work-actions`.
- Breaking a screen or a table: `damage-model`.
