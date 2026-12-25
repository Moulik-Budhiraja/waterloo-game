# Help and controls reference

## Summary

The player can open Help from the pause screen and find every control the game has, written for the keyboard and mouse or the touch screen they are using. The group for what they were just doing is open first, so a rider sees riding controls and a driver sees driving controls. Bus keys are listed too, but the map and so Help cannot open while the player is on the bus. A second page keeps every hint the game has shown, and a third explains systems the player has already met, starting with money, the police and commitments. Nothing appears about a system before the player meets it, and nothing taught once disappears after a reload or a new life. The world stays exactly where it was while the player reads.

## References

I read the [direction](../direction.md), the [text system](localized-text-system.md), [settings](settings-menu.md) and [UI](ui-framework.md) specs, and the code named below, on 24 December 2026. The pause menu has no spec yet, so I worked from its [wishlist entry](../wishlist/ui-audio.json). I could not run the game or play video. No footage was timed for this spec, and I ran none of its acceptance checks. Statements about today's game come from tracing its code. Nothing in this item is built: Help, `helpQA`, `hinted` and the `keys` argument arrive with the milestones below, and the pause menu, settings screen, hint system, gamepad input and remapping are separate items that do not exist yet.

- [Game Accessibility Guidelines, full list](https://gameaccessibilityguidelines.com/full-list/), undated, accessed 24 December 2026. It asks for a reminder of controls during play, contextual help and tips, and simple clear language. Take all three.
- [Its page on control reminders](https://gameaccessibilityguidelines.com/indicate-allow-reminder-of-controls-during-gameplay/), undated, accessed 24 December 2026. It asks for the basic mapping, explanations of the game's own mechanics and tutorial summaries that can be reached at any time. These become the three pages here.
- [Xbox Accessibility Guideline 109](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/109), archived page updated 2 December 2026. It wants tutorials to be available at any point, and says a static screen of controls does not count as a tutorial. Help is therefore a reminder. A hint owner can add a way to show the live hint again.
- [Kotaku's GTA V tips](https://kotaku.com/before-you-start-tips-for-playing-gta-v-1333219413), 17 September 2013. Missed help messages can be read again under Brief, then Help, in the pause menu. Take the idea that old hints are kept beside the map.
- [PowerPyx on Red Dead Redemption 2](https://www.powerpyx.com/red-dead-redemption-2-faq-tips-tricks/), 25 October 2018. The game's tutorials can be read again in the Help section of its pause menu. The article sorts them by subject, such as general, combat and crime. Take short entries sorted by subject.
- [W3C disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) and [tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), undated, accessed 24 December 2026. A disclosure is a button with `aria-expanded` that works with Enter and Space. Tabs use the `tablist`, `tab` and `tabpanel` roles and arrow keys.
- [WCAG 2.2, target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), updated 16 November 2026. The minimum is 24 × 24 CSS pixels. Keep the game's larger 44 × 44.
- [MDN, getLayoutMap](https://developer.mozilla.org/en-US/docs/Web/API/Keyboard/getLayoutMap), modified 13 March 2025. It gives the letter printed on a physical key. It needs a secure page and some browsers lack it, so it can only improve a label.

The timing used here is already recorded in this project. The UI and settings specs report no extra 40 ms sample between an accepted map command and the changed screen, counted at 25 samples/s on 19 December 2026. Opening Help follows that count.

### What the code does now

I ran a script on 24 December 2026 that lists every file under `src/` that passes the literal name `keydown` to `addEventListener`, and the key names it handles. It printed:

```text
connections.ts | listeners 1 | Digit Enter Escape KeyP KeyT Space Tab
cycles.ts | listeners 1 | KeyF KeyR
input.ts | listeners 1 | ArrowDown ArrowLeft ArrowRight ArrowUp Digit Enter Escape KeyA KeyD KeyE KeyM KeyS KeyW Key[WASD] ShiftLeft ShiftRight Space
lift.ts | listeners 1 | Digit Escape KeyE KeyM
main.ts | listeners 1 | KeyJ
shift.ts | listeners 1 |
```

`shift.ts` names no key code because it tests typed letters against the string `orbhcgvltaf`, which is 11 letters. The UI framework has no `keydown` listener of its own. It passes a filter to `controls.installFilter`, which the listener in `lift.ts` runs first. The keys it handles are in `ui-framework/thing.ts` (Esc, Tab, arrows, digits, Enter, Space, P, E and M) and `ui-framework/map.ts` (Tab, Esc, M, Enter, Space, digits, Home and arrows). Two test helpers escape a plain scan: `movement-test-courses/sites.ts` adds its listener in a loop, and `voice-pipeline/qa.ts` sends key events of its own.

`messages.ts` holds 1,775 text rows: 1,590 interface, 38 speech, 122 display and 25 sound. The `help` channel exists and has no rows. No wishlist item lists this one as a dependency.

Four existing behaviours limit the design:

- `toggle()` in `main.ts` returns at once on the bus and during travel, and the activity rules refuse the map while the player is detained. The duty panel already prints each key letter on its own button.
- The map accepts one child page at a time through `ui.mapSubview(back)`. It sends no event when a child opens and does not release the child when the map closes. The caption page listens for the framework's `close` notice and releases itself.
- `src/map-settings.ts` already lets the audio section live inside the caption page. It has one place and that is taken, so Help opens as its own child page.
- `ctx.checkpoint()` does nothing until every feature is ready, so a record changed during setup must be saved later. Features do not update while the map is open.

## Player experience

I rent a bicycle, ride off and forget how to get off. I open the map and press the question mark beside Resume. Help opens at once. The first group is Cycling, already open, because that is what I was doing. It says R brakes, and gets off at the start or end of a route. If I use it at a stop part way, the bike goes back to its stand. I press Escape twice and I am back on the bike, at the same place in the road, facing the same way.

On my phone the same page talks about the stick, the jump button and the buttons at the top of the screen. It never tells me to press Shift. If I plug in a keyboard I can choose the other list myself.

Later I return the bike and open Hints. It shows the hint about riding that faded while I was watching traffic. Under it are the controls it meant, written for what I am holding now. Under How things work there is a short piece about money, because I paid for the bike when I gave it back. There is nothing about the police, and no gap or lock to say something is missing. After an officer follows me for the first time, a piece about the police is there.

A good version feels like the back page of a printed manual that knows what I was doing. A bad version is a picture of a keyboard with forty labels, a wall of rules, a list of features I have not found, or advice about where to go next. It also fails if a control in the list does nothing, or if a real control is missing.

## Behaviour and numbers

Values are chosen unless a source is named. The chosen ones keep reading quick and reuse the settings card, so the two screens feel like one.

### Opening and closing

Until the pause menu exists, put a 44 × 44 button named "Help" and drawn as "?" on the paused map. Place it with the same free-space search that `menu.ts` in subtitles-and-captions uses, with 8 px gaps, and treat the captions button `#cc-open`, or the settings gear `#settings-open` once that item replaces it, as one more obstacle. That button moves by changing its inline style, which a `ResizeObserver` does not report, so also watch its `style` and `hidden` with a `MutationObserver` and place Help after it. The caption search falls back to its first option even when that overlaps something. Help must instead try the remaining free 44 × 44 spots across the overlay in 8 px steps, and use the first option only when none is free. The final positions were not measured, so the builder must record them at the three sizes below. It is chosen to stay beside Resume because that is where the other map tools already are. Add no new gameplay key.

1. Press shows the framework's held state and does nothing else.
2. Release on the button opens Help in the same task, with no animation. Sliding off, a cancelled pointer or a scroll cancels the press.
3. Enter or Space on the focused button opens it once. A repeated key does nothing.
4. Focus goes to the selected page tab. Hide the map's `#place` title and make the other overlay children inert, as the caption page does. The world, clock, sounds and map marker stay frozen by the map as they are now.
5. Close, Escape or M closes Help and returns focus to the "?" button. A second Escape or M resumes play. A held key cannot do both, because repeats are ignored.

Input during opening is not buffered. Help opens on Controls the first time in a session and afterwards on the page last read. It does not remember this across a reload, because the first page is the useful one after a break.

### Which input method

There are two methods today, `keys` for keyboard and mouse and `touch` for finger or pen. Read `ui.read().device` when Help opens. `keyboard` and `mouse` mean keys. `touch` and `pen` mean touch, because the scene treats a pen as a tap and drag in `input.ts`. A future `gamepad` device means gamepad, if its owner has supplied bindings. The framework starts at `keyboard` and changes it on each press, so a tap on "?" has already set `touch` when Help opens. Any unknown device keeps the last known method.

A switch above the list offers each method that has bindings, so it has two choices now. Choosing one changes the whole list. While Help is open the list never changes by itself, since a stray touch on a laptop screen would move the words being read. The next opening uses the device then in use. The switch also sets the method for the controls shown under hints.

### Controls page

The catalogue below is the one source for this page, for the controls under hints and for the "Controls for this device" page in settings. "None" means that method has no such control and the row is left out of its list.

| ID | Action text | Keys and mouse | Touch |
| --- | --- | --- | --- |
| `foot.move` | Move | W A S D | Left stick |
| `foot.look` | Look around | Mouse, or arrow keys | Drag the view |
| `foot.zoom` | Move the camera nearer or farther | Mouse wheel | None |
| `foot.run` | Run | Hold Shift | Stick to its edge |
| `foot.jump` | Jump | Space | Jump button |
| `foot.climb` | Grab a ledge you jump towards | Hold Space | Hold the jump button |
| `foot.swim` | Swim in Silver Lake | Walk in | Walk in |
| `foot.lunge` | Surge forward while swimming | Space while moving | Jump button while moving |
| `foot.use` | Punch or use what you hold | Click | Tap the view or the use button |
| `foot.interact` | Use what the prompt names | E | Tap the prompt |
| `foot.seat` | Change seats while sitting | A or D | Stick left or right |
| `foot.throw` | Throw food, or put down a bag | T | Phone, then choose it |
| `foot.phone` | Open or close the phone | P | Phone button |
| `foot.map` | Pause and open the map | M or Esc | Map or pause button |
| `car.go` | Speed up | W | Stick up |
| `car.back` | Slow down, then reverse | S | Stick down |
| `car.steer` | Steer | A or D | Stick left or right |
| `car.brake` | Brake to a stop | Space | Jump button |
| `car.exit` | Brake, then get out once stopped | E | Tap the prompt |
| `bike.main` | Rent, take the helmet, get on, brake or get off | R | Upper button |
| `bike.other` | Do the second action shown | F | Lower button |
| `bike.ride` | Ride | Hold W | Hold the stick up |
| `bike.slow` | Slow down | S, or let go of W | Pull the stick back, or let go |
| `bike.steer` | Steer | A or D | Stick left or right |
| `bus.desk` | Start a shift at the depot desk | J | Desk button |
| `bus.doors` | Open or close the doors | O | Doors button |
| `bus.ramp` | Put out or stow the ramp | R | Ramp button |
| `bus.board` | Let a passenger on or off | B | Passenger button |
| `bus.hold` | Wait at the first stop | H | Hold button |
| `bus.check` | Check the reader or clear the way | C | Check button |
| `bus.drive` | Leave, brake, resume or hand over | G | Drive button |
| `bus.view` | Change the view | V | View button |
| `bus.leave` | Leave the shift | L | Leave button |
| `bus.talk` | Talk to a passenger | T | Talk button |
| `bus.offer` | Offer a ride | A | Offer button |
| `bus.fare` | Present or retry a fare | F | Fare button |
| `lift.choose` | Choose a floor | 0 to 9 | Tap a floor |
| `lift.move` | Move between floors | Tab or arrow keys | None |
| `lift.accept` | Choose the marked floor | Enter or Space | None |
| `lift.close` | Close the floor list | E, M or Esc | Tap outside or Close |
| `phone.choose` | Choose a numbered line | 1 to 9 | Tap a line |
| `phone.move` | Move between lines | Tab or arrow keys | None |
| `phone.accept` | Choose the marked line | Enter or Space | None |
| `phone.close` | Put the phone away | P or Esc | Phone button |
| `map.resume` | Go back to play | M or Esc | Resume button |
| `map.travel` | Travel to a numbered place | 1 to 9, or 0 for 10 | Tap a place |
| `map.cursor` | Move the map pointer, faster with Shift | Arrow keys | None |
| `map.centre` | Centre the map pointer | Home | None |
| `map.pin` | Drop a pin | Enter or Space, or click | Tap the map |
| `map.next` | Move between buttons | Tab, or arrows in a list | None |

That is 50 controls for keys: on foot 14, driving 5, cycling 5, bus duty 12, elevator 4, phone 4 and map 6. Touch leaves out eight, so it has 42: 13, 5, 5, 12, 2, 2 and 3. Renting, taking the helmet and getting on are three separate presses of R. Silver Lake is the only water that can be swum in; other water stops the player. `foot.lunge`, `foot.climb` and `foot.swim` are uses of the same keys. They are listed because the direction page counts them as movement a player can do.

Every control in the game is listed from the start. Controls do not spoil a system, and the request asks for every one. The driving, cycling and bus groups each start with a short line that says when they apply, such as "While driving a car".

Show the seven groups as disclosures in table order, with one exception. The group for what the player was doing when the map opened goes first and starts open. Use the first rule that matches:

1. Bus duty when `status.shift` exists. The map cannot open on the bus, so this means an unfinished shift after the player has left the bus.
2. Driving when the activity body is `driving` and its support role is `driver`.
3. Cycling when `ctx.controls.activity.read().support?.role` is `rider`. `cycles` is not in the feature context, and the body `riding` also covers passengers.
4. On foot in every other case.

All other groups start closed. More than one may be open. The state lasts until Help closes.

Store a binding as a key code, not as a letter. Label letter keys through `navigator.keyboard.getLayoutMap()` when it exists, and use the letter in the code when it is missing or fails. Ask once at setup and do not wait for it. The bus keys are typed letters in `shift.ts`, so always show those as written. Space, Shift, Esc, Tab, Enter and Home are text rows. Draw keys as caps. Draw touch bindings as plain words with the same small stick, jump, phone and map drawings the buttons use.

### Hints page

A hint has an ID, one plain sentence and up to six control IDs. The page shows the sentence and, under it, those controls for the chosen method. The sentence names no key, so one hint is right for every method, language and remapping. The newest hint is first. A hint shown again keeps its place, so the list does not jump about.

Five places teach a control today. Record each at the moment it is really on screen:

| Hint ID | Sentence | Controls under it | Recorded when |
| --- | --- | --- | --- |
| `foot.basics` | You can walk, look around, run and jump from the start. | move, look, run, jump, map | `steps` in `main.ts` reaches 3 m and the `#help` strip was visible just before the `walking` class is added |
| `car.driving` | You can steer, slow down and get out once the car has stopped. | go, back, steer, brake, exit | `Connections.vehicle()` first shows `connections.notice.steer-with-wasd-or-the-stick-jump-to-brake` |
| `bike.riding` | Hold forward to ride and let go to slow down. | ride, slow, steer | `cycles.ts` first shows `cycle.action.hold` |
| `foot.seats` | You can change seats without standing up. | seat | `.changeSeat` in the `#act` prompt is first visible |
| `foot.carrying` | You can put down a bag you are carrying when there is clear space. | throw | `Connections.taken` first shows its T hint |

The `#help` strip is hidden on coarse pointers, at 740 px wide or less, with enlarged text, and while driving, reading, in a call, in an elevator list or under captions. Test its computed `display`, `visibility` and `opacity` as well as its box. `steps` also counts cycling, and `toggle()` and `go()` reset it. If the strip is hidden at 3 m, record nothing. `.changeSeat` is hidden on coarse pointers too. A touch player has seen neither hint, so neither is listed for them until `hint-and-tip-system` teaches it. The driving line shows only for a car the player paid for or may use; a stolen car shows another line. The T hint shows for 4 s in `#routeHint`, on touch as well. When the page is empty, it says "Hints you have seen will be kept here."

Job notices such as "Find Lin" are news, not teaching, and stay out. Hints here never say where to go or what to do next.

### How things work page

An article has a title and one to three short sentences. It appears after the player has met the system and never before. Do not show a count, a lock or an empty title for the rest. When none are met, the page says "Short notes appear here as you come across things."

| Article ID | Title | Text | Met when |
| --- | --- | --- | --- |
| `money` | Money | Cash pays at tills, and jobs pay you. Wallet on your phone shows your cash and last five payments, and Activity shows more. If you owe for something you took, Wallet lists it with a way to repay it. | `statement(cash)` holds any receipt whose `request.kind` is not `open` |
| `police` | The police | Someone who sees or hears you shove a person can report it, and an officer may come. Shove them again in front of the officer and the officer follows you. If you are caught, your phone and food are held during a short review, and a bag you took goes back to its owner. | activity status `wanted` is true, or `city.state.data.custody` exists |
| `commitments` | Commitments | Jobs you accept and shifts at Aunty's Kitchen are under Find work on your phone, or Current job once you have one. A missed shift is remembered. Miss two without finishing one between them and you lose the job. | `data.work` exists, `data.employment.phase` is `training`, `booked`, `working` or `meal`, or `status.duty` or `status.shift` exists |

The words describe rules that exist now. There is no wanted level today: `wanted` is only true while an officer follows. When the `wanted-level` item lands, it replaces the text of `police` and may rename it. `commitments-journal` does the same for `commitments`. The met record stays, so a player who met the old version sees the new one.

Order articles by the time they were met, newest first. Sample the facts in the feature's `update`, which costs a few field reads per frame. For money, use `economy.watch('player', fn)` and one `statement(cash)` read at setup. `statement` can return `'missing'`, and a watch notice can arrive without a `receipt`, so handle both. Setup also samples the other facts, so an old save with a booked shift gets its article on the first load.

`mark` changes the session's list at once and sets a dirty flag. The next `update` calls `ctx.checkpoint()` once and clears it. Facts sampled at setup are therefore saved in the first update, when the host is ready. A mark made while the map is open is saved on resume, or by the host's own flush when the page is hidden.

### Layout

Use the settings card: width min(880, 100% − 24), height 100dvh − 24, ground `#172222`, spacing 8 and 16 px, radius 14 px. Text is Inter 600 16/22, headings are 700 20/25 and compact text is 600 14/19, all multiplied by the current text scale. Every button is at least 44 × 44.

| Screen in CSS px | Card | Space for the list | Visible with one group open |
| --- | --- | --- | --- |
| 960 × 540 | 880 × 516 at (40, 12), padding 16 | 632 × 376 | 44 heading + 8 rows of 40 = 364, with 12 px of the ninth |
| 320 × 480 | 296 × 456 at (12, 12), padding 12 | 272 × 276 | 44 + 4 stacked rows of 56 = 268 |
| 480 × 320 | 456 × 296 at (12, 12), padding 12 | 432 × 168 | 44 + 3 rows of 40 = 164 |

At 960 × 540 the inside is 848 × 484. The header takes 44 and a gap of 12, which leaves 428. Page tabs form a column 200 wide, then a 16 px gap leaves 848 − 200 − 16 = 632. The method switch takes 44 + 8, which leaves 376. A row has 8 px of padding on each side, a 232 px key column, a 12 px gap and 632 − 16 − 232 − 12 = 372 px for the action.

At 320 × 480 the inside is 272 × 432. The header, tabs and switch each take 44 + 8, so 432 − 156 = 276 remains. Each of three tabs is (272 − 16) / 3 = 85.3 px wide. The action sits above its keys. At 480 × 320, tabs and Close share one line and the heading is kept for screen readers only. Each tab is (432 − 44 − 24) / 3 = 121.3 px. Then 272 − 52 − 52 = 168 remains. The key column is 168 px and the action gets 432 − 16 − 168 − 12 = 236 px.

Use the column of tabs when the card is at least 620 px wide, as settings does. Use the shared line when the card is under 360 px high. Tab names are Controls, Hints and Systems, and in French Commandes, Conseils and Repères. The page heading of the third tab is "How things work". Text that does not fit wraps and its row grows. Nothing is cut off with dots.

With all seven groups open the keys list is 50 × 40 + 7 × 44 = 2,308 px, or 6.1 views at 960 × 540. With only On foot open it is 14 × 40 + 308 = 868 px, or 2.3 views. That is why the groups close. These heights, and the visible rows in the table above, assume English at scale 1 with no wrapped row. Each wrapped line adds 22 px. The short lines that say when a group applies sit inside the 44 px heading. Real wrapping has not been measured, so the builder must measure it at all three sizes.

### Reading with a keyboard

Tab and Shift+Tab move through Close, page tabs, method switch, group headings and the scroll area. Enter and Space use a button. The map swallows arrows today, so Help needs the second argument that the settings spec adds, `mapSubview(back, keys)`. Whichever item lands first builds it with that exact meaning, and the other reuses it.

With focus on a page tab, Up and Down (or Left and Right in a row) choose the previous or next page and show it at once, as the page has nothing to load. On the method switch, Left and Right choose. Anywhere else, Up and Down scroll 80 px, Page Up and Page Down scroll 90% of the list's height, and Home and End go to its ends. Two rows per press and a small overlap are chosen so the reader keeps their place. Digits do nothing.

## States and edge cases

- **No storage, or a denied write.** Everything works for the session. Show one line under Hints and Systems: "Not saved on this device." Show it for any `save-state` status except `empty`, `durable` or `upgraded`, and do not retry in a loop.
- **Damaged or newer record.** Leave it alone, as save state does, and start with empty lists for the session. Articles whose facts are true now appear again.
- **Unknown ID in the record.** Keep it and do not show it. If its owner returns, it shows in its old position.
- **New life or a loaded save.** No new-game feature exists yet. `scope:'device'` keeps both lists apart from the city save, so a later one must leave this record alone. They record what the person at this device has been taught, not what the character owns.
- **Two browser tabs.** Follow save state's conflict rule. The session keeps its own lists.
- **Language change while open.** Resolve every row again in the same task. Keep the page, method, open groups, focus and first visible row.
- **Resize or rotation.** Keep the same things. If the layout changes from a column to a row, the same tab stays selected.
- **A control removed while Help is open.** Its row leaves. If its group is empty, the group leaves and focus moves to the next heading, or to the page tab.
- **A binding that is not set.** Show "Not set" in the key column. Never hide a control because the player cleared its key.
- **A failed text lookup.** The text service supplies its English fallback. If a control ID named by a hint is unknown, leave out that row and keep the sentence.
- **Map closing or travel starting.** The map does not release a child page. Help listens for the framework's `close` notice, as captions does, then closes, releases its subview and undoes its `inert` locks. If `mapSubview` throws because another page is open, stay on the map and do nothing.
- **Setup failure.** The feature host stops everything when one setup throws. Build the page first, take leases last and undo them on error. If building fails, return the service without a button and log one warning.
- **A required feature failing in play.** An error in the `update` of a required feature releases Help too. Remove the button and page and log nothing more. `hinted` then does nothing.
- **A full record.** At 256 IDs a new mark still counts for the session, is not saved and logs one warning.
- **Restart of features.** Leaves one button, one page and one set of listeners. A late result from the keyboard layout request is ignored after teardown.
- **Custody, a call or bus duty.** Help opens wherever the map can open, and never where it cannot. The map is refused while the player is detained or on the bus. It opens while an officer follows and after an escape.

Only the two lists of IDs persist. The page, method, open groups and scroll position do not.

## Interfaces

Put the feature in `src/things/help-and-controls-reference/`, its tools in `tools/things/help-and-controls-reference/` and its unit test at `tests/help-and-controls-reference.test.mjs`. The default `Thing` has version 1, `scope:'device'` and `requires:['save-state','ui-framework','localized-text-system','economy','player-activity-state']`.

```ts
type Method='keys'|'touch'|'gamepad'
type Cap={code:string}|{text:Reference}
type Control={id:string,group:string,order:number,action:Reference,bindings:Partial<Record<Method,readonly Cap[]>>}
type Hint={id:string,text:Reference,controls:readonly string[],replay?:()=>void}
type Article={id:string,title:Reference,text:Reference}
type Page='controls'|'hints'|'systems'
interface Help {
  controls(owner:string,rows:readonly Control[]):()=>void
  bind(owner:string,method:Method,read:(id:string)=>readonly Cap[]|undefined):{refresh():void,remove():void}
  hint(owner:string,row:Hint):()=>void
  article(owner:string,row:Article):()=>void
  mark(kind:'hint'|'system',id:string):boolean
  seen(kind:'hint'|'system',id:string):boolean
  binding(id:string,method?:Method):readonly Cap[]
  mount(container:HTMLElement,back:()=>void,page?:Page):()=>void
  mountControls(container:HTMLElement):()=>void
  takeEntry():()=>void
}
```

The record is `{hints:string[],systems:string[]}` in the order first met. Accept arrays of at most 256 unique IDs, each made of lower case words, hyphens and one point or none, up to 60 characters. The limits are chosen to be far above the 8 entries used now. `mark` returns true only the first time and then sets the dirty flag described above. A mark for an ID with no row is kept, since its owner may load later.

A repeated control or hint ID leaves the first registration in place, returns a remover that does nothing and logs one warning. It does not throw, because that would stop the whole game. An article from another owner replaces this item's own article with the same ID and gives it back when removed. Between two outside owners the first stays.

`bind` decides what a row shows. A value from `bind` wins over the catalogue. An empty array means "Not set", and `undefined` falls back to the catalogue. Only one owner may bind each method.

### Who uses what

- **`pause-menu`** calls `help.mount(container, back)` for its Help tab and `help.takeEntry()` to remove the "?" button from the map. It owns the outer tabs, blur and frozen clock. Its wishlist entry promises a Help tab but no such interface, so this side defines it. If the pause menu leaves, releasing the lease brings the button back.
- **`settings-menu`** has a "Controls for this device" page. It calls `mountControls(container)` there. The catalogue here decides what that page says. If settings was built first with its own list, replace that list in milestone 4.
- **`hint-and-tip-system`** registers each hint, asks `seen('hint', id)` before showing one and calls `mark('hint', id)` once it is on screen. It owns when and how a hint appears. If it supplies `replay`, the hint has a "Show again" button that closes Help, returns to play and then calls it once. It replaces the five rows above with its own, using the same IDs.
- **`wanted-level`, `commitments-journal` and later systems** call `article(...)` and `mark('system', id)`. Each owns its words and the event that counts as meeting it.
- **`control-and-comfort-options`** calls `bind('…','keys', …)` when remapping exists. **`gamepad-controls`** calls it for `gamepad`. That adds the third choice to the switch.
- **`french-localization` and `text-size-and-ui-scale`** need nothing special. All words are rows and all sizes follow the text scale.

Code outside a feature, such as `cycles.ts`, cannot import a running feature. Export `hinted(id)` from `src/help-hints.ts`. It passes the ID to the bound service and does nothing when there is none.

### Existing code that changes

| Today | After |
| --- | --- |
| `#help` strip in `index.html`, faded by `steps` in `main.ts` | Unchanged. One `hinted('foot.basics')` call at the 3 m point |
| `cycles.ts` `refreshText`, `main.ts` adjacent seat, `connections.ts` `vehicle` and `taken` | Unchanged words. One `hinted` call each |
| `walk` test getters in `main.ts` | Add `helpQA`, for loopback `?qa` pages only, modelled on `tools/things/audio-mix-and-priorities/qa.ts` and its `WeakMap` |
| `localized-text-system/messages.ts` spreads `craftingMessages` | Spread this feature's rows in the same way |
| `mapSubview(back)` in `ui-framework/index.ts`, `thing.ts` and `map.ts` | Optional second argument. The caption page keeps calling it with one |
| `subtitles-and-captions/menu.ts` anchor | Unchanged. Help searches around it, not the reverse |

Add all words as text rows on the `help` channel, in `messages.ts` beside this feature, in the way crafting does. Row IDs need at least three parts joined by points, such as `help.control.foot-move`, to match the pattern in the text system's `inventory.mjs`. Supply English and French for each, then run that script, which fails on unkeyed words.

Milestone 1 delivers `helpQA`. It gives the shown rows, list heights, saved lists, record status, input task times, a wait for the Help page to open and a trace of actions. For tests it also exposes `hinted`, `mark`, `mount`, `mountControls`, `controls`, `bind`, `article` and `hint` as their milestones arrive.

### Keeping the list true

`tools/things/help-and-controls-reference/coverage.mjs` repeats the key scan above for the six files, including the letter string in `shift.ts`, and adds the framework key lists in `ui-framework/thing.ts` and `ui-framework/map.ts`. It also looks for `keydown` inside arrays of event names, which a plain scan misses. It compares each file and key with a small reviewed map to control IDs. It fails when a file gains a `keydown` listener, a key has no control ID, or a mapped ID is not in the catalogue. `movement-test-courses/sites.ts` and `voice-pipeline/qa.ts` are listed as test-only, with that reason. Run it from the unit test so a new control cannot ship without its row.

## Coverage

- **A help tab:** the page opens from the map now and mounts in the pause menu's Help tab.
- **Every control:** 50 for keys and 42 for touch, in seven groups. The coverage script guards the list.
- **For the current input method:** chosen from the last real input when Help opens, with a switch.
- **The hints already shown:** the five that exist, and a hook for each later one.
- **Short explanations of systems met:** wanted level (as the police article, until there are levels), money and commitments, plus a hook for each later system.
- **Nothing taught once is lost:** IDs are saved on the device, survive a new life and are shown in the current language and bindings.

## Art direction

Help is flat interface over the paused map. It adds no model, texture, light or exported asset, so its triangle budget is 0 and its draw call budget is 0. The approved look to match is the caption card in `src/things/subtitles-and-captions/style.css` and the card in the settings spec, so nothing new needs approval.

Use `#172222` for the card, white for text, `#d3dddc` for secondary words and `#ffcf36` for the selected tab. Buttons use white at 9% opacity. Key caps reuse the `kbd` style from the `#act` prompt, with a 1 px border, at least 28 px wide and 26 px high. A cap with a word grows to fit. Caps for one control sit 4 px apart, and "or" between them is plain text.

Rows are separated by a 1 px line at 19% white. Do not draw a keyboard or a controller picture, because it cannot be read at 320 px wide and would need redrawing after remapping. Focus has the 3 px gold outline. Colour is never the only sign: the selected tab also has `aria-selected` and a 4 px bar, and a group heading has a turned arrow.

## Milestones

```json
[
  {"title":"Every control, for the input in use","goal":"A player can open Help from the paused map, read all 50 keyboard or 42 touch controls with the current activity first, scroll by keyboard and return to the same place."},
  {"title":"Notes on systems already met","goal":"Money, police and commitments notes appear only after the player meets each one, and stay after a reload and a new life."},
  {"title":"Hints that can be read again","goal":"Each of the five hints shown today is kept after it leaves the screen, with its controls written for the chosen input method."},
  {"title":"One help source for every screen","goal":"The pause menu, settings, gamepad, remapping and later hint and system owners can use the same lists, and a script fails when a control is missing."}
]
```

## Acceptance checks

Use this setup, called **S**, on Ralph unless a check says otherwise. It is the settings spec's setup, which that spec's author ran in the game on 23 December 2026. Help itself does not exist, so no check below can run before its milestone. Start a fresh Chrome context for each check, with Metal at 960 × 540, device ratio 1, with empty storage and `?qa`. Before load, replace `Math.random` with a generator seeded 12345, and replace the whole `Date` class with one that starts at 19 December 2026, 17:00 UTC (12:00 in Waterloo) and runs on. Changing `Date.now` alone is not enough. Answer `**/conditions` with `{clock,report:null}` for the same instant. Wait for `body.ready`, for the boolean `walk.things.ready` to be true, and for the fonts. Call `walk.freeze()`, `walk.waterloo.set({sky:'Clear',minute:720})` and `await walk.go(57.8,58.1,1.438,0.084)`. That puts the player at 57.8 m east and 58.1 m south at Arts Quad, on a floor at 5.207 m, with yaw 1.438 and pitch 0.084 radians. Then call `walk.update(0,true)` and `walk.render()`.

The normal camera is the follow camera, with its eye near (62.590, 6.994, 58.740) and a 56° vertical view. The wide camera **W** starts from the eye, moves 20% towards the player's position raised 1.4 m, then rises 0.35 m, looks at the player raised 1.2 m and uses 76°. Inputs are 40 ms apart. World images are read from the canvas in the same task as `walk.render()`, so they never include page elements. "Open Help" means press M, wait for the map's open notice, click `#help-open` and wait through `walk.helpQA` for the page, because `mapSubview` sends no notice. Milestone 1 delivers `helpQA`.

The capture harness can take the world stills with the case fields `when:'2026-12-19T12:00:00-05:00'` and `seed:12345`. It runs no animation frames, so timing checks and checks of an unfrozen world need an ordinary browser.

1. **Milestone 1, normal view.** At S record position, yaw, pitch and a world image. Open Help. Expect a card of 880 × 516 at (40, 12), Controls selected, Keyboard and mouse chosen, and On foot first and open with 14 rows. Expect seven headings and 50 catalogue rows in total. The list viewport is 632 × 376, and eight full rows show if none of them wraps. Press Escape and expect focus on `#help-open`. Press Escape again. Position, yaw, pitch and the redrawn world image must equal the first set. S pins the clock and freezes the world, so that alone does not show that the map stops time. In an ordinary browser, unfreeze, open Help, read `walk.p.elapsed`, wait 2 s and expect the same value. Close both pages and expect it to rise.
2. **Milestone 1, wide view.** At S use camera W and draw once. Open Help, open all seven groups, scroll to the end, close it and draw W again. The two world images must be equal. While Help is open the map behind must be covered evenly, with no control from it above the card. At text scale 1 the keys list must be 2,308 px high within 2 px if no row wraps. If any wraps, it must equal the sum of the measured headings and rows within 2 px, with no overlap.
3. **Milestone 1, small touch screens.** Repeat S with a coarse pointer at 320 × 480 and at 480 × 320. Open Help by tapping. Expect Touch chosen, 42 rows in total, 13 on foot, and no "Shift", "Space" or "W" in any row. The list viewports must be 272 × 276 and 432 × 168. Rows may wrap, so record their heights. Every button must be at least 44 × 44 and the page must not scroll sideways. Slide a finger off the button before release and expect Help to stay closed. Repeat both sizes in French at 200% text and expect no clipped words.
4. **Milestone 1, keyboard and activity.** At S open Help. Press Down once on the page tabs and expect Hints, then Up for Controls. Tab to the scroll area and press Down once for 80 px, Page Down once for 338 px (90% of 376, rounded) and End for the last row. Press 1 and expect no travel. Hold Escape for 1 s and expect only Help to close. Next go to the plaza bicycle at (254.153, −244.229), yaw 0.500, as in `tests/cycle-ride.mjs`. Press R until `walk.cycles.mounted` is true, updating by 0.05 s after each press. Rent, helmet and mount are separate presses. Open Help and expect Cycling first and open with 5 rows.
5. **Milestone 2, normal view.** At S open Help, choose Systems and expect the empty sentence with no titles. Close it. Go to the plaza bicycle of check 4 and press R once to rent, which takes no money yet. Call `walk.update(.05)` and press F at the stand to return it. The charge is $1.00 plus 35¢ for each started minute, so cash goes from $45 to $43.65. Update once more, open Help and expect Money alone. Close it, return to the place in S and press P, 1, 2, 1, as `tests/custody-play.mjs` does. The last 1 also closes the phone. Expect `walk.city.state.data.work.kind` to be `message`. Call `walk.update(.05)`, since `walk.update(0,true)` does not update features, and open Help. Expect Commitments first and Money second, with no police title.
6. **Milestone 2, wide view.** Use the `init` and `arrest` steps of `node tests/response-play.mjs --custody` in place of S. They use 1152 × 720 with touch, at (57.3758, −432.0258), yaw 1.25, pitch 0.28, at 13:00. After `init`, press E and update 24 times by 1/24 s, tap the prompt, call `reach('contact',1)`, then press E again and update 18 times. That second shove is in front of the officer. Call `reach('follow',1)` and stop there, before custody. Draw camera W and expect the officer and the player both in view, or record a camera that shows both. Update twice. `helpQA` must list `police` one time. Open Help while the officer is still following. Systems must show The police with its three sentences and no number of stars. Close Help, call `reach('custody',1)`, press M and expect the map to be refused, with `police` still listed once.
7. **Milestone 2, saved lists.** After check 5 call `await walk.things.flush()`, reload and expect the same two articles in the same order. Next stand in for a new life, which has no feature yet. Removing `waterloo.city.1` alone changes nothing, because the economy record restores the city. Instead add a `pagehide` listener after startup that removes every key except `waterloo.thing.1.help-and-controls-reference`, then reload. Expect cash of $45, no job and both articles again. Make `localStorage.setItem` throw for the Help key, call `helpQA.mark('system','police')`, update once and flush. Expect the police article plus "Not saved on this device." In a fresh context load a record that also contains `unknown-system`. It must not show, and must still be in the record after a flush.
8. **Milestone 3, normal view.** In an ordinary browser, not the capture harness, at S unfreeze and hold W for 2.0 s, facing yaw 1.438. The settings spec recorded this walk passing 3 m at 1.72 s and 3.02 m. Expect the strip to be visible before that point and then fade, and `foot.basics` to be recorded once. Let one more update pass. Open Help, then Hints. Expect one sentence and five controls under it. Choose Touch and expect the same sentence with "Left stick" in place of W A S D.
9. **Milestone 3, wide view.** At S call `helpQA.hinted('foot.basics')`, then go to the plaza bicycle and mount as in check 4. Draw camera W and expect the bicycle and rider. Take a page screenshot, not a world image, and expect the riding buttons with the forward hint in the lower one. Open Hints. Expect `bike.riding` above `foot.basics`, with three controls. Close Help, draw W again and expect the same image and the player still mounted.
10. **Milestone 3, edges.** On a coarse pointer at 320 × 480 walk 4 m and expect no `foot.basics`, since the strip was never visible. At S call `helpQA.hinted('foot.seats')`, then `car.driving`, then `foot.seats` again. Expect two entries, with `car.driving` still first. With Hints open change to French and expect the new words in the same task, with the same focus and first visible row. Register a hint that names an unknown control and expect its sentence without that row.
11. **Milestone 4, normal view.** At S mount Help in a plain 848 × 484 test container through `helpQA.mount` and take the entry. Expect no `#help-open`, all three pages and a working `back`. Release both and expect one button again. Mount `mountControls` in a settings page, or in a test container if settings is not built, and expect the same 50 IDs in the same order.
12. **Milestone 4, wide view.** At S register a test `gamepad` binding for all 14 on-foot controls through `helpQA.bind`. The game reads no gamepad, so this checks the list only. Draw camera W, open Help and choose Gamepad. Expect a third choice in the switch and only the 14 bound rows. Remove the binding while it is chosen and expect the list to return to Keyboard and mouse. Close Help and expect the W image to be unchanged.
13. **Milestone 4, edges.** Use `helpQA` for each call here, and record `foot.basics` first. Bind `foot.jump` for keys to `KeyJ`, then to an empty array, then to `undefined`. Expect J, "Not set" and Space, both on Controls and under `foot.basics`. Register `foot.jump` a second time and expect one warning, 50 rows and a running game. Mark `police` as met, replace its article, remove the replacement and expect the first text again. Supply a hint with `replay`, press Show again and expect Help and the map closed and one call. Ten times, call `walk.things.stop()` and then `await walk.things.restart()`. Restart alone does nothing while the features run. Expect one button and one page.
14. **Milestone 4, coverage script.** Run the unit test and the script. Expect the six files in the scan above, the two UI framework key lists, two test-only entries, 11 bus letters and no unmapped key. Add a temporary file with a `keydown` listener for `KeyZ` in a copied tree and expect a failure that names the file and key. Check that all IDs in the table have English and French rows, and that `inventory.mjs` passes.
15. **Milestone 4, cost.** None of these limits has been measured for Help, so the builder must first record the same readings without it. On Ralph, in an ordinary browser at S, open and close Help 50 times, visiting all three pages and opening all groups each time. The median input task must take at most 16 ms and the 95th percentile at most 50 ms. These are the settings spec's limits, about one frame at 60 Hz and a delay that still feels immediate. Paired `walk.info()` readings after `walk.render()` must show 0 added calls, triangles and textures. Over 600 updates with Help closed, the feature's `update` must average at most 0.02 ms, chosen as about 0.1% of a 16.7 ms frame. Ten cycles after garbage collection must leave no added listeners or page nodes.

## Out of scope

- When live hints appear, their look and their triggers belong to `hint-and-tip-system`. The first-day introduction belongs to `onboarding-first-day`.
- Changing bindings, sensitivity and hold or toggle choices belong to `control-and-comfort-options`. Help only shows the result.
- Gamepad input and its button names belong to `gamepad-support` and `gamepad-controls`.
- The pause menu's tabs, blur and layout belong to `pause-menu`. The list of agreed jobs and times belongs to `commitments-journal`.
- Practice areas, tutorial videos, search and links to a web manual are not included.
- Help gives no objectives, tips on winning or list of undiscovered systems.
- On-screen prompts keep their present letters. Relabelling them for other keyboard layouts belongs to the input owners.
