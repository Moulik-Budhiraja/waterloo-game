# Writing, spreadsheet and coding apps

## Summary

The laptop and the shared computers gain three working apps: Longhand for writing, Columns for spreadsheets and Stepwise for code. Each one is a small real editor and also holds short tasks for studying, assignments and work. The tasks are choosing and writing claims that a source supports, building formulas that survive new data, and fixing a program until its tests pass. Files belong to one physical laptop, survive a reload, leave with the laptop when it is stolen and return if it is recovered. There are 160 authored tasks with seeded variations. Computer screens in the world show matching documents. Nothing in these apps skips time, drains a meter or finishes work by holding a button.

## References

All pages were checked on 24 December 2026. No footage was timed for this spec. The frame counts below are quoted from `work-task-kit`. Every other feel value is chosen, and a person with the running game must confirm it.

| Source | Date | What it shows and what to take |
| --- | --- | --- |
| [Supermarket Simulator trailer](https://video.akamai.steamstatic.com/store_trailers/2670630/944042342/22f0d4a80af49cda71ddf24f5e4c69d9431f7fc1/1750818229/dash_h264.mpd?t=1750354455), counted in `design/specs/work-task-kit.md` | 19 June 2025, 60000/1001 frames per second | The terminal reads 2 at frame 914 (00:15.249), 20 at frame 915 (00:15.265) and shows the decimal point at frame 930 (00:15.516). Take the immediate echo with no typing animation. |
| [Human Resource Machine](https://en.wikipedia.org/wiki/Human_Resource_Machine) | Released 15 October 2015 | The player can run, pause, step and change the speed of a program. An error stops it at once, and solutions are tested on data beyond the shown example. Take the step controls, the immediate stop and the hidden tests. |
| [Hacknet](https://en.wikipedia.org/wiki/Hacknet) | Released 12 August 2015 | The same work can be done by typing or through a graphical display. Take the rule that every typed action also has a pointer or touch route. |
| [Aalto University typing study, reported by ScienceDaily](https://www.sciencedaily.com/releases/2018/04/180405101720.htm) | 5 April 2018 | 168,000 volunteers typed 136 million keystrokes at a mean of 52 words per minute, and the fastest reached 120. Use the mean to size writing tasks. |
| [W3C grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) | Undated living page | Arrow keys move between cells, Home and End move along a row, Ctrl+Home and Ctrl+End reach the corners, Enter or F2 edits, and Escape leaves editing. Use these keys in Columns. |
| [CS 115 course outline](https://student.cs.uwaterloo.ca/~cs115/PDF/1205_CS115CourseOutline.pdf) | Spring 2020, read only as a search summary | Public tests are very simple, and passing them does not guarantee marks. Use visible and hidden tests. |
| [The Sims 4 writing guide](https://www.carls-sims-4-guide.com/skills/writing/) | Undated, read only as a search summary | Writing there is a queued action that takes in-game hours. Do not use that model. |

The existing game was read in `src/device-services.ts`, `src/device-market.ts`, `src/connections.ts`, `src/learning.ts`, `src/input.ts` and the `ui-framework`, `inventory-and-ownership`, `save-state`, `feature-modules`, `game-clock` and `capture-harness` folders under `src/things`. Keep the EliteBook laptop, its purchase, its `Working` model and every current device choice.

What exists today:

- The laptop opens only phone-style menus in `#phonePanel` and has no files. No screen in the world shows a live document.
- Only one laptop can ever be bought. `property.units` holds one ID under `fold`, and a sold offer leaves the listings. No thief can take it, and no play action recovers or replaces it.
- Timetable already opens a small course in `src/learning.ts` with one loan, one study call and one quiz. Keep it. Study sheets never set its `studied` or `passed` fields.
- [laptop-desktop-shell](laptop-desktop-shell.md), [work-task-kit](work-task-kit.md) and [home-electronics](home-electronics.md) have specs but no code.

## Player experience

The player opens the laptop and picks Documents. The list shows the files on this machine with their app, last saved time and any due time. Opening a file fills most of the screen with an app window, with the brief on the left and the work on the right.

**Longhand.** A blank page is an ordinary text editor. An assigned page has a short source on the left and four numbered lines on the right. Each line offers three claims. One is supported by the source and two are not. The player decides which claim is true and types it. Once the first word identifies a claim, the rest appears in pale grey. Wrong letters are underlined in red when the player leaves the line. The app says whether the claim is right only after the work is handed in.

**Study sheets.** The player reads a source, closes it and fills six missing terms from memory. The sheet marks each term as recalled, looked up or missed. The player can reopen the source, but later terms count as looked up.

**Columns.** The player compares receipts with a sheet, finds the one wrong entry and writes four formulas. Results and errors appear as each formula is entered.

**Stepwise.** The player reads a 6 to 12 line program with one to three faults or gaps. Run shows three visible test results. Step moves one statement at a time and shows the value of each variable. Two more tests run at hand-in.

In a good version, letters appear as they are typed and a wrong answer shows its reason. In a bad version, a bar fills while the player waits, the caret jumps when a notice arrives, a typed total passes as a formula, or a stolen laptop's essay appears on the replacement.

The game continues behind the window. A deadline can pass and, once an item supplies theft, the laptop can be taken. Close always works, and it keeps the draft unless storage refuses it.

## Behaviour and numbers

### Window and controls

All sizes are in CSS pixels at text scale 1 and are chosen to fit the existing 1152 × 720 and 960 × 540 QA views.

- The window is the smaller of 1,120 and viewport width minus 32 wide, and the smaller of 680 and viewport height minus 40 high.
- The title bar is 44 high, the toolbar 48 and the status bar 28. At full size the content is 680 − 44 − 48 − 28 = 560 high.
- The outer padding is 16 on each side, the brief is 340 wide and the gutter is 16. At full width the editor is 1,120 − 32 − 340 − 16 = 732 wide. At 960 wide the window is 928 and the editor is 928 − 32 − 340 − 16 = 540.
- When the window is narrower than 760, show Brief and Work tabs instead of two panes. The chosen tab, caret and scroll positions persist.
- On touch, controls are at least 44 × 44. When the on-screen keyboard opens, scroll the caret at least 24 above it.

The title bar is the framework's own title and its 44 × 44 Close button, so do not draw a second pair. The toolbar, content and status bar fill the model's `preview` node, which is 680 − 44 = 636 high at full size. The toolbar shows Save, Undo, Redo and the app's own actions. The status bar shows `Saved`, `Draft`, `Not saved` or `Storage full`, the game time and any due time.

These window rules apply until `laptop-desktop-shell` is built. Inside a shell window, the shell owns the size, title bar, Close, Tab and Escape, and the editor uses the space it is given. Its default windows are at most 960 wide and 714 at a 1152 viewport, so they often start with tabs.

| Input | Result |
| --- | --- |
| Ctrl+S or Cmd+S | Save. The browser's save window must not open. |
| Ctrl+Z, Ctrl+Shift+Z or Ctrl+Y (Cmd on a Mac) | Undo and redo, up to 100 edits per open file (chosen to bound memory). |
| Ctrl+Enter or Cmd+Enter | Run in Stepwise. It does nothing in the other apps. |
| Escape | Cancel an open cell edit first. Otherwise close the window. |
| Tab and Shift+Tab | Move to the next or previous control. Tab never inserts a character. |

The app handles these keys itself through the new `key` hook below. The framework's Tab rule skips a `textarea` without a `tabindex`, its arrows move between buttons and its digits press them. None of that may happen inside an editor. The framework focuses its own panel on opening, so the app then focuses the editor.

Every action also has a visible button. A key pressed while an input method is composing text belongs to that input method.

### Editing, saving and closing

1. A key or tap changes the text in the same browser input event, with no typing animation. The change must be painted by the next rendered frame.
2. The file is now a draft. Store the draft 1.0 s after the last edit, and at least once every 5.0 s during continuous typing. Both values are chosen to limit loss and storage writes. Count these times, and those in Stepwise, by adding the `dt` that the feature's `update` receives. An open window does not pause the world, so `update` continues.
3. Save writes the current text as the next revision. A new file has revision 0. Call `ctx.checkpoint()`, which returns nothing, then read the status that `save-state` reports for `productivity-apps`. Show `Saved` only for `durable`. Saving unchanged, already durable text does nothing, so the revision does not advance.
4. Close stores the draft immediately. It does not create a revision. Reopening shows the draft and the caret position. Use the definition's `close(reason)` callback, because Close, Escape and an opening phone page all pass through it.
5. Hand in is available only for assigned work and practice. The press checks device access again, saves, grades that exact text and creates a read-only copy. The press is final when the button is released over it. Moving off the button before release cancels it. If the copy is not durable, nothing is handed in and the window shows `Not saved`.

One file may be open in one window at a time. Opening it again focuses the existing window.

### Limits

All features share the browser's storage. The file limits are those of `laptop-desktop-shell`, so its store can take the files over unchanged. The others are chosen.

- One file is at most 32,768 bytes. This is the UTF-8 length of its JSON record, including the saved text and the draft.
- A Longhand file holds 12,000 characters. With a saved text and a full draft, plain English uses 24,000 bytes and leaves 8,768 for the rest. A Columns file has 26 columns and 100 rows, with 200 characters per cell. A Stepwise file has 200 lines of at most 160 characters. The byte limit applies first when a file is full of long cells, long lines or non-English letters.
- A laptop holds 64 files and 131,072 bytes. All laptops together hold 393,216. A public session holds 16 files and 32,768 bytes in memory and is not stored.
- Handed-in copies hold 65,536 bytes, apart from any device. Assignments, scores and settings hold 32,768. The whole record is therefore at most 393,216 + 65,536 + 32,768 = 491,520 bytes.
- Refuse an edit that passes a character, line or cell limit, keep the previous text and state the limit in the status bar. Refuse a draft, save or hand-in that passes a byte limit and show `Storage full`. The text stays on screen. Never delete another file to make room.

Every checkpoint copies, checks and rewrites the whole record, and other features' saves share the same storage. This cost has not been measured. In milestone 1, measure one checkpoint at the full 491,520 bytes on Ralph before accepting these limits. If its 95th percentile exceeds 8 ms (chosen), lower the limits or lengthen the draft delay.

### Longhand tasks

Each brief contains a source of 80 to 140 words and six points. Each point has three claims of 40 to 80 characters. A seed chooses four points. The choice of four from six gives 15 sets, so 40 briefs give 600 sets.

Claims for one point must start with different words, ignoring case. Every pair must have a Levenshtein distance of at least 25% of the longer claim. The task validator enforces both rules.

After the player types a first word and a space, show the matching claim in grey ahead of the caret. Grey text is not part of the document.

Grade each line as follows. Convert to Unicode NFC, trim the ends and reduce repeated spaces to one. Let `e` be the smallest Levenshtein distance to any claim and `n` be that claim's length. Case and punctuation count as characters.

| Result | Points |
| --- | ---: |
| Supported claim, `e / n` at most 2% | 10 |
| Supported claim, `e / n` above 2% and at most 10% | 8 |
| Unsupported claim, `e / n` at most 10% | 3 |
| Empty, or `e / n` above 10% | 0 |

At `n = 60`, one error is 1.7% and scores 10, two are 3.3% and score 8, six are exactly 10% and score 8, and seven are 11.7% and score 0. A line cannot match two claims, because they would then be at most 20% of the longer length apart, and the validator requires 25%.

The task score is `round(100 × points / 40)`, rounding halves up. The points are chosen so that judgement matters more than spelling: four wrong but perfectly typed claims score 30.

Four claims of 60 characters take 240 / (52 × 5) = 0.92 minutes, or 55 s, to type, plus reading. Speed never affects the score.

**Assisted typing** lets the player select a claim and then press Next word to place one word at a time. It is off by default with a keyboard and on by default with touch, and the player can change it. It has no score penalty.

### Study sheets

Each of the 60 sheets has a source of 100 to 180 words and 12 terms. A seed chooses six terms, giving 924 sets per sheet. The answer lines cannot be edited while the source is open. Close source unlocks them.

Compare terms after NFC, trimming and lower-casing. Accept one Levenshtein error in answers of at least five characters and none in shorter ones. The validator rejects two answers on one sheet that are within two errors of each other.

Reopening the source marks every unfilled or incorrect line as looked up, permanently for that attempt. A correct line that was filled before the reopening remains recalled. The reopening message says so, but neither it nor the app shows which or how many lines are wrong before Finish.

Finish shows each line and reports `recalled / 6`. Looked-up terms count as finished but not as recalled. Six recalled gives 100, three gives 50 and none gives 0. A new attempt uses the next seed.

### Columns

Cells accept text, numbers and formulas that begin with `=`. Formulas support text in double quotes, `+`, `-`, `*`, `/`, parentheses, single references, rectangular ranges and the functions `SUM`, `AVERAGE`, `MIN`, `MAX`, `COUNT` and `ROUND`. Names ignore case. `ROUND` takes a value and 0 to 6 decimal places and rounds halves away from zero. Relative references move when a formula is copied. A `$` keeps a row or column fixed.

`SUM`, `AVERAGE`, `MIN`, `MAX` and `COUNT` ignore text and empty cells in a range. An empty cell used directly in arithmetic is 0. `SUM` and `COUNT` of no numbers give 0. The other three give `#DIV`, `#VALUE` and `#VALUE` in the order `AVERAGE`, `MIN`, `MAX`.

| Shown error | Cause |
| --- | --- |
| `#DIV` | Division by zero, or an average of no numbers. |
| `#NAME` | An unknown function or name. |
| `#VALUE` | Text used in arithmetic, or an unreadable formula. |
| `#REF` | A reference outside A1:Z100. |
| `#LOOP` | A cell that depends on itself, directly or through other cells. |

An error passes into every cell that uses it. The status bar explains the selected error in one sentence. Recalculate dependent cells in the same event that commits the edit.

Selecting a cell and typing replaces it. Enter or F2 edits it. Enter commits and moves down, and Escape restores the old content. Clicking another cell commits the edit, unless the formula ends in `=`, `(`, `,`, `:` or an operator. Then the click inserts that reference.

Data columns are 96 wide, the row header is 40, the column header is 28 and rows are 28 high, or 44 on touch. At full size, (732 − 40) / 96 = 7.2 columns fit. The formula bar is 40 high, so (560 − 40 − 28) / 28 = 17.6 rows fit. Draw only visible cells and one extra row and column.

Each of the 24 task templates has one data entry that disagrees with a receipt in the brief, and four answer cells. This makes five units of 10 points each.

- The wrong entry scores 10 when it is corrected and 0 otherwise.
- For each answer, replace all data cells with the template's hidden data and recalculate a private copy. A result within 0.005 of the hidden answer scores 10.
- Otherwise, a cell whose shown value is within 0.005 of the correct visible answer scores 6. This is a typed total, or a formula that works only for this data.
- Anything else, including an error, scores 0.

The task score is `round(100 × points / 50)`. An untouched sheet scores 0. Four typed totals and no correction score 24 × 2 = 48. A correct formula still earns 10 when the wrong entry has not been repaired. The status bar says `Formula` or `Typed value` for the selected answer.

### Stepwise

Stepwise runs a small language of our own in an interpreter written for this item. Never pass player text to `eval`, `Function`, a script element or a worker made from that text.

The language has numbers, text, `true`, `false` and lists. It has `let`, assignment, `if`, `else`, `while`, `for item in list`, `fn`, `return` and calls. It has `+ - * / %`, comparisons, `and`, `or`, `not`, list indexing from 0, and the functions `len`, `push`, `floor`, `text` and `print`. Blocks use braces and comments begin with `#`. The remainder has the sign of the first number, and negative zero becomes 0. `+` joins two texts, and mixing text with a number is an error. Conditions must be `true` or `false`.

One step is one executed `let`, assignment, call statement or `return`, or one evaluation of an `if`, `while` or `for` head. The final check that ends a loop also counts. A test stops with `Stopped after 10,000 steps` when it would execute step 10,001. Calls may nest 100 deep, a list may hold 1,000 items, a text may hold 10,000 characters and one test may print 100 lines. All four limits are chosen.

Each of the 36 tasks has a 6 to 12 line starter, three visible tests and two hidden tests. A seed chooses one of at least four input sets. The score is `100 × passed / 5`, so the results are 0, 20, 40, 60, 80 and 100. The untouched starter may pass at most two tests. The validator also rejects a task when any constant return value passes more than two tests.

- **Run** executes the visible tests and shows each input, expected result and actual result. Show results as soon as they exist, with no added wait.
- **Step** highlights the first statement and then advances one step per press. The variables pane shows the values after the last completed step.
- **Play** highlights the first statement at once and advances every 200 ms. **Fast** advances every 50 ms. Both are chosen.
- **Pause** stops before the next step. **Reset** returns to the start and keeps the code.
- Editing the code ends a run in progress and clears its results.

An error names its line, marks that line and stops that test. The other tests continue. Execution uses at most 4 ms (chosen) in any one frame and continues in the next.

Code uses a 14/21 monospaced font. A new line copies the previous indent and adds two spaces after `{`. The line number gutter is 48 wide. The results pane is 180 high, leaving (560 − 180) / 21 = 18.1 code lines.

### Which score decides

None of the four receivers below is built. Until one is, its kind of task cannot be assigned in play, and only practice is offered.

- **Practice** shows the score and keeps the best score for that task. It gives no course marks or pay, and its copy is dropped after scoring.
- **Coursework** passes the score, the document and its deadline status to `course-portal`. That item decides late rules, marks and resubmission.
- **Study** passes recalled terms to `university-enrolment-and-grades` and `activity-proficiency`. Those items decide the effect.
- **Work** passes through the `work-task-kit` terminal step. Its 100, 50 or 0 grade decides pay and discipline. Our validator passes only when every unit has full credit: 40 of 40, 50 of 50 or 5 of 5. An unsuccessful submission shows the incorrect units, keeps the draft and lets the player repair them. A work document never shows the app's own percentage.

Results show each unit, its points and a one-sentence reason from the task data.
### Time

These apps never advance the clock. `wait-and-sleep-interface` owns skipping time. Deadlines use the date and minute that the player sees when Hand in is released. Read them with `ctx.clock.current()` and store the instant from the `game-clock` service's `boundary(date, minute)`. Do not use the service's `now()`: while the time is pinned, as it is under `?qa`, it returns the hidden running time. Work handed in within the due minute is on time, and work one minute later is late.

### Task data

| Kind | Authored | Coursework | Work | Practice |
| --- | ---: | ---: | ---: | ---: |
| Writing briefs | 40 | 25 | 12 | 3 |
| Study sheets | 60 | 57 | 0 | 3 |
| Spreadsheets | 24 | 12 | 9 | 3 |
| Programs | 36 | 21 | 12 | 3 |
| Total | 160 | 115 | 33 | 12 |

The counts are chosen. Coursework covers Arts, Engineering, Environment, Health, Mathematics and Science, each with at least three writing briefs and eight study sheets. Work covers office claims, reports, news stories, software tickets, budgets and timesheets. All text is original. A real organization may be named only for a sourced fact, with its link in the task data.

A task's seed is the first 32 bits of SHA-256 of `taskId + "|" + assignmentId`. Use a small synchronous implementation, because the browser's own `crypto.subtle` is asynchronous and needs a secure page. The assignment stores the seed, so a reload never changes the questions. Practice uses the attempt number as its assignment ID. The course portal requests a task by app, kind and faculty. The next task is the least-used match, with ties broken by task ID.

Documents shows a Practice list, read from the task data. A practice file is created only when the player starts a task, and it then counts as an ordinary file. Milestones 1, 2 and 3 each ship the three practice tasks of their own app and list no other app. Milestone 4 adds the three practice study sheets and the assigned tasks.

## States and edge cases

A file moves between `clean`, `draft`, `saving` and `handed in`. Device access is `available`, `closed`, `missing` or `retired`.

**Reload.** Restore files, drafts, best scores and assignments. The window starts closed. An edit made less than 1.0 s before a browser crash may be lost, but `visibilitychange` to hidden stores the draft immediately. A program run does not survive a reload.

**Failed save.** Keep the text in memory, show `Not saved` and do not advance the revision. What happens next depends on the `save-state` status:

| Status | Action |
| --- | --- |
| `pending` | The browser refused the write. Retry the draft after 5 s. |
| `unavailable` | Storage cannot be used. Retry only when the player presses Save. |
| `conflict` | Another browser tab wrote the record. Say so and ask the player to reload. Do not retry. |
| `corrupt`, `newer`, `migration-failed` | The host protects the old record and ignores every write. Say that files cannot be saved. Editing still works for this visit. |

`ctx.saved` is empty both for a new game and for a protected record, so read the status before treating the save as new. Storage calls are synchronous today. When the shell's asynchronous `save` replaces them, ignore a reply whose revision is lower than the current one.

**Failed task load.** Show `This file could not be opened` with Retry and Close. Do not change the saved file. An unknown task version opens as a read-only document. If the descriptor's `accepts` returns false, the host protects the whole record and no file loads. Therefore `accepts` checks only the outer shape and the total size. Check each file in `setup`, skip a malformed one and write its original data back unchanged.

**Theft.** Inventory decides who physically has the laptop. Its listener runs inside the commit, where a nested commit is refused and slow work delays every other owner. The listener therefore only compares the object ID and marks the laptop. The next feature update stores the draft, stops any program, closes the window and shows `Your laptop was taken. N files are on it.` The files stay under that laptop's object ID, and theft does not change its owner. A replacement laptop has no files. If the theft is committed before Hand in is released, nothing is handed in, even in the short time before that update. If Hand in was released first, the immutable copy already exists and remains valid.

When the shell is built, its rule wins: a taken laptop refuses the last write, so up to 1.0 s of typing since the last stored draft is lost.

**Recovery.** When the same object returns, its files and draft return with it. If `stolen-device-contents` or a buyer has called `wipe`, the device returns empty and the list says `This laptop was reset`. Destroying or retiring the object deletes its files in the next update. Delete only for a `retire` change in the event. An empty `get(id)` also describes a removed or quarantined object, so it is not a reason to delete.

**Lost access without theft.** Custody, a closed building or a revoked login closes the window and stores the draft. It does not use the theft message. Custody sends no inventory event for a laptop, so while a laptop file is open, check `city.state.property.online('fold')` in each update. Custody today closes only the phone panel and does not know about this window. A laptop left at home keeps its files there. Battery loss is owned by `home-electronics` and has the same effect as Close.

**Public computers.** Files belong to the login session. The status bar says `Files here are deleted when you sign out`. Sign out asks once when any file has not been handed in, and offers Stay or Sign out. Today a computer session is the flag `Devices.terminal`. It becomes true when the player chooses Use computer, which appears only when their phone is left or signed out and the IST desk has authorized them. It becomes false when they leave the seat. Until the shell exists, leaving the seat therefore counts as sign-out and deletes the files without a question, there is no idle sign-out, and a reload also ends the session. The question appears only for the Sign out button. The shell later brings its own rules: a 15 minute idle limit, a session that survives standing up, and a small Account folder that is kept.

**Interruptions.** A notice or approaching person never takes text focus. Opening any phone page closes the window with reason `interrupted` and stores the draft. A game event that removes the player's control does the same. Closing the window returns control at once.
**Two rules at once.** Theft wins over an unfinished save after the draft is stored. A hand-in released before the frame that commits a theft is complete before it, because browser input runs between frames. A deadline that passes during editing changes the status to `Late` and leaves the document open.

**Weather, season and time.** These have no effect on files. Rain damage to a laptop belongs to `home-electronics`.

**Startup and shutdown.** One feature that throws in `setup` stops every feature and the map, so there is no fallback for this item alone. `setup` must not throw for bad tasks, bad saves or a missing optional service, and it must not wait for task data. Load that data when Documents first opens. An error thrown in `update` removes this feature and any that require it. Catch task and program errors inside the window, so that this does not happen. Cleanup removes the Documents choice, so the original device choices keep working. Cleanup also stops timers and runs, stores a draft and removes the window. Restarting creates one window and one set of listeners. A task load that finishes after cleanup is discarded.

## Interfaces

Put code in `src/things/productivity-apps/`, authored tasks in its `tasks/` folder, the task validator in `tools/things/productivity-apps/` and any future exported asset in `public/assets/things/productivity-apps/`. This item ships no exported asset. A folder under `src/things` with a `thing.ts` is found by the build, so there is no list to edit. Require only built features: `ui-framework`, `inventory-and-ownership`, `save-state`, `game-clock` and `localized-text-system`. An unknown required ID stops the whole game.

### Provided

| Function or event | Use |
| --- | --- |
| `apps()` | Returns the three app IDs, names and icon names for the desktop shell. |
| `mount(container, documentId, {device, session})` | Mounts an editor and returns `{focus, close}`. The shell uses it for windows. |
| `files(device, session?)` | Lists file metadata without content. |
| `read(device, documentId, actor)` | Returns content after `inventory-and-ownership` grants access. |
| `create(device, app, name, content?)`, `rename`, `remove` | File operations. Names have 1 to 48 characters, and a second `Essay` becomes `Essay 2`, as in the shell. |
| `assign(device, {taskId, assignmentId, kind, due?, faculty?})` | Creates one document. Repeating the same assignment returns the existing one. An unknown task or kind returns `unknown` and logs a warning. |
| `bindWork(device, documentId, terminalSession)` | Connects a document to one work-task terminal step. |
| `exportCopy(documentId, revision)` | Returns an immutable copy for email, printing or an assignment. |
| `releaseCopy(assignmentId)` | Removes a handed-in copy when the item that marked it no longer needs it. |
| `wipe(device)`, `clearSession(device, session)` | Deletes files after the caller's authority has been checked. |
| `paintScreen(context, width, height, view)` | Draws a document on a world screen, in 512 × 288 coordinates scaled to the canvas. |
| `activity()` | Returns the app and `reading`, `typing`, `running` or `idle`. Typing means an edit in the last 1.0 s. |
| `subscribe(listener)` | Reports `opened`, `edited`, `saved`, `handed-in`, `studied`, `closed`, `lost` and `deleted`, in that order when several occur. Events are sent from the next update, after the change is stored. A listener's error is caught. |

A saved file has `id`, `device`, `app`, `name`, `content`, `revision`, `author`, `created`, `modified`, optional `draft`, optional `task` and `sources`. `sources` lists any other game document whose text was pasted into it. `handed-in` contains the assignment ID, document ID, revision, text digest, score, units and game instant.

Saved state is one plain JSON record, `waterloo.thing.1.productivity-apps`, version 1 and scope `world`. The host writes it when the feature calls `checkpoint`. It holds files by laptop object ID, handed-in copies, assignments, attempt numbers and best scores. Leave optional fields out instead of storing `undefined`, which the host rejects. The first version has no old saves to migrate.

### Used

- **`laptop-desktop-shell`** has a spec but no code. It owns login, windows, the taskbar and the file store. When it exists, call its `registerApp('productivity-apps', app)` once for each app, with its own file type and a `mount(root, ctx)` that wraps this item's `mount`. Its `suspend`, `save`, `close`, `resize` and `dispose` calls map to the close and draft rules above. Its Notes app remains the plain text app.
- **Moving the files.** In the same change, write each laptop's files to the shell's store under the same object ID, read them back, and only then remove them here. This item's `files`, `read`, `create`, `rename`, `remove` and `wipe` then call the shell's store. The saved text, the draft and this item's `revision` all go inside the shell file's body, because the shell counts every write, including drafts, in its own revision.
- **Until the shell exists**, add an optional `documents` field to `Devices`, in the way `conversations` works today. `setup` fills it and cleanup deletes it. `Devices.options` then shows a Documents choice for the `Laptop` client from milestone 1 and for the `Computer` client from milestone 4. Remove that choice when the shell registers.
- **Opening order.** The choice runs while the phone panel is open, and `present` refuses a blocking surface over it. First keep the client and the laptop's object ID. Then call `city.close()`, which resets the client to `Phone`, and then `present`. If `present` returns false because the lift, map or a flight is active, show a notice and open nothing. `Devices.terminal` survives this close while the player stays seated.
- **`work-task-kit`** has a spec but no code. Use `editSession(device, document, revision, fields, validator)` for bound work. Until it exists, use a test double with the same arguments and leave real work assignments unavailable. Do not create a second pay or grade path.
- **`ui-framework`** needs two optional `Definition` fields. The shell asks for the same two, so whichever item is built first adds them. `layout: 'wide'` gives this surface the size above, instead of the normal 390 pixel menu width, and removes the panel padding. The shell adds the value `full`. `key(event): boolean` runs for the open blocking surface before every other key rule, but not during composition. Returning true prevents the browser action and stops the event. When it is absent, existing surfaces behave exactly as today. Without the hook, the window capture listener stops typed keys before an app sees them, but does not prevent the browser's action.
- The app is built inside the model's `preview`. No blocking surface uses `preview` today. The framework destroys and builds it again each time its node changes size and at each new `present`. Give that node a fixed CSS size, so that its content can never resize it, and call `present` once per opening. Keep text, caret, selection, undo and scroll outside the DOM and restore them after a window resize.
- **`inventory-and-ownership`** supplies `access`, `subscribe` and object IDs. The current laptop's ID is `city.state.data.property.units.fold`, and its producer is `city-property`. Use the `physical` and `permission` results of `access(player, id, 'account', 'login', {minute})`.
- **`game-clock`** supplies instants. **`save-state`** supplies the storage status. **`capture-harness`** supplies loopback QA registration.
- **`localized-text-system`** holds interface text in `src/things/localized-text-system/messages.ts`. Rows without French are listed in `tools/things/localized-text-system/fr-CA-pending.json`, and its audit fails when that list or `writers.json` is out of date. `french-localization` finishes them. Player text is never translated.

### Hooks for other items

- `job-office-worker` binds claims, reports and spreadsheets through `bindWork`.
- `course-portal`, `university-enrolment-and-grades` and `activity-proficiency` consume `handed-in` and `studied`. They own marks and skill changes.
- `job-co-op-software-developer`, `hobby-coding-side-projects`, `comp-hackathon` and `event-hack-the-north` assign Stepwise tasks or supply more in the same format.
- `job-teaching-assistant` and `job-newspaper-reporter` use `exportCopy`. `crime-academic-cheating` reads `sources` and decides whether anyone notices.
- `stolen-device-contents` uses `files`, `read` and `wipe`. `stolen-goods-and-pawn` uses `wipe`.
- The shell calls `clearSession` and owns sign-in and idle time. `public-computer-terminals` registers stations with it and owns printing. `home-offices-and-study-rooms` prints an exported copy.
- `laptop-and-computer-use` reads `activity()` for hands and robbery exposure. It owns the body animation.
- `phone-email` sends exported copies. `interface-sound-set` can use the listed events, and this item adds no sound.
- `text-size-and-ui-scale` changes the text scale. At scale 2 the panes use tabs when either would be narrower than 320. `screen-reader-menus` uses the grid roles, live test results and labelled controls supplied here.

### Existing code affected

- In `src/device-services.ts`, add the `documents` field and its choice to `options`. In `tick`, the open laptop model is visible only while the phone panel is open. Also show it while a laptop document is open at the same seat.
- In `src/things/ui-framework/index.ts` and `thing.ts`, add the two definition fields and call `key` first in the keyboard listener. In `src/main.css`, add the wide rule beside `.ui-menu`.
- Preserve the existing calls to `use`, `phone`, `access` and `inbox`, and every button name the replays select. The Documents choice comes last, because digit keys press choices by position.
- Keep these passing: `tools/world/findings/system-devices-play/replay.mjs` alone and with `ALTERNATE=1` or `RIVAL=1`, `tests/device-market.test.mjs`, `device-rival`, `custody`, `learning`, `inventory-and-ownership`, `ui-framework` and `localized-text-system` tests, and `check.mjs`, `map-check.mjs` and `panel-check.mjs` in `tools/things/ui-framework`.
- Existing panels must produce the same markup and key results when neither new field is present. The current equipment sale and pairing rules do not change.

### QA controls

Milestone 1 adds a `walk.productivityQA` object in `src/main.ts`, beside `inventoryQA`. It exists only on a loopback address with `?qa`. Its commands use real services and real saves, so their results survive a reload.

| Command | Effect |
| --- | --- |
| `device()` | Gives the player $50, then buys the EliteBook with the `arrange` and `settle` functions of `src/device-market.ts`. Returns its object ID, laptop A. |
| `take()`, `recover(id)`, `retire(id)` | Commit real changes through `city.state.property.settle('city-property', ...)`. A theft names the thief, a case and a place the thief holds. A recovery names the same case. |
| `replace()` | Creates laptop B with `city.state.property.device('fold', ...)` and the next version number, which also points `units.fold` to it. Play cannot do this today. |
| `use(id)` | Points `units.fold` to a laptop the player holds. |
| `file(name, app, content)` | Creates a file through `create`. |
| `task(name)` | Opens one of the named fixtures below, as if it had been assigned. |
| `storageFail(on)` | Makes only this record's browser write throw, as `inventoryQA.fault` does for inventory. |
| `session()` | Sets the `Computer` client and `terminal` while seated, without the IST visit. Milestone 4. |
| `observe()` | Returns file state, revision, storage status, units, active surface, step count, repaint count and timings. |

Later milestones add their named fixtures. No command may write a score directly. Set the time with the existing `walk.clockQA.pin(instant, sky)`.

Also register the same fixtures with `registerCapture('productivity-apps', adapter)` for still pictures. An adapter has only `prepare(params, seed)`, `ready`, `target`, `observe` and `dispose`, and it is called only by the capture harness. A case names the fixture under `fixtures` and waits for `productivity-apps/ready`.

## Coverage

The apps appear on every laptop the player owns and on every shared computer the shell exposes in Waterloo and Kitchener. No new building or computer is created.

The current game has one buyable laptop kind, `equipment.fold`, and one interactive computer position, at 19.936 m west and 47.16 m south on Dana Porter level 2. Those two are the complete interactive coverage before later device items arrive. The shell's `registerStation` later adds every free workstation seat, and `home-electronics` adds owned devices. A registered device without a usable screen is reported by ID.

All devices share the 160 authored tasks. Assigned tasks appear only when a course or job requests them.

Occupied computers show one of six generated documents: a report, study notes, a budget, a timesheet, a program or a news draft. This needs the live screens of `home-electronics` or `computer-lab-kit`, and neither is built. Choose from the resident's current activity and occupation. A seated library visitor is often only a posed figure without a resident record. For those, and when neither value gives a match, pick from the station ID, so that the choice never changes, and use weights of 30%, 25%, 15%, 10%, 15% and 5% in that order. These sum to 100% and are chosen. Resident pictures never contain the player's text.

## Art direction

The look is our own: a warm paper page, a dark frame and gold focus, with no real product's icons, layout or name. Before release, the builder must search current software names and rename any app that matches a product in the same category.

- Use the `ui-framework` tokens. Its font is Inter, 600 at 16/22, with 700 at 20/25 for headings. Its frame colour is `#172222f5`, ink is `#192123` and focus is a 3 px `#ffcf36` outline.
- The page is `#fbf8f0`, grid lines are `#c9c5b9`, guide text is `#6b7072` and errors are `#a3271f`. These are chosen. Errors also have an underline or icon.
- Longhand uses a 16/26 text line with at most 680 pixels of width. Columns aligns numbers right and text left. Stepwise uses weight and colour for syntax and a gold bar beside the active line.
- App icons are simple line drawings made as inline SVG: a pen stroke, a three-column grid and a stepped line. Each is at most 1 KB.
- The interface has no wear.

On world screens, use the 512 × 288 picture size that the `home-electronics` spec sets, and give it the painter through `setInput(id, 'productivity-apps', paint)`. When the player's own screen covers more than 256 rendered pixels across, use 1,024 × 576. Once the shell exists, its own picture replaces this one on the player's devices and shows no private words. This item then paints only occupied computers of other people. Repaint at most twice per second and only when the visible document has changed. Resident documents repaint once per minute at most, and only one canvas repaints in a frame.

These are live, uncompressed RGBA8 textures. With mips, the small one uses 512 × 288 × 4 × 4/3 = 786,432 bytes, or 0.75 MiB. The large one uses 3 MiB. The worst case is one large player screen and six shared resident pictures: 3 + 6 × 0.75 = 7.5 MiB. The chosen limit is 8 MiB, however many screens are visible. Residents with the same document share its canvas.

This item adds 0 triangles and 0 draw calls because the laptop or monitor already draws its screen. No time or memory cost in this spec has been measured. The app window may use at most 600 DOM nodes. The largest view is the grid, with at most 19 rows × 9 columns = 171 cells plus headers and controls. Task data must be at most 400 KB before compression, loaded only when Documents first opens.

Render beside the approved `Working` laptop in `/assets/device-models.glb`. Its `Display` glass is 0.294 × 0.166 m, a ratio of 1.77, so a 16:9 picture fits. Until `home-electronics` provides a live screen, leave that model's existing screen unchanged.

## Milestones

```json
[
  {"title":"Write, save and lose files in Longhand","goal":"Open Documents from the existing laptop, edit free text and writing briefs, save files to that physical laptop, and prove reload, theft, recovery, replacement and storage failure."},
  {"title":"Build formulas in Columns","goal":"Add the spreadsheet with keyboard and touch editing, formulas, visible errors, receipt correction and grading against a second hidden data set."},
  {"title":"Fix and step through programs in Stepwise","goal":"Add the code editor and safe interpreter with visible and hidden tests, step controls, variable values, execution limits and clear errors."},
  {"title":"Study and work on every computer","goal":"Add study sheets, coursework and work bindings, all 160 tasks, public sessions, mounting in the desktop shell when it is built, and matching world screens on every registered computer in both cities."}
]
```

## Acceptance checks

These checks have not been run. Expected numbers were worked out from this spec, the current code and the fixture text. None can run today, because Documents, `walk.productivityQA` and the fixtures do not exist. Each milestone delivers the parts that its own checks use.

**Setup.** Drive a `?qa` page with a script like `tools/world/findings/system-devices-play/replay.mjs`. Unless a check says otherwise, use fixture seed 1, a 1152 × 720 viewport and device scale 1. After `body.ready`, call `walk.freeze()` and `walk.clockQA.pin(Date.parse('2026-09-15T14:00:00-04:00'), 'Clear')`. The shown time then stays at 14:00. Advance the game with `walk.update(1/60)`. App timers add up those steps, so a stated delay is exact within one step. Where a check says live, call `walk.freeze(false)` and use real time. Do not take real timings in the capture harness, because it replaces the page's clock and timers. A still picture made there uses `when: '2026-09-15T14:00:00-04:00'` and `seed: 1`.

**Pose D** is the Dana Porter workstation used by that replay. Load building LIB level 2 as room `r`, stand at `r.world(-6.741, 14.702)` with yaw `r.yaw − π/2` and pitch 0.19, advance 12 steps of 1/24 s, press E, advance 50 steps of 1/24 s and require `walk.life.seat`. The seat is within 0.85 m of 19.936 m west and 47.16 m south, at height 6.788 m. Call `device()` for laptop A, press P, choose Open laptop and then Documents. Open a named fixture with `task`. Before input, require `observe()` to report the window open and the editor focused.

**The creek fixture** supports these claims, with lengths 51, 53, 53 and 56:

1. `The creek path flooded twice between March and May.`
2. `Water reached the lower footbridge on both occasions.`
3. `Raising the path by 30 centimetres would keep it dry.`
4. `The work should be finished before the next spring melt.`

Its unsupported claims, two for each line, are:

- Line 1: `Nobody has reported any flooding on the creek path.` and `Flooding closed every trail in the city for a month.`
- Line 2: `Only the parking lot north of the creek was affected.` and `Repairs to the footbridge finished before the flood.`
- Line 3: `A new dam upstream is the only possible solution here.` and `The city should remove the path and plant grass there.`
- Line 4: `There is no reason to start any work for ten more years.` and `Construction must begin during the highest water level.`

A script measured every pair within a line. The smallest difference was 68%.

1. **Milestone 1, normal player view.** At D, open the creek fixture. Expect a 1,120 × 680 window, a 340 brief and a 732 editor, each within 1 pixel. Type `The ` into line 1. The remaining 47 characters of claim 1 must appear as guide text. Advance 1.1 s and require the stored draft to contain only `The `. Then open a blank page live and type 50 characters at 100 ms intervals for 5 s. Every character must be present in the editor in its own input event and painted by the next frame. Close the window and require the open laptop model to disappear with it.

2. **Milestone 1, writing score.** Enter claim 1 exactly. Enter claim 2 with two substituted letters. Enter the second unsupported claim for line 3 exactly. Leave line 4 empty and hand in. Claim 2 has 2 / 53 = 3.8% errors. Expect 10 + 8 + 3 + 0 = 21 points and round(52.5) = 53. Then open the fixture again as a new attempt, because the first copy is final, and enter all four supported claims exactly for 40 points and 100. A 60 character boundary fixture with 1, 2, 6 and 7 errors must score 10, 8, 8 and 0.

3. **Milestone 1, wide view.** At D, set the viewport to 1920 × 1080. The window must remain 1,120 × 680 and centred within 1 pixel, with the library visible on all four sides. Resize to 960 × 540 while the caret is after character 20. Expect a 928 × 500 window and a 540 editor. The text, selection and caret must be unchanged, although the framework has rebuilt the node. Close, hold S and require the player to start standing up. Then use 390 × 844 with emulated touch and assisted typing. Select the four supported claims and press Next word 9 + 8 + 10 + 10 = 37 times. Require a score of 100 after 4 + 37 = 41 presses, before Hand in.

4. **Milestone 1, saving keys.** Create a blank page and type `Hello`. After 0.9 s without input, expect no stored draft. After 1.1 s, expect one. Press Ctrl+S and require revision 1, `Saved` and `defaultPrevented` on the key event. Press it again and require revision 1. Edit, press Escape and reopen. Require the draft and revision 1. Repeat Ctrl+S during composition and require no save. Type `P`, `1` and an arrow key in the text and require no phone, no pressed button and a moved caret. Press Tab until every control has had focus once. Run the checks listed under "Existing code affected" and require no changed result.

5. **Milestone 1, theft edge case.** Save three personal files on laptop A and add ` draft` to one. Call `take()` 0.2 s later, which is 12 steps. Press Hand in or Save before the next step and require a refusal. On the next step expect the window to close, the draft to be stored and the message to say three files. The Practice list is not counted. Call `replace()` for laptop B and require zero files. Reload, sit again at D and require the same. Call `recover(A)` and `use(A)` and require all three files, including ` draft`. Require B still to be empty after `use(B)`. Repeat with `take()` followed by `retire(A)` and require A's files to be deleted and B's to be unchanged. Then put the player in custody through the existing custody service with a laptop file open. Require the window to close without the theft message.

6. **Milestone 1, failed storage.** Call `storageFail(true)`, edit and save. Require status `pending`, the text to remain, `Not saved` to show and the revision not to advance. Call `storageFail(false)` and require a durable draft within 5.1 s. Fill laptop A with files of at most 32,768 bytes to 131,064 bytes, which leaves 8. Open one, add 20 ASCII characters and save. Require `Storage full`, no deleted file and the last stored revision unchanged. Put one malformed file beside two good ones in the stored record and reload. Require the two good files, and require the malformed data to be unchanged after the next save. Store a record of version 2 and reload. Require the map to start, a message that files cannot be saved and the stored record to be unchanged. Last, measure the checkpoint time described under Limits, live and outside the harness.

7. **Milestone 2, normal player view and grading.** At D, open the receipt fixture. B2:B5 contain 12.50, 84.00, 47.25 and 16.85. The receipt for B3 says 8.40. Expect the first `=SUM(B2:B5)` in B7 to show 160.60. Correct B3 and require 12.50 + 8.40 + 47.25 + 16.85 = 85.00 in the same event. Enter `=AVERAGE(B2:B5)`, `=MAX(B2:B5)` and `=ROUND(B7*13/113,2)`. Expect 21.25, 47.25 and 9.78. Hidden values 20, 5, 31 and 57 give 113, 28.25, 57 and 13. Hand in and require 50 points and 100.

8. **Milestone 2, typed total.** Open the receipt fixture as a new attempt and repeat check 7, but type `85` in B7. The status must say `Typed value`. The tax formula refers to the typed 85 and gives 9.78 on hidden data instead of 13, so it also scores 6. Expect 10 + 6 + 10 + 10 + 6 = 42 points and 84. In a third attempt, enter all four correct formulas but leave B3 at 84.00. Expect 0 + 4 × 10 = 40 points and 80.

9. **Milestone 2, formula edge cases.** Open a new attempt and, in empty cells, enter `=1/0`, `=NOPE(1)`, `="a"+1`, `=AA1` and two cells that refer to each other. Require `#DIV`, `#NAME`, `#VALUE`, `#REF` and `#LOOP` in both cells of the pair. Begin editing B2, type 9 and press Escape. Require 12.50 and the window still open. Press Escape again and require the window to close.

10. **Milestone 2, wide and touch views.** Capture the receipt fixture at 1920 × 1080 and require at least 7 complete data columns and 17 complete rows. Repeat at 390 × 844 with emulated touch. Require Brief and Work tabs, 44 pixel rows, no control outside the viewport and the same answers through visible controls only.

11. **Milestone 3, normal player view and tests.** At D, open this fixture:

    ```text
    fn total_even(list) {
      let total = 0
      for n in list {
        if n % 2 == 1 { total = total + n }
      }
      return total
    }
    ```

    The visible tests are `[1,2,3,4]` → 6, `[2,2]` → 4 and `[]` → 0. The hidden tests are `[7,8]` → 8 and `[-4,3,14]` → 10. The starter returns 4, 0, 0, 7 and 3, so hand-in must give 1 of 5 and 20. In a new attempt, change `== 1` to `== 0`, run, and require three visible passes. Hand in and require 100. In a third attempt, replace the body with `return 6`, hand in and require 20.

12. **Milestone 3, stepping.** Use the corrected fixture with `[1,2,3,4]`. It executes one `let`, five `for` checks, four `if` checks, two assignments and one `return`, for 13 steps. Press Play. The first statement must highlight at once. The 13th must highlight at 12 × 200 = 2,400 ms, which is 144 updates of 1/60 s, within one update. Fast must reach it at 12 × 50 = 600 ms, which is 36 updates. At the end require `total` to be 6. Pause at step 7, edit one character and require the run to end.

13. **Milestone 3, wide view and runaway edge case.** Run this live at 1920 × 1080, after `walk.clockQA.unpin()`, because a pinned clock does not move. Replace the body with `while true { }` and run. Each visible test must report `Stopped after 10,000 steps`. Interpreter work, timed by `observe()`, must stay at or below 4 ms in every frame, excluding one step already in progress. Run again and press Close at once, and require the run to end. The game clock must keep advancing throughout. Enter `document.title` and require a language error with no change to the page.

14. **Milestone 4, study at D.** Open the QA sheet whose six chosen answers are `osmosis`, `nucleus`, `ion`, `enzyme`, `membrane` and `glucose`. Require locked answers while the source is open. Close it and enter `Osmosis`, `nucleos` and `iom`. Only the third is wrong. Reopen the source, close it, correct `ion` and fill the last three. Finish must show two recalled, four looked up and round(100 × 2 / 6) = 33.

15. **Milestone 4, coursework and work.** No course portal or work kit exists, so named QA fixtures call `assign` and `bindWork`. Assign the program task twice, under two assignment IDs, both due at 14:05. Correct both. Pin the clock to 14:05, hand in the first and require on time. Pin it to 14:06, hand in the second and require late. Assigning either ID again must return its existing document. Require one copy per hand-in and no change to a copy when its document is edited later. Bind the receipt fixture through `editSession`. Submit it first with typed `85`, then repair it and submit again. Require two incorrect units, B7 and the tax cell, after the first attempt. Then require exactly one work receipt, with the kit's grade of 50. Until the kit is built, use the test double and report that pay is unproven.

16. **Milestone 4, public session edge case.** At D, call `session()`, create one file and press Sign out. Require one Stay or Sign out question. Stay must keep the file. Sign out must delete it. Call `session()` again, hand in an assigned file, sign out and require no question and a surviving copy. In a third session create a file and stand up. Require it to be deleted without a question. Reload during a fourth session, sit, call `session()` and require no files. No file may appear on laptop A. Then reach Use computer once without QA, by the route in that replay's `ALTERNATE=1` run: leave the phone at D, ask at the IST desk and return to D. Require Documents among the computer's choices. When the shell is built, replace the standing and reload results with its own session rules.

17. **Milestone 4, matching world screen.** No live screen exists today, so milestone 4 adds a QA plane of 0.294 × 0.166 m in front of the laptop's `Display` glass. Use `setInput` instead once `home-electronics` is built. At D, open the creek fixture, paint its view with `paintScreen`, stop repainting and close the window. The laptop model hides with the window, so the plane must stay. From an independent camera, make the screen cover 256 pixels across. Capture once with the 512 × 288 canvas and once with the 1,024 × 576 canvas at the identical pose. Require a mean channel difference of at most 1 / 255, at least 99.9% of pixels within 8 / 255 and no visible change in an A/B view. If this fails, raise the smaller size.

18. **Milestone 4, all tasks and devices.** Run the task validator. Require 40 + 60 + 24 + 36 = 160 unique tasks and 25 + 57 + 12 + 21 = 115 coursework, 12 + 0 + 9 + 12 = 33 work and 3 × 4 = 12 practice tasks. For every seed set require the stated length, distance, faculty and starter rules. Solve every task from its answer key and require 100. Then list every registered interactive computer in both cities. Open Documents, save, close and reopen on each. Report unavailable device IDs. Today that list is only the EliteBook laptop and the Dana Porter computer, and both are required. Repeat this part as each later item registers devices.

19. **Milestone 4, performance.** Run live on Ralph at D, outside the capture harness. Put six QA screen planes in view for both recordings, so that their draw calls cancel out. Record 600 frames with Documents closed and the planes unpainted, after 120 warm-up frames. Repeat while editing the full receipt sheet at 10 edits per second, with resident documents painted on all six. Time the input handlers directly. The limits are chosen. Require a 95th percentile handler time of at most 4 ms and a median frame-time increase of at most 1.0 ms. Require at most 600 app nodes, 8 MiB of textures, no added draw calls or triangles from this item and one canvas repaint per frame. Open and close 20 times and require listener, timer, node and texture counts to return to the first closed value.

## Out of scope

- The desktop, login, public sign-in, taskbar, browser and window management belong to `laptop-desktop-shell`.
- Sitting, typing hands, the over-the-shoulder view and robbery in public belong to `laptop-and-computer-use`.
- Device models, power, batteries and physical screens belong to `home-electronics`.
- Course marks, late penalties and submission pages belong to `course-portal`. Enrolment and grades belong to `university-enrolment-and-grades`.
- Job offers, shifts, pay and work grades belong to the job items, shifts and `work-task-kit`.
- What a thief or the player does with a stolen device's files belongs to `stolen-device-contents`.
- Email, printing and new interface sounds belong to `phone-email`, `public-computer-terminals` and `interface-sound-set`.
- Real programming languages, file import from the player's own computer, charts, macros, online collaboration and automatic cloud backup are not included.
