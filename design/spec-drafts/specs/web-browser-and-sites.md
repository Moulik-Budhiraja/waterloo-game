# Web browser and site host

## Summary

The phone and the computers get one browser. It has an address bar, Previous page, Next page, Reload, a home page, bookmarks and a history that lasts. The player can type `umbrella.loo`, follow links, go back without paying for the page again, and find yesterday's page today.

The same item gives every other item one way to put a website into the world. An item registers an address with pages, forms and rows of live data. The browser draws them, checks the typing, asks the phone network once and reports the result. Every site must name at least one thing the player can do there, and a check visits all of them to prove it.

`in-game-web` keeps the addresses, the built-in pages and the data charges. `laptop-desktop-shell` and `phone-shell` keep the windows and the handset. This item is the part between them.

**What exists today.** `in-game-web`, `laptop-desktop-shell`, `phone-shell`, `business-websites` and `search-engine` are specs with no code. The carrier, clock, save store, interface framework and text system are built. `in-game-web` must be built before milestone 1. A check that needs a shell cannot be accepted until that shell exists.

## References

- [Internet in GTA V, GTA Wiki](https://gta.wiki/w/Internet_in_GTA_V), edited 25 September 2026. The page says: "The browser bar is now more complete, featuring forward and back buttons and a browser history button." It describes sites on phones and computers that sell vehicles, trade stocks and set the GPS to a property. Take the bar, the same web on both devices, and the rule that a site does something. Copy no name, page or artwork.
- [GTA 5 websites guide, SegmentNext](https://segmentnext.com/gta-5-websites-guide-list-of-all-websites/), undated. The player opens the phone and picks Internet, and the listed sites sell vehicles, weapons, aircraft and stocks. Take the short path from pocket to site.
- [HTML Standard, session history](https://html.spec.whatwg.org/multipage/browsing-the-web.html), updated 21 December 2026. A new navigation clears the forward entries, a navigation either pushes or replaces an entry, and scroll position is restored. Take all three rules, because every player already knows them from real browsers.
- [Back/forward cache, web.dev](https://web.dev/articles/bfcache), updated 16 October 2026. "1 in 10 navigations on desktop and 1 in 5 on mobile are either back or forward". Real browsers keep a full copy of the page so that going back is instant. Take the kept copy, at no data cost.
- [303 See Other, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/303), modified 22 June 2026. A site answers a sent form with a different page, so that a refresh does not send the form again. Take the rule that a sent form leaves the history.
- [in-game-web](in-game-web.md), [laptop-desktop-shell](laptop-desktop-shell.md) and [phone-shell](phone-shell.md) are the contracts this item builds on. Page sizes in bytes and their Web Almanac sources are in the first.

**What the references do not give.** The curator's guide asks a "feel" item to count frames in reference footage. The computer used for this spec cannot play video, so nothing was timed. No written source gives a duration for a GTA V page load or button. Every time below is therefore either an existing rule of the game or marked "chosen". The builder should watch one phone and one computer session in GTA V and note how long a page takes to appear before milestone 1 is accepted. If that differs from the 0 ms added delay here, `in-game-web` owns the change.

## Player experience

I press P on the plaza and choose Web. The bar at the top says `townline.loo`. I choose Near you, then Alderbank Grill, and read the menu. I tap the left arrow and the list is back at the row I left, at once and for no data.

A friend told me about a site. I tap the address, type "umbrella" and press Enter. It says No. Enjoy it. I open the page menu and choose Bookmark.

That evening I sit down at my laptop and open Browser. The window is wider and shows all the buttons. My bookmark is there. The phone's history is not, because that belongs to the phone. I type "aldrbank grill" by mistake. The browser says there is no site at that address and offers Alderbank Grill.

On the credit union's site I choose Name the lobby fern. I pick Kent and press Send. The page thanks me, and the fern has no comment. When I go back I land on the bank's first page, not on the form, so I cannot send it twice by accident.

In the tunnel under E2 a new page does not open. My last pages still do. I walk out and choose Try again, and it loads.

## Behaviour and numbers

### One browser on two devices

There is one browser controller and one renderer, with two hosts:

- **Phone.** The Web entry of the phone home, which `in-game-web` adds, opens this browser in the handset. It keeps its place, label and `data-control`, so there is no second tile.
- **Computer.** The app ID `browser` in `laptop-desktop-shell` replaces that item's built-in browser, on the player's laptop and on lab and library computers.

Each host has its own session: its own entries, position and saved copies. Only one host is visible at a time. Showing one suspends the other, which keeps its session until it is closed.

There are no tabs, and the computer has one browser window (chosen, because the shell allows one window per app and history already leads back to any page). Someone else's phone does not open this browser. It keeps the existing rules for found phones.

### The bar

All controls are at least 44 by 44 px, the size both shells use, with 4 px gaps. The bar is a `nav` element and its buttons are not inside a `div`. In the phone panel the digit keys press the first nine `div button` elements, and `#phonePanel` itself is not inside a `div`, so 1 to 9 still press the page's own choices. The framework adds `data-control` only to `div button`, so the browser sets it on the bar itself. The bar is inserted after `show`, before the scrolling `.ui-pages` section, so it stays in place while the page scrolls. On a computer, digits arrive through the shell's `AppContext.key`, and the browser gives them to the same choices.

|Width of the browser's view|Controls, in order|Width left for the address|
|---|---|---|
|Under 360 px (phone)|Previous page, address, Page menu|256 − 2 × 44 − 2 × 4 = 160 px in the 304 px handset, and 246.4 − 96 = 150.4 px in a 320 by 480 view|
|360 to 559 px|Previous page, Next page, address, Page menu|446 − 3 × 44 − 3 × 4 − 16 = 286 px in the 446 px window, and 200 px at 360 px|
|560 px and wider|Previous page, Next page, Reload, Home page, address, Bookmark, Bookmarks, History|595 − 7 × 44 − 7 × 4 − 16 = 243 px in the 595 px window, and 208 px at 560 px|

The 16 px is 8 px of padding on each side in a window. The handset already has its own padding. The limits of 360 and 560 px are chosen so that the address always keeps at least 150 px.

The bar is 44 px high with 4 px below it. In a 960 by 540 view the handset leaves 379.2 px for the app, so the page gets 379.2 − 48 = 331.2 px. In-game pages print their address as the first body line. This browser leaves that line out, because the bar shows it.

**Address.** At rest the address is a button that shows the address and path as text. In the narrow bar it may take two lines and breaks after hyphens. The longest business address, `lanternside-trading-post.loo`, has 28 characters, and its longest unbroken two-line half, "lanternside-trading-", has 20. At an estimated 6.5 px a character that is 130 px, inside 150.4 px. An address that still does not fit ends in an ellipsis, and its full text is the button's accessible name. Pressing it replaces it, in the same rectangle, with a text field.

**Disabled controls.** Previous page and Next page are disabled, and stay in place, when there is nothing in that direction. The names are "Previous page" and "Next page" because the existing device replay needs exactly one visible button named Back, which is the page's own.

**Page menu.** On narrow views this button replaces the page with a list: Next page, Reload, Home page, Bookmark or Remove bookmark, Bookmarks, History, Back. Seven rows take 7 × 44 + 6 × 4 = 332 px, so the last row may be cut by 0.8 px and the list scrolls like any page. In the 360 to 559 px layout Next page is left out. The menu is not a history entry. Back returns to the page.

### Going to a page

A link, an address, a bookmark, a history row and `openSite` all make the same request, `in-game-web`'s `open(address,path)`. That service decides whether the activity allows it, whether the page exists, whether it builds and whether the network admits it. It charges the bytes. This item never charges anything itself.

|Request|Bytes on the phone|Bytes on a computer|
|---|---|---|
|First page of a site|2,560,000|0|
|Any other page|1,770,000|0|
|Reload|the same as opening the page|0|
|Sending a form or an action that sends data|1,024|0|
|Previous page, Next page, Back, a saved copy, live rows, menus, Bookmarks, History|0|0|

### One press, from start to finish

1. **Press.** Mouse and touch act on the click. Enter in the address field acts on key down and Go on the click. Digits act on key down. Holding a key or button does nothing more.
2. **Cancel.** Sliding off a control before release cancels it. Nothing is charged and nothing moves.
3. **Decision.** In the same call, `in-game-web` checks, builds and admits. A page that fails to build costs nothing.
4. **Contact.** The new page replaces the old one before the call returns, so the next drawn frame shows it. The added delay is 0 ms, as `in-game-web` sets.
5. **Waiting.** A page whose owner answers later shows Loading at once, with the new address in the bar. After 8 seconds of running game time it becomes the not-opened page (both rules are from `in-game-web`).
6. **Interruption.** Any other navigation, Previous page or closing during Loading cancels the request. Its late result is dropped and not charged.
7. **Buffered input.** There is no buffer. The old buttons are gone after step 4, and `ui-framework` drops a click whose press began before the page changed. A second full press acts on the new page.
8. **Recovery.** The new page accepts input at once. The framework moves focus to the panel during `show`, so after it returns the browser moves focus to the page's title, which has `tabindex="-1"`. Then a screen reader reads it and Tab continues to the first choice.

### Previous page and Next page

A session is a list of at most 20 entries and a position in it. Twenty is `in-game-web`'s limit for saved copies, so every entry has its copy. An entry holds the page as shown, the address and path, the load time, the scroll position, the focused control and any form draft.

- **A new page** removes all entries after the position, adds one and moves to it. The 21st entry drops the oldest.
- **The same address and path** as the current entry replaces it. Pressing a link to the page you are on does not fill the list.
- **A refused or unknown address** also adds an entry, so Previous page returns to where the player was. Try again replaces that entry.
- **Previous page and Next page** move the position by one, show the copy in the same call, and restore scroll and focus. They make no request, so they work with no signal. If the copy is older than 60 game minutes the page adds the line "Saved copy from 17:03" (chosen, because an hour-old opening line can mislead).
- **Reload** requests the page again and replaces the entry. If it is refused, the old copy stays and a line above it gives the reason.
- **The page's own Back** does the same as Previous page. On the first entry it returns to the phone home, or closes the browser window on a computer.
- **Closing** the phone, the browser window or the device ends the session's list. Opening Web again starts at the home page, as `in-game-web` requires. Suspending the phone or minimizing the window keeps the list. Suspending exists only in the shells. In today's phone panel P and Escape both call `city.close()`, which ends the session.

Actions on a copy recheck their facts when pressed, as `in-game-web` already does. The real browser's history, address and tabs are never touched, so the real Back button does what it does today.

### Typing an address

Pressing the address opens the field with all its text selected. The Page menu button becomes Go. The wide bar has no Page menu, so there the Bookmark button becomes Go. The page's content is hidden and in its place are up to four suggestions and Cancel. Suggestions are not drawn over the page, because the panel's arrow keys compare the vertical position of buttons.

Suggestions come only from this device's history and the player's bookmarks. A row matches when the address or title contains the typed text. Bookmarks come first, then the latest visit. There are none for an empty field. The list is computed on each `input` event. Four is chosen because 5 rows of 44 px with gaps are 236 px and stay visible above a small on-screen keyboard.

The typed text is changed in this order:

1. Trim spaces at both ends and make it lower case.
2. Remove a leading `http://` or `https://`, then a leading `www.`, and all trailing slashes.
3. Split at the first slash into address and path. A missing path is the site's first page.
4. In the address, turn each run of spaces into one hyphen.
5. If the address has no dot, add `.loo`.

So " HTTPS://www.Umbrella.loo/ " and "umbrella" both give `umbrella.loo`, and "alderbank grill" gives `alderbank-grill.loo`. After these steps the text may have at most 129 characters: 48 for an address, 80 for a path and the slash. Longer text shows the no-site page. The field itself accepts 141, so that a full address with `https://www.` (12 characters) is not cut. Registered paths are therefore lower case. Empty text does nothing and keeps the field open. The field is a form with a submit handler that stops the real submission. No typed text is ever opened as a real web address.

**No site at this address.** An address nobody has registered costs no data and works without signal, because the browser asks the local list. The page shows the typed address, up to three registered addresses within an edit distance of 2 (Levenshtein, over the part before `.loo`; nearest first, then alphabetical), Search for this when a search engine is attached, Surprise me, and Back. Two is chosen because it covers a swapped or missing pair of letters without offering unrelated names. An unknown path on a known site shows the same page with one choice that opens the site's first page.

**Surprise me** opens the first page of one random registered site, other than the portal and the site just left. It is charged like any first page. It also becomes the eighth of nine choices on the portal, before Back, so that Townline has something to do and not only links.

### Home page

The home page is `townline.loo`. `setHome(address)` lets one owner change it, and its returned function restores the portal. If the home site is missing or its page fails, the browser opens the portal. The Home page button makes a normal request and a new entry.

### Bookmarks

Bookmarks belong to the player's account. They appear on the player's own phones and laptops, and on a public computer while the player is signed in.

- Bookmark saves the address, path and title of the page on screen. On a page already saved, the button says Remove bookmark. It is disabled on the not-opened page, on menus and on private pages.
- At most 24 are kept (chosen: four pages of six). At 24, Bookmark shows "You have 24 bookmarks. Remove one first." and changes nothing.
- The list is in the order added, newest first. It shows six rows, More, Edit and Back, which is nine choices at most.
- Edit shows the same rows, and pressing one removes it. The page keeps its other rows in place and shows Undo in the empty row until the page is left.
- A bookmark whose site is gone stays, and opens the no-site page.

### History

History belongs to the device, as in a real browser that is not synchronized. A stolen phone takes its history with it, and a new phone starts empty.

- A visit is recorded when a page opens. Previous page, Next page, Back, refusals, menus and private pages record nothing.
- There is one row per address, path and Toronto calendar day, with the latest time. A second visit on the same day moves the row to the top.
- A row shows the title, then the time for today or the date for an earlier day. Pressing it requests the page.
- Each device keeps 100 rows, and the oldest is dropped (chosen: about 17 pages of six, more than anyone will page through). Four devices are kept. A fifth replaces the one unused for longest. Today the player can own at most four phones and one laptop, and a replaced phone cannot be made active again. A list's key is the carrier's `status().id` for a phone (`original`, or a model and sale version such as `basic:1`) and `fold:` with the sale version for the laptop.
- The list shows six rows, More, Edit and Back. Edit removes single rows and offers Clear history. That asks "Clear 37 pages from this phone?" with Clear and Keep.
- A public computer keeps its list in memory only, until the shell reports sign-out. It is not one of the four saved lists.

### Forms

A page may hold one form with up to six fields (chosen, so that it needs little scrolling in the handset). Longer tasks use several pages.

|Field|What the player uses|Checked before sending|
|---|---|---|
|text|One line, or up to four lines when `lines` is set|Length, at most 500 characters. The page's owner may set less|
|number|A field with Less and More buttons|Whole number within the least and greatest values|
|money|A field that shows dollars and cents|Whole cents within the limits. "12.5" is read as $12.50. More than two decimals is refused|
|choice|2 to 8 rows, one selected|One of the offered values|
|date|Previous day and Next day buttons around the date|Within the owner's range|
|toggle|One switch|Nothing|

A field has a label above it, a help line if needed, and an error line below it. An error is words, such as "Enter an amount from $5.00 to $200.00", never colour alone. Fields are native controls, so the on-screen keyboard and text composition work. Letters, digits, arrows and P go to the field. Escape follows each shell's own rule.

Form buttons (Less, More, the day buttons, the choice rows and the switch) are not inside a `div`, so digits still press only the page's choices. Each gets its own `data-control`, a 44 px height and a style from the browser, because the panel's rules cover only `div button`. Tab reaches them, but the arrow keys do not. A `textarea` needs `tabindex="0"`, because the framework's Tab skips one without it.

**Sending.** Send is one of the page's choices. The order is:

1. Read and check every field. On an error, show all error lines, move focus to the first and stop. Nothing is charged.
2. If the form has a `confirm` text, show it with the values, then Confirm and Change. Forms that spend money must have one, and it must state the total.
3. Disable Send. Give the attempt one event name made from a `crypto.randomUUID()` taken once per page load, and a count. The random part is required: the carrier saves its event names for ever, so a name that repeats after a reload would be sent for free, and an owner would drop a real order as a repeat.
4. `in-game-web` rechecks the activity and admits 1,024 bytes under that event name.
5. Call the owner's `submit(values,{event})`. It returns a success with a next path, field errors, or a refusal text. It may return a promise.
6. On success, show the next page in place of the form's entry. On errors or a refusal, show the form again with the values kept.

The next page is part of the send and is not charged again. Because it replaces the form's entry, Previous page goes to the page before the form.

While waiting, the page says "Sending". After 8 seconds of running game time (the same limit as a page) it says "We did not hear back" with Check again and Back. Check again calls the owner's `status(event)` when it has one, and otherwise calls `submit` again with the same event name. The carrier does not charge the same event twice when the device and byte count are the same (otherwise it answers `conflict`), and owners must ignore a repeated event. So a slow answer can never buy two of something. A late success that arrives while its page is still showing is accepted. One that arrives after the player has left does not change the screen. The owner has still done the work and reports it in its own way.

A draft lives with its entry. It survives Previous page, Next page, suspending and minimizing. It is lost when the session closes. Fields marked `secret` are hidden as they are typed, and are cleared on send, on leaving the page and on suspending. They are never put in a draft, a copy, the save, the log or the probe.

**The first form.** `in-game-web`'s page for Millwright Credit Union has no action of its own, because its branch is outside the world. It gains a link, Name the lobby fern. The page says "Our fern has been in the lobby since the lobby. Members may suggest a name." The choices are Frondsworth, Kent and Interest. After Send it says "You suggested Kent. The fern has no comment." One suggestion is taken per Toronto calendar day, and until the next day the page shows the last one with no form. The text is original and chosen for tone.

### Live rows

A page may have up to six live rows. Each has a label, a `read()` function, and a text of at most 24 characters, for example "Tables free: 3". Pages use them for facts that change while the player looks: a queue, a price, a score, a seat count.

- The browser reads each visible page's rows when the page is shown, and then once per second of running game time. A real page that polls more often would gain nothing a reader could see (chosen).
- Only text that changed is written. A row has a fixed height of one line, so nothing moves and no button shifts under a finger. New rows never appear by themselves. A site that has new items says so in a live row, and the player presses Reload.
- Live rows cost no data. The carrier saves one record for every charge and never shortens the list, so a charge each second would grow the save by 3,600 records an hour.
- On the phone, reading stops while the carrier's `status().allowed` does not contain `data`. That covers fewer than two bars, airplane mode, suspension and a used-up plan. The carrier samples the signal only in a real game step. The rows keep their last text and one line says "Updated 17:03". Reading resumes with the signal.
- Copies reached by Previous page start reading again. Hidden, suspended and minimized pages do not read.
- A `read()` that throws is logged once, and that row says "Not available". It is not called again until the page is loaded again.
- Changes are not announced to a screen reader, because a line each second would talk over everything. The player can move to the row to hear it.

### Site looks

A site may give a theme of three colours: paper, ink and accent. Without one it uses the shell's own colours. Registration refuses a theme when ink on paper, or paper on accent, has a contrast below 4.5 to 1, the limit both shells use for text. The refused theme is dropped with a logged error and the site stays. The bar never takes a site's colours, so a page cannot imitate it.

Rich pages come from `business-websites`, which draws its own `layout`. It attaches its drawing function once. For a page with a `layout`, the browser calls that function with the page's host element after `show`, and calls the returned cleanup before the next page. Without an attached function the plain lines are shown, and they always hold the same facts.

### Private pages

A site or page marked `private: true` is for accounts, health, court and other personal records.

- It is not written to history, cannot be bookmarked, and is not offered as a saved copy after the session.
- Previous page can return to it only while the same session stays open. When the phone locks, the laptop locks, the player signs out, or the device is lost, revoked or taken into custody, its entries are removed and its text leaves the document in the same call.
- The next time the browser is shown after a lock, the position is the nearest earlier entry that is not private, or the home page.

### Performance

Nothing here has been timed. The limits are chosen to fit in one 16.7 ms frame on Ralph with room for the game.

- From the click to the end of `show`, over 50 opens of plain pages: median at most 5 ms, maximum at most 10 ms. `in-game-web` allows 4 and 8 ms for the same page in the old panel. The extra is for the bar and the entry.
- Previous page and Next page: median at most 4 ms, maximum at most 8 ms.
- One update of six live rows: at most 0.5 ms.
- With the browser closed or hidden: no timer, no frame work and no elements in the document.
- One page has at most 160 elements, the limit `business-websites` also uses. Added code is at most 25 KB compressed.

The builder must first time `in-game-web`'s portal alone in the old panel. If that takes more than half of a limit, report it and set the limit again from the measurement. Each charged page also makes the carrier check and save its whole list of charges in the same call, so time this with 1,000 charges in the list, and not only with a new save.

## States and edge cases

- **Closed.** No session, no elements. It ends when the player opens Web or Browser, or `openSite` is called.
- **Page.** Any control works.
- **Editing the address.** The field has focus and the page is hidden. It ends with Enter, Go, a suggestion or Cancel. Previous page also cancels it.
- **Loading.** The new address is in the bar. Previous page, Back, another address and closing cancel it.
- **Not opened.** The page of `in-game-web` with the reason, Try again, Saved copy if there is one, and Back.
- **No site.** Described under Typing an address.
- **Sending.** Send is disabled. Leaving is allowed and does not undo the send.
- **Suspended.** The other host is shown, the phone is lowered or the window is minimized. Loading continues to count only while the game runs. A result that arrives is kept for the entry, and is charged as `in-game-web` charges any page that is shown.

These cases need care:

- **The player may not use menus**, for example during an arrest. The press does nothing. The shell closes the device by its own rule and the session ends.
- **The device goes flat, is dropped, stolen or revoked.** The shell decides and calls the browser's `suspend` or `dispose`. Private entries are cleared first. Lasting history stays with the device's ID.
- **No signal.** New pages, Reload and Send are refused with the reason. A refused Send keeps the form and its values. Copies, bookmarks, history and typing still work.
- **Phone used in a car.** Opening the phone sets the brake, as today. This item adds nothing.
- **Moving, seasons, weather, walls and floors.** The world goes on while a page is open. Only the carrier's signal depends on the place.
- **A site is replaced or removed while it is open.** The page stays as it is. Its next request uses the new owner, or shows the no-site page. Live rows of a removed site stop with their last text.
- **A site throws.** The error is logged once per address per session and the page says "The site has a problem". Other sites are not affected.
- **Two presses of Send in one frame.** The second finds Send disabled and does nothing.
- **The view is resized or rotated.** The bar changes its set of controls. Focus moves to the Page menu if the focused control is now inside it. The page, scroll, field text and entry stay.
- **Long titles.** A title is at most 48 characters. History and bookmark rows wrap to two lines and then end in an ellipsis.
- **The language changes.** Labels and the site's text references change in place without a request. Typed text and stored titles stay as they were.
- **Time skips.** After sleep, live rows are read once and not once per missed second. The one-day rules use the new date.
- **An error in a frame.** An error thrown in this item's `update` releases it, and the items that require it, without saving. The game goes on without them. Its cleanup gives the display back to `in-game-web`, so Web still works in the old panel. `update` therefore catches errors from live rows and listeners. An error in `setup` stops every feature.
- **Restart of the features.** `walk.things.stop()` calls every `save()` first and then the cleanups. `save()` must therefore always return the current lists, with the open session's visits included. A cleanup is too late to save. In its cleanup the browser gives the display back, cancels requests, and removes its app and its registrations. After a restart its owners register again, as in `in-game-web`. Bookmarks and history are read from the save.

**Save.** The item saves version 1 under `web-browser-and-sites`: up to 24 bookmarks, up to four device lists of 100 rows, and the last fern suggestion with its date. A row holds an address of at most 48 characters, a path of at most 80, a title of at most 48 and a time of 13 digits. Control characters are removed from titles, but JSON writes a quotation mark or a backslash as two characters, so a title can take 96. With 29 characters of JSON a row is at most 29 + 48 + 80 + 96 + 13 = 266. The largest history is 4 × 100 × 266 = 106,400 characters and the largest bookmark list is 24 × 266 = 6,384, together 112,784. `accepts` refuses a record above 120,000 characters. The lists are cut to their limits before saving, because the host only logs a refused write and the player would lose the change. A page with a path over 80 characters is recorded as the site's first page.

The record is written when the browser closes or is suspended, and after a bookmark, an edit, a clear or a fern suggestion. It is never written for each page, because a checkpoint rewrites the whole record. A crash can lose the history of the open session and nothing else. Entries, drafts, live values and form values are never saved. If the saved data is unreadable or refused, the existing storage reports it, protects the old record and starts this item empty.

If two rules could decide the same outcome, the order is: custody and activity, the shell, the site list, the page's owner, the carrier, then this browser.

## Interfaces

### What this item provides

The service is `ctx.get<Browser>('web-browser-and-sites')`. No call throws. A bad argument logs one error and returns a function that does nothing, because an error in a feature's setup stops every feature and the map.

- `register(site)` is the one way for items to add a website. It checks the definition, passes it to `in-game-web`'s `register`, and returns the remover. There is no second list. The address rules of `in-game-web` hold: a built-in site can be replaced and returns after removal, and another owner's address is refused.
- `openSite(address,path?,device?)` opens a page from anywhere, for example from an email, a poster or an app. Without a device it uses the visible browser, then the phone. It opens the device through its shell and returns `accepted`, `unavailable`, `locked` or `busy`, as the shell reports.
- `setHome(address)` changes the home page. One owner at a time.
- `attachSearch(open)` adds Search for this, where `open(text)` returns an address and path. One owner at a time.
- `drawLayout(mount)` attaches the drawing function of `business-websites`, with its signature `mount(host,page,buttons)` and a cleanup as its result. One owner at a time.
- `bookmark(address,path,title)` saves a bookmark for another item and returns whether it did. It must be called only from something the player pressed.
- `subscribe(listener)` reports `opened`, `refused`, `sent`, `failed` and `closed` with the address, path, instant and device kind, in the next frame. It never contains form values, and private pages report only their address. Frames stop while the map or an elevator panel is open, so these reports can be late. Anything that must stop at once, such as sound, belongs in the cleanup of its layout, which the browser calls in the same call as the close.

A site has this shape. The first five parts are `in-game-web`'s own.

```ts
interface Site {
  address: string            // lower-case words joined by hyphens, then .loo; at most 48 characters
  owner: string              // the feature's ID
  title: Text                // at most 48 characters when printed
  section: string            // a section of the portal
  page(path: string, view: View): Page | Promise<Page>
  does: { path: string, label: Text }[]   // at least one; each names an action or form on that path
  theme?: { paper: string, ink: string, accent: string }
  private?: boolean
}
interface Page {             // title, lines, links and actions as in in-game-web
  title: Text; lines: Text[]; links: Link[]; actions: Action[]
  form?: Form; live?: { label: Text, read(): string }[]
  layout?: unknown; private?: boolean
}
interface Form {
  fields: Field[]; send: Text; confirm?(values: Values): Text
  submit(values: Values, attempt: { event: string }): Result | Promise<Result>
  status?(event: string): Result | 'unknown' | Promise<Result | 'unknown'>
}
type Result = { ok: true, path: string } | { ok: false, errors?: Record<string, Text>, message?: Text }
```

Registration refuses a wrong address, an empty `does`, a missing owner and a title that is too long. When a page is built, the browser refuses a page with more than nine choices, two equal labels, more than six fields or more than six live rows. It logs the reason and shows "The site has a problem", so a fault is found in testing and not hidden by cutting the page. Send counts as a choice.

`does` is a promise that the check of all sites tests. Sites registered directly with `in-game-web` have no `does`. For them the check looks for an action or form within two presses of the first page.

### What changes in `in-game-web`

These are small shared edits, and its own checks must pass after them:

- It passes `form`, `live`, `layout`, `private`, `theme` and `does` through unchanged.
- While a presenter is attached, a page's Back calls the presenter's `back()`, and the stack of copies is the presenter's. Its own stack is used when none is attached.
- `show(page,state)` gets a state with `kind` (`page`, `loading`, `refused` or `none`), address, path, load time and reason.
- It exports `perform(event,effect)`, its existing action sequence, so that a form uses the same recheck and admission. It passes the event name to the carrier. The effect may return a promise.
- The portal gains Surprise me. Its check 1 then expects nine portal choices and not eight. Millwright Credit Union gains the fern link and page.

### Shells

- `laptop-desktop-shell`: `registerApp('web-browser-and-sites',{id:'browser',…})` with `suspend`, `resume`, `resize` and `dispose`. `registerApp` throws on a duplicate, so the call is caught and logged. `AppContext.online` decides the Offline page. Its built-in browser offers local listings, food counters and used devices. Those stay reachable as Curbside Finds and the business sites, and its Work and wallet app keeps the rows the device replay needs.
- `phone-shell`: `registerApp` with the routes `page` (root), `menu`, `bookmarks` and `history`, in the slot of the Web entry. That shell lets only a named successor take a slot, so its list gains one row: `in-game-web`'s Web entry, successor `web-browser-and-sites`. The browser calls the shell's `back` only from the first entry. The shell's `admit` must not be used for pages, because `in-game-web` already admits them, and its rule is one admission owner.
- If either shell is missing when this is built, the browser mounts in the existing `Connections` panel at its width and the other host is left out. At 960 by 540 the panel leaves 370 − 34 − 2 = 334 px for a laptop, so it shows the narrow bar. Neither missing ID may be in `requires`.

### Existing code to keep, change and check

- `requires` lists `in-game-web`, `phone-network-and-numbers`, `game-clock`, `save-state`, `ui-framework`, `localized-text-system` and the shells that exist. An unknown ID stops the session.
- `src/things/ui-framework/thing.ts` already lets typing in `input` and `textarea` stay in the field, and lets Escape and Tab through. It stops the key event before it reaches the field, so the browser listens to `input` and `submit` and never to `keydown`. It needs no change if the rules for `textarea`, form buttons and focus above are followed. Nothing inside the panel may be positioned, because `navigate` compares `offsetTop`.
- `src/things/localized-text-system/messages.ts` gains the keys under `web-browser-and-sites.` in English and Canadian French.
- `src/main.ts` gains one `get browserQA()` line in the `walk` object.
- Rerun the checks of `in-game-web`, `laptop-desktop-shell`, `phone-shell`, `phone-network-and-numbers`, `messaging-backend` and `ui-framework`, and the plays `tests/contact.mjs`, `custody-play`, `household-play`, `learning-play`, `play` and `response-play`. Expected results do not change, apart from the ninth portal choice.

Code goes in `src/things/web-browser-and-sites/`: `thing.ts` for setup, `index.ts` for the service, `session.ts` for entries, `address.ts` for typing rules, `library.ts` for bookmarks and history, `form.ts`, `view.ts` for drawing and `qa.ts` for the probe. Tests and checks go in `tools/things/web-browser-and-sites/`. Nothing is deleted. There are no models.

### What each dependent item uses

All of them call `register`. This table names what else is ready for them.

|Item|Hook|
|---|---|
|`search-engine`|`setHome`, `attachSearch`, and a text field for the query|
|`business-websites`|`drawLayout`, `theme`; its ordering screens keep `handedOver`|
|`phone-banking-app`|`private`, `secret` fields, money forms with `confirm`|
|`utility-accounts-site`|`private`, money forms, `status` for a payment|
|`marketplace-service`|Text, money and choice fields to post an offer; live row for replies|
|`online-shopping`|Number fields, `confirm`, `status` for an order|
|`rental-listings-site`, `real-estate-site`|Date field to book a viewing; Show on map|
|`vehicle-sales-sites`|`confirm` with the total; `layout` with a car block|
|`course-portal`|`private` pages, choice fields, live row for places left|
|`co-op-job-portal`|Application forms over several pages, `status`|
|`student-forum`|Text field with a limit of 160; live row for new replies|
|`local-news-outlet`|Live row for a running story; `openSite` from other pages|
|`city-services-portal`|Report and permit forms, `private` account pages|
|`hospital-and-health-sites`|`private`, date field, live row for the wait|
|`recreation-registration-site`|Choice and date fields, live row for places left|
|`events-listings-site`|Remind me and Show on map from `in-game-web`|
|`stock-market-site`|Live rows for prices, number field, `confirm`|
|`waterloo-wiki-site`|Links between pages, history|
|`library-catalogue-site`|Text field for a title, live row for copies on the shelf|
|`legal-and-court-site`|`private`, date and money fields|
|`video-sharing-site`|`layout` for its player, whose cleanup stops the sound|
|`resident-home-pages`|`theme`, a guestbook text field|

`drawLayout` accepts the pages of one owner today. `video-sharing-site` must add its block to that layout, or the owner of `layout` must widen it.

## Coverage

|Part of the request|Where|
|---|---|
|A browser on laptop and phone|One browser on two devices; milestone 1|
|Address bar|The bar, Typing an address; milestone 1|
|Back and forward|Previous page and Next page; milestone 1|
|History|History; milestone 2|
|Bookmarks|Bookmarks; milestone 2|
|A single way for items to register websites|`register`; milestone 3|
|Pages|`Page`; milestones 1 and 3|
|Forms|Forms; milestone 3|
|Live data from the world|Live rows; milestone 4|
|Every site has at least one thing to do|`does`, Surprise me, the fern, and the check of all sites; milestones 3 and 5|

The item covers all 217 built-in sites, the sites of the 23 dependent items above and any address registered at run time. It covers the player's phones, the player's laptops, and lab and library computers.

## Art direction

The bar belongs to the device and not to the page. It uses the shell's surface, ink and focus ring, with plain line icons drawn for this project at 20 px in the 44 px controls: two arrows, a turning arrow, a house, a ribbon, a stack of ribbons, a clock face and three dots. The filled ribbon means the page is saved, and the button's name says so as well.

No icon, colour set or layout copies a real browser or GTA V's web. There is no animation when a page changes. Pages stay plain text, choices and fields until a site brings its own look, and the plain page must be pleasant to read by itself: one column at most 720 px wide, the site's name largest, and clear space between text and choices.

## Milestones

```json
[
  {"title": "The browser on both devices", "goal": "The phone and the computers open one browser with an address bar, Previous page, Next page, Reload and Home page. Typed addresses, wrong addresses and pages without signal all give a useful answer."},
  {"title": "Bookmarks and history that last", "goal": "The player can save and remove bookmarks that follow the account, and reopen or clear earlier pages from a history that stays with each device across a reload."},
  {"title": "Sites with forms", "goal": "Other items register a website through one checked call. Forms check typing, send once, survive a slow answer and cannot be sent twice. The lobby fern form can be played."},
  {"title": "Live rows and site looks", "goal": "Pages show facts that change while the player reads, without moving a button or using data, and sites can bring their own colours and rich layouts."},
  {"title": "Private pages and every site", "goal": "Private pages leave no trace after a lock or sign-out, every registered site has something to do, and the browser meets its French, size and speed limits."}
]
```

## Acceptance checks

None of these checks has been run. Expected numbers come from the current code, the dependency specs or chosen limits, with the sums shown.

**Phone setup.** Use the common setup and poses L, D and T of [in-game-web](in-game-web.md): Ralph, Chrome with Metal, loopback with `?qa`, 960 by 540 px, scale 1, touch on, seed 12345, 2026-09-17T21:03:00Z (Thursday 17:03 in Toronto), Clear sky, a new save with $45.00, and `walk.residents.pin()`. That setup also answers `/conditions`, because replacing `Date.now` alone does not set the game's date. Each check starts from a new save unless it names an earlier check. Move time only with `walk.phoneQA.advanceTo(ms)` followed by `walk.step(1/60)`. Data used is the change in the carrier's `plan().used`. Pass the phone's lock first if `phone-shell` shows it. For a wide view use that spec's fixed camera for the pose.

**Computer setup.** Use setup L of [laptop-desktop-shell](laptop-desktop-shell.md), with its seed, time (Thursday 17 September 2026, 13:00) and cameras. Setup C is its library computer. Both start four hours earlier than the phone setup, with another seed, and game time only moves forward. A check that uses both devices with one save therefore starts from the phone setup and gets the laptop with `walk.webQA.laptop()` of `in-game-web`. If the shell opens the laptop only at a seat, use `walk.go` to reach setup L's seat. That keeps the save and the time.

**Probe.** Milestone 1 delivers `walk.browserQA`, present only with `?qa` on the loopback server. `read()` gives the host, entries, position, bar controls and rectangles, element count, and the last 50 open times. `site(definition,owner='browser-check')` registers a test site and returns its remover. In milestones 1 and 2 it calls `in-game-web`'s `register`, and from milestone 3 this item's own `register`. `hold(name)` makes a promise that `settle(name,result)` finishes. `move(pose)` places the player at D, L or T and keeps the phone and its session open, because `walk.go` always calls `city.close()`. Milestone 2 adds `lists(device?)`, which returns the saved rows of one device key. Milestone 3 adds `counts()` with the calls of `submit` and `status` by test sites, and milestone 4 adds the calls of `read`. Milestone 5 adds `lock()`, which calls the same function as a shell's lock. The probe never returns the value of a secret field.

1. **Milestone 1, normal view on the phone.** At D open Web, Near you, Alderbank Grill. The bar reads `alderbank-grill.loo` and data used is 2,560,000 + 1,770,000 + 2,560,000 = 6,890,000 bytes. Press Previous page twice. Townline is shown. Open the Page menu and press Next page. Near you is shown and data used is still 6,890,000. Choose Hazelnut Kitchen. The session has 3 entries, Next page is disabled, and data used is 6,890,000 + 2,560,000 = 9,450,000. Capture the page.
2. **Milestone 1, normal view on the laptop.** This check needs `laptop-desktop-shell`. Without it, open Web on the laptop in the old panel at L, expect the narrow bar and no data used, and leave the sizes below open. In the computer setup open Browser. The window is 595 px wide and the bar has seven buttons and the address, in the order given in The bar. The address is 243 px wide within 1 px. Repeat the presses of check 1 with whichever two business sites Near you lists first. Data used does not change. Exactly one visible button is named Back. At a view of 720 by 480 the window is 446 px wide, the bar has three buttons and the address is 286 px wide within 1 px.
3. **Milestone 1, wide view.** At D with Alderbank Grill open on the phone, capture the wide camera. The handset is wholly inside the frame, the bar is above the page, no control is cut sideways, and the world outside the handset matches a capture with the phone's home open. Close the desktop in the computer setup and capture its wide view: the player is still seated, as before this item.
4. **Milestone 1, typing.** At L open Web, press the address, and type " HTTPS://www.Umbrella.loo/ " and Enter. `umbrella.loo` opens and says "No." and "Enjoy it." Data used is 2,560,000 + 2,560,000 = 5,120,000. Type "alderbank grill" and press Go. `alderbank-grill.loo` opens and data used is 7,680,000. While typing "p1", the P and 1 keys appear in the field, the phone stays open and no choice is pressed. The real page's address, `history.length` and tab do not change.
5. **Milestone 1, wrong address.** After check 4 type "aldrbank-grill". The page says there is no site at `aldrbank-grill.loo`, the first offer is Alderbank Grill (one letter is missing, so the distance is 1), Search for this is absent, and data used is still 7,680,000. Previous page returns to Alderbank Grill. Repeat the wrong address and press Surprise me. A first page opens that is not Townline, and data used is 10,240,000.
6. **Milestone 1, edge case without signal.** At D open Web and Near you (4,330,000 bytes). Move to T with the probe's `move`, which keeps the phone open, and wait for 0 bars. Reload keeps the list and shows "No service" above it. Previous page shows Townline and Next page shows Near you. Type "umbrella". The not-opened page appears with Try again. Data used is still 4,330,000. Move to L in the same way and press Try again. The site opens and data used is 6,890,000. Capture the refused page with T's wide camera.
7. **Milestone 1, entry limits.** Using a test site with 25 linked pages, open pages 1 to 20 from a session whose first entry is Townline. There would be 21 entries, so Townline has been dropped and 20 remain. Press Previous page 19 times. Page 1 is shown and Previous page is disabled. Press the page's Back. The phone home is shown. Open Web and the test site again and follow a link to the page already on screen. The number of entries does not change.
8. **Milestone 1, press rules.** Press a link, slide off it and release. Nothing changes and no data is used. Hold Enter in the address field for 1 second. One page opens. Open a held test page: Loading shows at once with the new address. Press Previous page, then settle the promise. The screen and data used do not change. Open it again and do not settle it. After 479 steps of 1/60 second it still says Loading, and by step 482 the not-opened page is shown.
9. **Milestone 2, normal view.** At L bookmark `umbrella.loo` and `socks.loo` on the phone. Bookmarks lists socks first, then umbrella, then Edit and Back. Get the laptop with `walk.webQA.laptop()` in the same save and open its Browser. Both are listed there. The laptop's History does not list the phone's visits. Capture both lists.
10. **Milestone 2, history rows.** At L on 17 September visit umbrella, socks and umbrella again by typing. History shows three rows: umbrella, socks, Townline. Previous page adds none. Close the phone, call `walk.things.flush()` and reload the game without clearing the save. Go to L, pin the game and open Web. The same three rows are there, now with Townline first, because opening Web visited it again. Close the phone. Advance to 00:00 Toronto time on 18 September (04:00 UTC), and require a receipt with the status `complete`. Open Web and visit umbrella. There are now two umbrella rows and two Townline rows, so five rows in all.
11. **Milestone 2, wide view and clearing.** After check 10 open History and capture L's wide camera. Remove one row in Edit. Four remain and Undo restores five. Choose Clear history. The question names 5 pages. Keep changes nothing. Clear empties the list and leaves the bookmarks.
12. **Milestone 2, edge cases.** Add 24 bookmarks with the test site. The 25th press shows the full message and 24 remain. Visit 101 different pages of a test site. History has 100 rows and the first visit is gone. In setup C sign in at the library computer, visit one page and sign out. After signing in again its History is empty and the account's bookmarks are listed. The sign-in part needs `laptop-desktop-shell`. Then, in the phone setup with some history, buy the model `basic` ($18.00) with `arrange` and `settle` of `walk.inventoryQA`, in the way `walk.webQA.laptop()` buys the laptop, and step once. The carrier's `status().id` is no longer `original`, History on the new phone is empty, and `lists('original')` still returns the first phone's rows. The game has no way to make the first phone active again, so its rows cannot be seen on screen.
13. **Milestone 2, damaged save.** Before the page loads, write a record with 25 bookmarks to `localStorage` under `waterloo.thing.1.web-browser-and-sites`, as `{version:1,data}`. In another run write one above 120,000 characters. Writing it while the game runs would not work, because leaving the page saves again. `accepts` refuses both, the game starts, the browser works with empty lists, and the old record is still stored.
14. **Milestone 3, normal view.** At L open Web, Banks, Millwright Credit Union, Name the lobby fern. Data used is 2,560,000 + 1,770,000 + 2,560,000 + 1,770,000 = 8,660,000. Press Send with nothing chosen. An error line appears beside the choices and no data is used. Choose Kent and press Send twice quickly. The page says "You suggested Kent." and data used is 8,660,000 + 1,024 = 8,661,024. Previous page shows Millwright's first page and not the form. The fern page then offers no form until 18 September at 00:00.
15. **Milestone 3, slow answers.** Register a test site whose `submit` is held and which has `status`. Send. `submit` has 1 call. Just over 8 seconds of steps later the page says "We did not hear back". Press Check again. `status` has 1 call, `submit` still has 1, and 1,024 bytes have been used in all for the send. Repeat without `status`. `submit` has 2 calls with the same event name and the bytes are again 1,024. Settle a send after leaving the page. The screen does not change.
16. **Milestone 3, fields and registration.** In a money field with limits $5.00 to $200.00, the texts 4.99, 5, 12.5, 200, 200.01 and 1.234 give refused, 500, 1,250, 20,000 cents, refused and refused. Register sites with an address in capitals, an empty `does`, a title of 49 characters, and an address already held by another owner. Each logs one error, returns a function that does nothing and never throws, and Townline still opens. A page with ten choices shows "The site has a problem".
17. **Milestone 3, form without signal, and wide view.** At L fill in the fern form, then use the probe's `move` to T and press Send. The reason is shown, Kent is still chosen and no data is used. Return to L and send once. Capture the form with L's wide camera before sending. The field, its error line and Send are inside the handset or can be reached by scrolling.
18. **Milestone 4, normal view.** Open a test site with six live rows that count their reads. After 600 steps of 1/60 second each row has been read 10 or 11 times: once when shown, then 9 or 10 times depending on rounding. Data used does not change after the page opened. Every button has the same rectangle before and after. Capture the page at the start and the end.
19. **Milestone 4, edge cases.** With check 18's page open, use the probe's `move` to T. Reads stop, the text stays and "Updated" gives the time. Return to L and reading resumes. Open the Page menu for 120 steps. There are no reads. A row that throws says "Not available", logs once, and the other five go on. Remove the site and register the same address with `site(definition,'browser-check-2')`, because an address held by another owner is refused. The open page stays, and Reload shows the new one. Use `walk.step(1/60)` for every wait, because a step of 0 runs no feature and samples no signal.
20. **Milestone 4, looks and wide view.** Register a site with ink #222222 on paper #FFFFFF and accent #005A9C, which passes, and one with ink #AAAAAA on #FFFFFF, whose contrast is about 2.3 to 1 and is refused. The second site opens in the shell's colours. The bar looks the same on both. Attach a test function to `drawLayout`. It is called once after the page is shown, and its cleanup once before the next. Capture the themed page with the normal view and L's wide camera.
21. **Milestone 5, private pages.** Open a private test page with a secret field, typed as "zebra-41", between two ordinary pages. History lists only the ordinary ones and Bookmark is disabled. Lock the phone through `phone-shell`, or with the probe's `lock()` while that shell does not exist. The document's text and field values, the save, the log and the probe contain neither the page's words nor "zebra-41". After unlocking, the position is on an ordinary page. Repeat on the library computer with sign-out, which needs `laptop-desktop-shell`. Capture the locked phone in the normal view and L's wide camera.
22. **Milestone 5, every site.** On the laptop, open all sites from `in-game-web`'s list by a fixed script. There are 217 before later items add theirs. Each opens without an error, has 1 to 9 choices with different labels, and has an action or form within two presses. Each `does` entry exists on its path. In the phone setup, open the longest title and `lanternside-trading-post.loo` in the handset at 960 by 540 and 320 by 480. The address is readable in two lines and the page does not scroll sideways.
23. **Milestone 5, language and input.** In Canadian French with text at 200%, repeat checks 1, 9 and 14 in a 320 by 480 view. No label is in English apart from names and addresses, and every control can be reached. Repeat check 1 with the keyboard only, and once with a screen reader's names read from the accessibility tree: each control has a name and disabled ones are marked.
24. **Milestone 5, restart and old checks.** With a page open call `walk.things.stop()` and `await walk.things.restart()`. Stopping closes the phone. Open it again. The visits of the open session are in History. There is one Web entry, one browser app and no page error, and the bookmarks are unchanged. Run the checks and plays listed under Existing code to keep, change and check. They pass, with nine portal choices.
25. **Milestone 5, performance.** On an ordinary page, not one opened by the capture harness, at D with the game running, open and close Web once. Then open Near you, a business page and a menu in turn for 50 opens, and press Previous page and Next page 50 times. The limits are a median of 5 ms and a maximum of 10 ms for opens, and 4 and 8 ms for the others. First make 1,000 carrier entries with `walk.phoneQA.usage('load-'+i,1)`, and write a full history of 400 rows to the save before the page loads. No page has more than 160 elements. Then record 600 frames with the phone closed, in this build and the one before it. The medians differ by at most 0.1 ms.

## Out of scope

- The addresses, built-in pages, names, data charges and Remind me: `in-game-web`.
- Windows, sign-in, idle locks, files and printing: `laptop-desktop-shell`. The handset, its lock, its home and its other apps: `phone-shell`.
- Finding pages by words: `search-engine`. Designed business pages and pictures: `business-websites`.
- What each later site says and sells: the item of that site. This item gives it only the browser and `register`.
- Money, accounts, deliveries and bookings behind a form: the owner of the form.
- Email and links inside messages: `phone-email` and `messaging-backend`, which may call `openSite`.
- Tabs, downloads, private windows, saved passwords, sound and video controls, and synchronizing history between devices.
- Real websites. The browser never opens one.
- Shortening the carrier's list of charges: `phone-network-and-numbers`.
