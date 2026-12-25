# Credits and sources screen

## Summary

The game gains one page called Credits and sources. It names the people who made Waterloo Walk, every recording, every data provider, every photographer whose licence or name is known, every plan and page cited in `REFERENCES.md`, and the fonts and software shipped with the game. Each entry carries the title, author, source link, licence link and change note that its licence asks for. A build step makes the page from the records the game already keeps, and the build fails when a source has no credit or a credit has no source. The player opens it from the settings card on the map, and the title screen and pause menu can show the same page through one function. The map keeps its own visible OpenStreetMap link exactly as it is today.

## References

Web pages were read on 24 December 2026. Repository counts come from node scripts run on commit f70c840 the same day.

### Licence rules

- [OpenStreetMap Foundation attribution guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines), adopted 25 June 2021. A game may give the credit on a splash screen, in the game view, on a credits page or in a menu. The credit must name OpenStreetMap and make the Open Database License clear. Take the wording "© OpenStreetMap contributors" and the link to [the copyright page](https://www.openstreetmap.org/copyright).
- [Creative Commons Attribution 4.0 legal code](https://creativecommons.org/licenses/by/4.0/legalcode.en), sections 2(a)(6), 3(a) and 6. Keep the creator and other named parties, the copyright notice, the licence notice, the warranty notice, a link to the material and a statement of changes. Never suggest endorsement. Rights return if a breach is repaired within 30 days of its discovery.
- [Creative Commons recommended practices for attribution](https://wiki.creativecommons.org/wiki/Recommended_practices_for_attribution), last changed 4 December 2024. Take the order title, author, source, licence. Take also the rule that a reader must be able to tell which credit belongs to which work.
- [Freesound FAQ](https://freesound.org/help/faq/), undated. CC0 needs no credit and CC BY always does. It accepts a full list on a separate credits page.
- [Open Government Licence – Canada 2.0](https://open.canada.ca/en/open-government-licence-canada), undated. Take "Contains information licensed under the Open Government Licence – Canada."
- [Waterloo Open Data User Licence](https://data.waterloo.ca/pages/open-data-licence), item changed 10 May 2019. Credit is optional. The offered text is "Contains information provided by the City of Waterloo under licence". Use must not suggest official status or endorsement.
- [Kitchener Bike_Racks item](https://www.arcgis.com/home/item.html?id=2d11a531f19e421488bd8f952acdada7), undated. Credit is optional. The offered text is "Contains information licensed under the Open Government Licence - The Corporation of the City of Kitchener." The Building_Outlines item and the Heritage_District text saved in `tools/things/kitchener-heritage-districts/sources.json` carry the same licence.
- [Kitchener Garbage_Cans item](https://www.arcgis.com/home/item.html?id=f12956e15d604511a5e406a8514c3bf9), undated. Its licence field holds only a disclaimer and no open licence. The 330 records drawn from it claim the licence wording, so this page must not repeat that claim.
- [Open-Meteo licence](https://open-meteo.com/en/licence), undated. The weather data is CC BY 4.0 and needs a credit, a licence link and a note of changes.
- [Aviation Weather Center data API](https://aviationweather.gov/data/api/), undated. It states no licence or required credit, so its entry is a courtesy.

### Photographs

- [South Campus Hall panorama](https://commons.wikimedia.org/wiki/File:Panorama_UW_south_campus_hall.jpg), uploaded 12 September 2007 by Giligone as their own work, CC BY 3.0.
- The licence and author of the other six photographs under "Photographs" below come from the Wikimedia Commons file records and the [Flickr record for the ION photograph](https://www.flickr.com/photos/qp_rail/52233706267/), which is marked All Rights Reserved.

### Fonts and software

- [three.js 0.180.0 licence](https://unpkg.com/three@0.180.0/LICENSE), MIT, "Copyright © 2010-2025 three.js authors".
- [Inter licence](https://unpkg.com/@fontsource/inter/LICENSE), SIL Open Font License 1.1, "Copyright 2016 The Inter Project Authors".
- [Barlow Condensed licence](https://unpkg.com/@fontsource/barlow-condensed/LICENSE), SIL Open Font License 1.1, "Copyright 2017 The Barlow Project Authors".
- [Helvetiker licence](https://unpkg.com/three@0.180.0/examples/fonts/LICENSE), "Copyright @ 2004 by MAGENTA Ltd."

### This project

- `design/specs/ui-framework.md` for the map page, focus and style tokens.
- `design/specs/sound-asset-pipeline.md` for `credits(revision)` and the rules for sound credits.
- `design/specs/settings-menu.md` and `design/specs/pause-menu.md` for the pages that will hold this one.
- `src/things/audio-mix-and-priorities/menu.ts` and `style.css`, the existing settings section that this page looks and behaves like.

No motion or timing is taken from another game, because this page has no animation.

## Player experience

The player presses M. The map opens with the OpenStreetMap link in its usual corner. They press the CC button, and the settings card opens. Under the caption and audio rows is a new row, Credits and sources. They press it and the card widens into a page of plain text.

The first lines name the people who made the game. Below them come Map and city data, Weather, Sounds, Photographs, Places and plans, Products and signs, and Fonts and software. Everything reads as sentences. A recording says what it is called, who made it, where it came from, what its licence is and what was changed. Licence names and source names are links with a gold underline, and each opens in a new browser tab while the game stays paused.

Places and plans shows 29 closed rows, one for each place, such as Dana Porter Library and the Arts Quad. Opening a row shows the notes from `REFERENCES.md` for that place, with each link inside the sentence that explains it. Opening another row closes the first.

The arrow keys, Page Up, Page Down, Home, End, the wheel and a finger all scroll. Escape or Back returns to the settings card with the Credits row focused. A second Escape returns to the map, and a third returns to play. No press here moves the player, drops a pin or starts a trip.

A good version answers "who recorded the creek?" within one scroll and lets the player check the answer at its source. A bad version scrolls by itself, shows a wall of bare addresses, lists links called "first" and "second floor" with no context, hides a CC BY author below the voluntary credits, guesses a photographer's name, or quietly leaves out a source added last week.

## Behaviour and numbers

### Records and who owns them

| Record | Owner | What this item takes |
|---|---|---|
| `SoundAssets.credits()` | sound-asset-pipeline | Every sound row, read when the page opens |
| `REFERENCES.md` | Project | Every section except `## Audio` that has at least one `https` link |
| Top-level `sources` in JSON files under `public/assets/things/` | Each asset owner | Publisher, credit, address and licence |
| `src/things/credits-and-sources-screen/notices.json` | This item | One reviewed notice for each provider and each software package |
| `src/things/credits-and-sources-screen/people.json` | This item | Contributor names as they agreed to show them |
| `tools/things/credits-and-sources-screen/photos.json` | This item | Author, title and licence for photographs whose records are known |

The sound rows are never copied into this item's files. `## Audio` is skipped because the same recordings come from the sound records.

### Notices

Each notice is `{id, group, name, statement, url, licence, licenceUrl, changes, duty, evidence}`. `group` is `data`, `weather` or `software`. `duty` is `required`, `offered` or `courtesy`, and it is for the reviewer. The page does not print it. `statement` holds the provider's exact words with a language tag. `evidence` says what in the build proves the notice is still needed. The first set is:

| ID | Statement or credit line | Licence link | Changes line | Evidence |
|---|---|---|---|---|
| `osm` | © OpenStreetMap contributors | [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/), and the copyright page as source | Streets, buildings, paths and places were selected, corrected and rebuilt in three dimensions. The derived database is in the game's campus data. | Any record whose credit contains "OpenStreetMap contributors" |
| `kitchener` | Contains information licensed under the Open Government Licence - The Corporation of the City of Kitchener. | The Bike_Racks item page above | Records were selected and matched to the game's map. | Publisher "City of Kitchener" |
| `waterloo` | Contains information provided by the City of Waterloo under licence | The Waterloo licence page above | Records were selected and matched to the game's map. | Publisher "City of Waterloo" |
| `canada` | Contains information licensed under the Open Government Licence – Canada. | The federal licence page above | Heights were resampled for the game's ground. | `https://open.canada.ca/data/en/dataset/957782bf-847c-4644-a757-e383c0057995` in `REFERENCES.md` |
| `uwaterloo` | Parking, green space, map and bicycle rack records published by the University of Waterloo. No licence is stated. | None | Used as a reference for positions. | Publisher "University of Waterloo" |
| `open-meteo` | Weather data by Open-Meteo.com | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Readings are turned into the game's sky, cloud, rain, snow and temperature. | `https://open-meteo.com/` in `src/conditions.ts` |
| `cykf` | Airport reports for CYKF from the Aviation Weather Center | None | Used when the first weather source is not available. | `aviationweather.gov` in `src/conditions.ts` |
| `three` | three.js, © 2010-2025 three.js authors | `assets/three-license.txt` | None | That file in the build |
| `helvetiker` | Helvetiker, © 2004 MAGENTA Ltd. | `assets/helvetiker-license.txt` | None | That file in the build |
| `inter` | Inter, © 2016 The Inter Project Authors | `assets/inter-license.txt` | None | That file in the build |
| `barlow` | Barlow Condensed, © 2017 The Barlow Project Authors | `assets/barlow-condensed-license.txt` | None | That file in the build |

That is 5 data, 2 weather and 4 software notices, 11 in total. When `main.js.LEGAL.txt` exists in the build, the software group ends with a link to it called "Notices kept from bundled code".

One sentence follows the data group: "No city, university, company or person named here endorses this game."

Under each data notice a "Records used" line names the layers. A layer name comes from its address. Take the path part before `FeatureServer` or `MapServer`, replace underscores with spaces and join repeated spaces. `Dog__Units` becomes "Dog Units". For a service called `Public_Base` or `Public_Imagery_Archive`, add ", layer" and the number after `MapServer`. For any other address use its host and path. Remove the query and fragment, a trailing `/query` and the difference between `/ArcGIS/` and `/arcgis/` before comparing addresses. Print each layer name once under a notice. The five University of Waterloo addresses give four names, because two of them are attachments of the same `Bike_RackDatav2` layer: "Bike RackDatav2", "MasterParking LOTS gdb", "Water and Greenspace" and "uwaterloo.ca/map/".

A notice may list address prefixes under `unlicensed`. Matching layers appear on a second line, "Also used as a reference, with no open licence stated on its page:". The first entries are Garbage_Cans for Kitchener and every `gis.waterloo.ca` address for Waterloo. The licence of the four `services.arcgis.com/ZpeBVw5o1kjit7LT/` layers is the portal's, because their own licence fields are empty. If a licence is found later, delete the prefix.

### Matching rules

The generator handles each object in a top-level `sources` array or object as follows.

1. A credit that contains "OpenStreetMap contributors" counts for `osm`.
2. A publisher must equal the publisher of one notice, or "Waterloo Walk", "OpenStreetMap", "OpenStreetMap contributors" or "© OpenStreetMap contributors". Any other publisher stops the build with the file, the record key and the publisher.
3. A record with publisher "Waterloo Walk" is the project's own and adds no provider. Rule 1 still applies to it, because 84 such records also credit OpenStreetMap.
4. A record with an address and no publisher goes to Products and signs.
5. A string, an empty address or an address that is not `https` stops the build with the same details. No such record exists today.
6. A record whose own `credit` asks for words that are not in its matched notice stops the build, except when it is the plain publisher name, "City of Kitchener Building Outlines", or a known form of the OpenStreetMap credit. This catches a new wording without repeating 3,435 lines.

The generator stops if any notice has no evidence. That keeps an unused credit from staying after its data has gone.

### Sounds

Group rows by `sourceId`, in the order the service returns them. An entry is built in this order, and a part whose field is empty is left out:

1. The title in quotation marks, then "by" and the creator, then "with" and the `parties` joined by commas.
2. The copyright notice.
3. "Source:" and a link labelled with the host.
4. "Licence:" and a link that shows `licence` and opens `uri`. `url` is the source address in part 3.
5. "Earlier changes:" and `previous`.
6. "Changes for this game:" and `changes`. When rows in a group differ, print each different text once, with its file names.
7. `notice`, `warranty`, `request` and `adapter`, each as its own paragraph, exactly as supplied. `adapter` is the record's field for the person who adapted the work, and it is empty in all six rows today.
8. "Used in:" and the file names, which are the last part of each `path`.

Every entry has the same text size, weight and colour. CC BY entries come first, then other licences that need credit, then CC0. Within each set keep the service order. With today's six rows the order is `fs-10338`, `fs-325182`, `fs-474290`, `fs-715692`, `fs-717748` and `oga-fantozzi-footsteps`, all CC0. No CC BY recording exists yet, so the CC BY layout is proved with a fixture.

### Photographs

Seven cited photographs have a readable record. `photos.json` holds one entry for each:

| Photograph | Author | Licence |
|---|---|---|
| Panorama UW south campus hall | Giligone | CC BY 3.0 |
| University of Waterloo (Waterloo Campus) - Waterloo, Ontario | JFVoll | CC BY-SA 4.0 |
| Davis Centre, second floor, at University of Waterloo | Saforrest | CC BY-SA 3.0 |
| WaterlooMathBuilding | CryptoDerk | CC BY-SA 3.0 |
| Laurier–Waterloo Park Station Oct 2017 | Radagast | CC0 1.0 |
| King St and Cedar St (16903840194) | davecesarini | Public domain |
| Grand River Transit ION LRT 509 | QP_Rail | All rights reserved |

Use the cited address from the record as the source link. The group begins "These photographs were used to check shapes, colours and positions. They are not included in the game." Every address on `commons.wikimedia.org`, `upload.wikimedia.org`, `flickr.com` or `live.staticflickr.com` in the references or asset records must have a `photos.json` entry, or the build stops. If a cited photograph is ever shipped as an image, that is a change of use. Its asset owner must then supply a publisher, credit and licence in the asset record.

Other photographs, tours, videos and plans keep the credit written in `REFERENCES.md`, such as "Jeff McNeill's photograph for Seferian Design Group". When no author is recorded, the page does not invent one. The sentence at the top of Places and plans reads: "These pages, plans, photographs and videos were used for measurements and appearance. They belong to their owners. Where no author is named, our records do not have one."

### Places and plans

Read `REFERENCES.md` directly, not `assets/sources.txt`, because the sound pack has already changed that copy. The generator accepts only what the file uses now: one `#` title on line 1, which the page leaves out, `##` headings, paragraphs, `- ` items, inline code and links. Any other Markdown mark at the start of a line, an image or an unclosed link stops the build with its line number.

Link addresses can contain brackets. The address on line 18 is `University_of_Waterloo_(Waterloo_Campus)_-_Waterloo,_Ontario.jpg`. Count opening and closing brackets and end the link at the balancing one. A simple pattern cuts this address short.

The opening paragraph of the file is shown above the rows. A section becomes a row when it is not `Audio` and has at least one link. `Outdoor geometry checks` has none and is left out. The rows keep the file's order. Each open row ends with "From:" and the different hosts in that section, in order of first use, without `www.`. Titles, prose and link labels are not rewritten.

### Products and signs

This group is one closed row. It holds the addresses from asset records that have no publisher, sorted by asset family and then address. An entry is a link labelled with the host and the last part of the path, followed by the family name with hyphens replaced by spaces. Fragments are removed, so two pages of one PDF are one source. Queries are kept, because three Ministry of Transportation library records differ only in their query. When two labels would be the same, add "record" and the first eight characters of the last query value, such as "record 01770351". Leave out an address that Places and plans already shows. Today that is only the Landscape Forms product data PDF.

### People

A `people.json` entry is `{id, display, work, match, link}`. `display` is the exact public name or handle the person agreed to, or null when they have not answered. `work` is a list from `code`, `models`, `sound`, `research`, `writing`, `testing` and `music`. `match` is a list of the first 16 hexadecimal digits of the SHA-256 of each lower-case commit address. `link` is optional and must be `https`. The file never holds an email address. An entry can have `bot:true`, which keeps an automated author off the page.

Sort people by `display` with `Intl.Collator('en')`, so nobody is ranked. People with a null name are counted in one line: "and 2 contributors who have not chosen a public name", with a singular form for one. The line is absent at zero.

`node tools/things/credits-and-sources-screen/people.mjs` lists every author and `Co-Authored-By` address in the Git history that matches no entry. It prints the name and hash, and exits with 1 when the list is not empty. It runs in this item's check script, not in the build, because release copies may have no Git history. This copy has one commit, by Jeffrey Zang. Until he confirms the wording, the first entry uses that commit name, since it is already public in the project history. A contributor may change or remove their name by changing one entry.

Performers, composers and voice actors who appear in a sound record are credited there. They are not repeated here unless they also have an entry.

### Generated file

`pack.mjs` writes `assets/things/credits-and-sources-screen/credits.json` into the build output only. It is not committed. The performance check in `tools/things/performance-budget/certify.mjs` treats every folder under `assets/things/` as an owner, so it will list this item as unregistered. That list is a report and does not stop the build. The file's shape is `{version:1, digest, layers, photos, references, products}`. `layers` maps a notice ID to its two lists of layer names. A reference paragraph is a list of runs, each `{text}`, `{code}` or `{text,url}`. `digest` is the SHA-256 of the file's other content. Object keys, families and addresses use ascending ASCII order, so two builds of the same tree give identical bytes. The file has no build time.

A prototype holding the same prose, layers and addresses was 67,157 characters, or 22,540 bytes with the build's Brotli setting. The limits are 200,000 bytes uncompressed and 60,000 bytes Brotli, chosen to allow the references to double. The build stops above either limit.

`notices.json` and `people.json` are bundled into `main.js`. Their combined size must be at most 20,000 bytes, chosen as about four times the first set. The required data, weather, sound and software credits therefore need no request.

### Layout

The page uses the framework's tokens. Values without another source are chosen to match `#mix-page` and the caption card.

| Part | Value |
|---|---|
| Card width | `min(720px, 100%)` while this page is open. Chosen to give about 80 characters in a line |
| Card height | Existing `calc(100dvh - 24px)` maximum |
| Text | Inter 600, 16 px on 22 px, multiplied by `--ui-text` |
| Group heading | Inter 700, 20 px on 25 px, `#ffcf36`, 24 px above and 8 px below |
| Entry | 12 px above and below, 1 px rule `#ffffff30` between entries |
| Body colour | `#ffffff` on `#172222` |
| Link | `#ffcf36` with a 1 px underline, 2 px below the text. Hover makes the underline 2 px |
| Row button | Full width, at least 44 px high, 8 px by 12 px padding, title left and a chevron right |
| Focus | Existing 3 px gold outline |
| Long words and addresses | `overflow-wrap: anywhere`. No sideways scroll |

Links inside a sentence are exempt from the 44 px target, because a larger area would cover nearby words. Source and licence links in entries each sit on their own line and are at least 44 px high.

### Input

| Input | Result |
|---|---|
| Press on the Credits row | Opens on click, which is release over the same button. The scroll area takes focus |
| Up or Down | Scrolls 48 px. Repeats while held |
| Page Up or Page Down | Scrolls 90% of the visible height |
| Space on the scroll area | Same as Page Down. With Shift, Page Up. On a button or link the browser's own action stays |
| Home or End | Goes to the start or end |
| Tab and Shift+Tab | Moves through Back, the scroll area, links and row buttons, using the framework's list |
| Enter or Space on a row | Opens or closes it on the first press only. Repeats do nothing |
| Enter or click on a link | Opens one new tab |
| Escape or M | Returns to the settings card |
| Commands `up` and `down`, phase `down` | Scroll 48 px |
| Command `accept`, phase `down` | Clicks the focused button or link |

The framework passes commands to `settingsCommand`, which calls the open section's `command`. No input device sends these three commands today, so only a test can send them until a gamepad item exists.

Scrolling is immediate, with no smooth movement, so it needs no reduced-motion variant. After a row opens, set the scroll position so the pressed button stays at the same height on the screen, even when a longer row above it closes. If that position is beyond the end, use the end.

## States and edge cases

| State | Behaviour |
|---|---|
| Closed | No page nodes other than the row button and an empty container |
| Open, list loading | People, data, weather, sounds and software show at once. "Loading sources…" stands where the other groups go |
| Open, list ready | All groups show. The list is kept in memory until the feature stops |
| List failed | "The full source list could not be loaded." with Retry and a link to `assets/sources.txt`. The bundled groups stay |
| Row open | At most one of the 30 closed rows is open |

- **Request.** Fetch the list on the first opening, with an 8 second limit, chosen as long enough for a slow phone link. Make the limit with `setTimeout` and an `AbortController`, as `src/weather.ts` does, so the capture harness can hold it still. Check `version`, the array types and that each address is `https`. A bad list counts as a failure. One request exists at a time.
- **Leaving during a load.** The request continues and fills the memory copy. It draws only if the page is still open. Each opening and each Retry has a number, and a result with an older number never draws.
- **Stopping during a load.** The feature's signal cancels the request, removes the page and its listeners, and releases the row. A restart begins with no list.
- **Setup failure.** The feature host has no partial start. In `src/things/feature-modules/index.ts` an error thrown by any `setup` stops every feature, and at load `src/main.ts` then rolls back and shows the load failure. `setup` must therefore put everything that builds the row and the page inside one `try`. On an error it removes what it added, reports the error once with `console.error`, and returns a service whose `mount` throws "Credits are not available". The captions, audio settings and map then work as before, without a Credits row. A restart tries again. A failure outside that `try`, such as a missing dependency, still stops the whole game, as it does for every feature. The static OpenStreetMap link in `index.html` does not depend on this item.
- **Sound service.** `credits()` returns an empty list once its owner has stopped. Show "Sound credits are not available. See the full source file." with the link. An empty sound group must never look complete.
- **Speaker off.** Sound credits show as normal, because the service reads bundled rows. The present `pending` release state also does not hide them.
- **Withdrawn sound.** The rows stay until a new build removes them, because the bytes are still shipped. The sound owner decides what is shipped, and this page shows exactly that.
- **Blocked tab.** If the browser refuses a new tab, nothing changes in the game and the address remains visible to copy from the link.
- **Focus lost.** Opening a link moves the browser to another tab. On return the page is open at the same place, focus is on the link and the game is still paused.
- **Closed map.** If the map closes for any reason, the page closes without taking focus. The next opening starts at the top with every row closed. Nothing is saved across a reload.
- **Language.** Page headings, sentences this item wrote and the parts of an entry change with the language. Provider statements, titles, names, notices and `REFERENCES.md` stay in their own language and carry a `lang` attribute. In French, one line above Places and plans says "Ces notes sont en anglais." The Canada notice uses the government's French wording: "Contient des informations visées par la Licence du gouvernement ouvert – Canada."
- **Language or text size change while open.** Redraw and keep the open row and the nearest entry at the top.
- **Time, weather and season.** They never change the page. Both weather providers are listed whichever one supplied the current conditions.
- **No JavaScript error from data.** Every value is set as text. An address is used only when `new URL` accepts it, its scheme is `https` and it has no user name or password. Otherwise the generator stops the build.

## Interfaces

Runtime code goes in `src/things/credits-and-sources-screen/`: `thing.ts`, `index.ts`, `page.ts`, `style.css`, `notices.json` and `people.json`. The generator `pack.mjs`, `people.mjs`, `photos.json`, `qa.ts`, `bare.ts`, the fixture and `check.mjs` go in `tools/things/credits-and-sources-screen/`, and tests in `tests/credits-and-sources-screen.test.mjs`. The feature has ID `credits-and-sources-screen`, requires `ui-framework`, `localized-text-system` and `sound-asset-pipeline`, and saves nothing.

### Provided

```ts
type CreditsView={
  focus():void
  back():boolean                    // true when it closed an open row
  keys(e:KeyboardEvent):boolean     // true when used
  command(command:string,phase:string):boolean
  remove():void
}
// Exported from index.ts. Needs no feature host, map or running game.
export function mount(container:HTMLElement,back?:()=>void,signal?:AbortSignal):CreditsView
type CreditsService={
  mount:typeof mount                // the same function and the same single mount
  read():{open:boolean,list:'idle'|'loading'|'ready'|'failed',row?:string,entries:Readonly<Record<string,number>>}
  subscribe(fn:(state:{open:boolean})=>void):()=>void
}
```

`mount` fills an empty container and works before play and outside the map. It must be a plain export because a service from `ctx.get` does not exist while the city loads or after a load failure, and the title screen opens credits in both cases. It takes sound rows from the running `SoundAssets` when the feature has started. Otherwise it imports `public/assets/things/sound-asset-pipeline/credits.json`, the same bundled file that `SoundAssets` reads, so there is still one copy. It takes its words from `copy` and `phrase` in `src/things/localized-text-system/screen.ts`, which work before the text service starts.

One mount exists at a time, across the export and the service. A second call throws and leaves the first unchanged. The host supplies the heading, Back button, background and focus boundary. When `back` is given, `keys` calls it once for Escape. The map host leaves it out, because the framework handles Escape there. `remove` is safe to call twice, and an aborted signal calls it. A subscriber that throws is removed and reported once.

On the settings card Escape always leaves the page in one press, so that host does not call `back()`. A host that wants a press to close a row first may call it.

### Used from other items

| Item | Use |
|---|---|
| ui-framework | `mapSubview`, which the caption card already holds, the Tab rule and tokens. No `subscribe` is needed for map closing: the caption card's `dismiss()` calls `back(false)`, which calls this section's `cancel` |
| localized-text-system | All page text, through new keys under `credits-and-sources-screen.*` with English and French |
| sound-asset-pipeline | `credits()` from the current revision, and the `Credit` type |
| `src/map-settings.ts` | A place on the settings card, with the addition below |

### Changes to shared code

| File | Change |
|---|---|
| `src/map-settings.ts` | Add `extra(section)`, which takes a `Section` and returns a remover. Extras use the same `open`, `cancel`, `active` and Back path. Add an optional `keys(e):boolean` to `Section`. The rules for order and leases are below this table |
| `src/things/ui-framework/map.ts`, `index.ts`, `thing.ts` | `mapSubview(back, keys?)`, the same signature `settings-menu` asks for. Call `keys` where that spec puts it: after the pending, Tab, Escape and M rules and after the line that leaves input elements alone, and before the Enter and Space rule. When it returns true, prevent the browser action and stop. If settings-menu has already added it, change nothing |
| `src/things/subtitles-and-captions/menu.ts` | Pass a `keys` function that asks the active section. Nothing else changes |
| `src/main.css` | Import the new style file beside the audio one |
| `src/main.ts` | Add the `walk.creditsQA` getter beside `walk.mixQA`, reading a WeakMap keyed by `sound` that `tools/things/credits-and-sources-screen/qa.ts` exports, as `mixQA` does |
| `tools/build.mjs` | Call this item's `pack(out)` after the sound pack and before `compress`, only when the pack file exists, as navigation does |
| `src/things/localized-text-system/messages.ts` and `tools/things/localized-text-system/writers.json` | New messages in English and French, and one row for each place that writes a title or name as data, with its exact number of occurrences |

`tools/things/localized-text-system/fr-CA-pending.json` lists the messages that have no French text, and the inventory fails when the list and the messages differ. Every message here has French text, so that file does not change.

Today `attach()` in `src/map-settings.ts` appends the audio entry and page, so an audio section bound after an extra would land below it. When extras exist, insert the audio entry and page before the first extra. When none exist, append as now. `takeSection()` removes only the audio section, and extras stay. Unbinding the host removes the extras too, and binding a host attaches them again in the order they were added. `detach()` calls `back(false)` whichever section is open. Change it to do so only when the section being removed is the active one, or when the host is unbound, so that audio leaving does not close an open credits page.

The `keys` addition is necessary. Today the map's `keyboard()` calls `preventDefault` on arrows, Page Up, Page Down, Home and End, then returns because a child page is open. A long page therefore cannot be scrolled from the keyboard.

`REFERENCES.md`, `assets/sources.txt`, `#credit`, `#source` and their tests are not changed. `pack.mjs` in the sound folder still needs exactly one `## Audio` heading, and this generator also fails if it finds a different number. `tests/world-view-build.test.mjs` uses a small project with no feature folders, so the file test in the build step leaves it alone. The localized-text inventory runs in every build and fails on interface text written directly in code.

`tests/audio-mix-and-priorities.test.mjs` drives `mapSettings` with a fake host. It must pass unchanged, which proves that `extra` did not alter the audio section.

### Which rule decides

- The sound service decides which recordings are credited and their wording. This item decides order and layout.
- An asset record decides that a source was used. A notice decides the public wording and licence. If they disagree, the notice is shown and matching rule 6 stops the build until someone reviews it.
- The map credit and this page both credit OpenStreetMap. Neither replaces the other.
- The framework decides Escape, M and Tab. This page's `keys` decides only the scrolling keys.

### Hooks for other items

| Item | Hook |
|---|---|
| `title-screen` | The exported `mount(container, back)`, the form its spec names, during loading, before play and after a load failure. The title has its own key listener and passes keys it does not use to `view.keys` |
| `settings-menu` | Register `{id:'credits-and-sources-screen.open', section:'accessibility', order:1000, type:'page', page}` where `page` calls `mount` and returns its `remove` with `keys` and `command` attached as properties. That still fits the `()=>void` type in its spec. Its own `keys` and command handler must ask those properties first while the page is open, because its spec has no other way to pass scrolling keys to a page. Whichever of the two items is built second adds that call |
| `pause-menu` | Gets the page through its Settings tab. It needs no tab of its own |
| `menu-and-title-music` | `subscribe` reports when credits open and close |
| `interface-sound-set` | Row and Back buttons are ordinary `button` elements, and links are ordinary `a` elements |
| `screen-reader-menus` | Real headings at levels 2 and 3, lists, buttons with `aria-expanded`, and link text that contains the source or licence name |
| `voice-pipeline`, `original-music-pipeline` | Put rows in the sound pipeline's records. They appear here with no change |
| Asset owners | Add `publisher`, `credit`, `url` and `licence` to a `sources` record. A new publisher also needs a notice |

If settings-menu is built before this item, register the option and do not use `extra`. If it arrives later, `extra` follows whichever host is bound, so the row stays reachable until the option replaces it. The test file fails when `src/things/settings-menu/thing.ts` exists and that option is not registered, or when both routes exist.

The 330 Garbage_Cans records claim an open licence that their page does not state. Correcting them belongs to `street-furniture-survey`. This item prints the page's actual state through `unlicensed` in the meantime.

## Coverage

The page is available wherever the map can open, in both cities, indoors and outdoors. There is one page and nothing is placed in the world.

| Group | Entries now | Source of the count |
|---|---|---|
| People | 1 named | One commit author in this copy. The full repository may have more |
| Map and city data | 5 notices | Table above |
| Weather | 2 | Table above |
| Sounds | 6 | `credits.json` has 6 rows with 6 source IDs |
| Photographs | 7 | 6 in `REFERENCES.md` and 1 in an asset record |
| Places and plans | 29 rows, 346 links, 332 different addresses, 125 hosts | 31 sections − Audio − Outdoor geometry checks = 29, and 351 links − 5 audio links = 346 |
| Products and signs | 24 links | 25 addresses without a publisher − 1 that Places and plans shows |
| Fonts and software | 4 | Table above |

The asset scan read the JSON files under `public/assets/things/`. It found 3,326 files with a top-level `sources` value and 3,554 records in 10 asset families. Of these, 3,435 name a publisher and 119 do not. The script reported 11 Kitchener layers, 6 City of Waterloo layers and 5 University of Waterloo addresses with 4 different layer names. Kitchener therefore shows 10 licensed layers and 1 reference layer. Waterloo shows 4 and 2, because two addresses are on `gis.waterloo.ca`.

King St and Cedar St appears in both Photographs and Products and signs, because the second list is complete by rule. No photograph is counted as an author twice.

Every clause of the request is covered as follows. Contributors are in People. OpenStreetMap and city data are notices. Photos and plans are in Photographs and Places and plans. CC BY recordings are in Sounds. Generation from the pipeline's records is milestone 1 for sounds and milestone 2 for everything else.

These counts will change as other items add sources. Tests compute the expected number from the records with a separate small reader. They do not store the numbers above.

## Art direction

The approved reference asset is the existing Audio section in the settings card, `#mix-page`. The new page must look like the next page of that card: the same dark green ground, corner radius, Inter face, gold headings, gold focus outline and Back button.

- Use words and thin rules only. Do not show provider logos, city crests, university marks, licence badges or avatars. The Kitchener and Waterloo licences do not cover logos or crests, and a badge would add an image to credit.
- The only icon is a chevron on closed rows, drawn with CSS borders as `#mix-open` draws it. It points right when closed and down when open.
- Use no background picture, scrolling film credits, music trigger or fade.
- White on `#172222` and gold on `#172222` must each have a contrast ratio of at least 4.5 to 1.
- There is no distance detail, because nothing is drawn in the world.

| Budget | Limit | Working |
|---|---|---|
| Triangles, draw calls | 0 added | HTML only, and one page at a time |
| Texture memory | 0 MB, no compressed format needed | No image or canvas |
| Page elements with rows closed | 600 | People 1, data 5, weather 2, sounds 6, photographs 7 and software 4 make 25 entries. 25 × 10 elements, 30 rows × 2 and about 10 headings and lines give about 320. The limit is chosen above that. A closed row has no content nodes: they are made when it opens and removed when it closes |
| Extra elements for one open row | 300 | The largest section has 43 links. Each paragraph and link is one element, with room for growth |
| Memory for the list | 1 MB | At most 200,000 characters × 2 bytes = 0.4 MB, plus object cost. Chosen |
| Build step | 15 seconds on Ralph | Chosen. It reads the JSON once. A cold prototype on the drafting computer took 29 seconds, mostly waiting for the disk |

## Milestones

```json
[
  {
    "title": "Required credits on the settings card",
    "goal": "Open a Credits and sources page from the map that shows people, data, weather, sound, font and software credits from the shipped records, scrolls with every input and returns cleanly, with a build that stops when a provider has no notice."
  },
  {
    "title": "Every photograph, plan and record",
    "goal": "Generate the full source list from REFERENCES.md and the asset records, show it in place rows with links in context, name the known photographers and survive a slow, broken or missing list."
  },
  {
    "title": "Every host, language and size",
    "goal": "Show the same page before play and in later menus through one mount, in English and French, at every supported window and text size, and prove completeness and cost for the records of both cities."
  }
]
```

## Acceptance checks

No check below has been run, because nothing in this item is built and this spec was written on a computer that cannot run the game. The poses come from the ui-framework spec, where they were recorded in the game. Counts were computed from the files.

Milestone 1 supplies `node tools/things/credits-and-sources-screen/check.mjs N OUT`, which runs all checks through milestone N in the real game through the isolated view build.

**Common start S.** Use a fresh Chrome context with Metal, `?qa`, 960 × 540, device ratio 1 and empty storage. Take `prime` and `settle` from `src/things/capture-harness/browser.mjs`, as `tools/things/game-clock/check.mjs` does, with the case `{when:'2026-12-19T12:00:00-05:00', sky:'Clear', seed:12345, pose:[57.8,58.1,1.438,0.084], cameras:[], wait:[], fixtures:{}}`. Call `page.addInitScript(prime, case)` before the page loads, and answer `**/conditions` with the clock `Date.parse(case.when)` and a null report. Wait for `body.ready` and `walk.things.ready`, then run `page.evaluate(settle, case)`, which freezes the game, sets noon and Clear, goes to the pose and fails if any of them is wrong. This is the Arts Quad with its floor at 5.207 m. Call `walk.render()`. Replacing `Date.now` alone is not enough, because the harness replaces the whole `Date` class.

In S the page's `setTimeout`, `performance.now` and event times stand still unless the check advances them, and no frame is drawn unless the check calls `walk.render()`. Clicks, keys, scrolling and requests still work. The 8 second request limit cannot expire in S.

**Real-time start R.** This is for checks that measure time. Use the same context, `/conditions` answer and pose without `prime`. Before the page loads, seed `Math.random` with 12345, make `Date.now` return the clock value and store `{"sky":"Clear","minute":720}` under `waterloo.atmosphere.v1`, as `tools/things/audio-mix-and-priorities/check.mjs` does. Wait as in S, call `walk.freeze()`, await `walk.go(57.8, 58.1, 1.438, 0.084)`, then call `walk.update(0,true)` and `walk.render()`. The date in R does not matter to this page.

**Common start L.** From S follow the ui-framework setup to Dana Porter Library level 2 at (−25.07038, 6.788, 34.02171).

**Open O.** Press M at 0 ms and release at 40. After the map's open event click `#cc-open`. After the card shows, click `#credits-open`. Wait for `walk.creditsQA.read().open`.

**Cameras.** The normal view is the browser page seen by the player. The wide view W is a separate recording camera. It moves the eye 20% from the follow camera toward a point 1.4 m above the player's feet, raises it 0.35 m, looks 1.2 m above the feet and uses a 76 degree vertical field. At S its eye is (61.632, 7.267, 58.612). It never changes the player's aim.

**Test control.** `walk.creditsQA` exists only on loopback with `?qa`. Milestone 1 gives `read()`, `text()` for the visible page text, `sound(rows)` to replace the sound rows until reset, `reset()` and `fault('setup')`. Milestone 2 adds `list('hold'|'release'|'fail'|'bad')` for the next request. The fixture rows live in the tools folder, and no build may contain them. `fault('setup')` makes the next `setup` throw once, inside the guarded part described under Setup failure. The fault and the held request live in the `qa.ts` module, not in the feature, so they survive a stop and restart. A reload clears them. An unknown argument throws. `walk` does not exist before `body.ready`, so no control here can test the page during loading.

**Bare page B.** Milestone 3 adds `tools/things/credits-and-sources-screen/bare.ts`. The check script bundles it with esbuild into memory and serves it and a small HTML page at `/credits-bare.html` on the view server's address with `page.route`. It holds one empty container 720 px wide, imports `mount` and the style files, and exposes `bare.mount()` and `bare.remove()`. It never imports `src/main.ts`, so no feature host, map or city exists. It is not part of any build.

1. Milestone 1, normal view. At S do O and capture the page. Expect one dialog headed Credits and sources, a card 720 px wide, focus on the scroll area, and the groups People, Map and city data, Weather, Sounds, and Fonts and software in that order. Expect 5, 2, 6 and 4 entries in the last four. The page text must contain each of the 11 statements in the notice table character for character. `#credit` must still exist with its address `https://www.openstreetmap.org/copyright`.
2. Milestone 1, sounds. At S, with the speaker never enabled, do O. For each of the six rows returned by `credits.json`, expect its title, creator, source address, licence address and changes text on the page. Expect Fantozzi as creator in two entries, `fs-10338` and `oga-fantozzi-footsteps`. Expect qubodup only in the second, once as a party and once in its "Earlier changes" text, which begins "qubodup supplied". Wrap `window.AudioContext` with a counter before the page loads and expect it to stay 0. Expect exactly zero network requests between the click and the page being open, other than the list request that milestone 2 adds.
3. Milestone 1, CC BY fixture. At S call `walk.creditsQA.sound` with the six rows plus one row dated revision 1: title `Test <b>bell</b>`, creator "A. Example", party "B. Example", licence CC BY 4.0, a copyright line, a warranty line, previous changes and changes. Do O. Expect 7 entries with the fixture first, all its fields present, the characters `<b>` visible as text, and the same computed font size, weight and colour as a CC0 entry. Reset and expect 6. Search the build output for "A. Example" and expect no match.
4. Milestone 1, wide view and return. At S capture W and the normal game view. Do O, press End at 100 ms, Escape at 200, Escape at 300 and Escape at 400, holding each for 40 ms. After the first Escape expect the settings card with `#credits-open` focused, after the second the map with `#cc-open` focused and after the third play. Call `walk.render()` and capture both views again, without a `walk.update` between the pairs. Each pair must differ by 0 in every pixel channel. Position, yaw and pitch must be identical, with no pin and no trip.
5. Milestone 1, keys. At S do O in a 480 × 320 window. Press Down once and expect a scroll position of 48 px. Press Page Down and expect an increase of 90% of `clientHeight`, within 1 px. Press End, then Home, and expect the end and then 0. Hold Down for ten key events and expect 480 px, or the end if that is nearer. Press digit 2, W, P and Space on the Back button in separate runs. Digits, W and P do nothing. Space returns to the card.
6. Milestone 1, edge case at L. Do O at L with touch at 320 × 480. Drag up 200 px on the page and expect it to scroll with no pin, movement or elevator picker. Expect no sideways scroll, so `scrollWidth` equals `clientWidth`. Tap Back and expect the card. Close the map. Call `walk.creditsQA.fault('setup')`, then `walk.things.stop()` and await `walk.things.restart()`. Expect the restart to succeed with `walk.things.ready` true, one reported error, working caption and audio rows, no `#credits-open` and the map's OpenStreetMap link. Stop and restart again and expect exactly one `#credits-open`, below `#mix-open`.
7. Milestone 1, build failures. In a temporary copy, make each change alone and run the generator: publisher "Example Town" on one record, a notice with no matching evidence, a second `## Audio` heading, an `http:` address in a source, and a record credit "Please credit Example". Each run must exit with an error naming the file and value, and leave no output file. `people.mjs` must exit with 1 for a history containing an unknown author and with 0 after an entry is added. Neither output nor `people.json` may contain an `@` character inside an address.
8. Milestone 2, normal view. At S do O and wait for list state `ready`. Expect 7 photographs with the authors in the table, 29 place rows and one Products and signs row. Open Dana Porter Library and the Arts Quad and capture. Expect 23 links, `aria-expanded` true and the button's top unchanged within 1 px. Open Engineering and expect 28 links and Dana Porter closed. Its button's top must also stay within 1 px, or the page must be at its end.
9. Milestone 2, wide view of the whole list. At S with a 1,920 × 1,080 page, do O and capture the full scroll height in overlapping pages with every row opened in turn. A separate reader counts `](https:` in `REFERENCES.md` outside `## Audio` and compares it with the anchors in the 29 rows. Today both must be 346. The page must contain the full Commons address ending `(Waterloo_Campus)_-_Waterloo,_Ontario.jpg`.
10. Milestone 2, layers. In the same view expect 10 licensed Kitchener layers and Garbage Cans on the reference line, 4 licensed Waterloo layers and 2 on the reference line, and 4 University of Waterloo names from 5 addresses. Products and signs must hold 25 − 1 = 24 links. If the records have changed, the separate reader's counts replace these numbers and must match exactly.
11. Milestone 2, slow and failed list. At S call `list('hold')`, then do O. Expect every milestone 1 group and "Loading sources…". Press Escape, open Credits again and call `list('release')`. Expect one list, one request in total and no duplicate rows. In a fresh run use `list('fail')` and expect the failure line, Retry and the source file link, with all required credits still present. Press Retry and expect `ready`. Repeat with `list('bad')`, whose data has an unknown version, and expect the failure line. In another run call `walk.things.stop()` during `hold`, release, and expect no page and no error. Then from R call `list('hold')`, do O and never release. Expect the failure line between 8.0 and 8.5 seconds after the request starts.
12. Milestone 2, links. At S do O with the browser's new-tab event recorded and outside requests blocked. Click the licence link of the first sound. Expect one new tab with the exact CC0 address, no opener, and the game still paused on the same page with the same scroll position. Every anchor on the page must have an `https` address or a same-site `assets/` address, `target="_blank"` and `rel="noopener noreferrer"`. Request the five local text files, which are four licences and `sources.txt`, and expect status 200 and `text/plain`.
13. Milestone 2, repeatable build. Run the generator twice, the second time with the directory order reversed by the fixture. Expect identical bytes. Expect at most 200,000 bytes uncompressed and 60,000 bytes Brotli. On Ralph the median of five runs must be at most 15 seconds. Change one word in a Dana Porter paragraph in a temporary copy and expect only that text and `digest` to change.
14. Milestone 3, normal view and mount before play. Open B at 960 × 540, call `bare.mount()` and wait for the list. Capture it and expect the same page text as the map page at S, all rows working, and `window.walk` undefined. Call `bare.mount()` again and expect an error with the first view still working. Call `bare.remove()` twice and expect an empty container and no error. In a separate run at S do O and expect one page. This proves that the page needs no running game. The title screen does not exist today, and its own spec tests its Credits row. If settings-menu is built, expect one Credits row there and no `extra` row.
15. Milestone 3, language and size matrix. Do O at S in English and French, at 960 × 540, 320 × 480, 480 × 320 and 390 × 844, at 100% and 200% text. That is 2 × 4 × 2 = 16 captures, each with the Engineering row open. Expect no cut word, no sideways scroll, a reachable Back button and every row button at least 44 px high. In French expect French headings and the French Canada statement, and the English reference notes with `lang="en"`. Changing the language while a row is open must keep it open.
16. Milestone 3, wide view and edge case across the map. Repeat check 4 at L, and again at the University Shops Plaza after `walk.go(268.4, −239.2, 0.534, 0.069)`, the second entry of `places` in `src/hud.ts`. Do not use the map's travel button, because its flight needs running time. The page text must be identical at S, L and the plaza. Repeat at S after `walk.waterloo.set({sky:'Rain', minute:1140})`. Repeat from R with `/conditions` returning the report `{source:'CYKF', time:clock − 600000, celsius:-2, code:3, wind:10, direction:270, cloud:100, rate:0}` and `stale:false`, then call `walk.waterloo.set({})` and expect `walk.waterloo.report.source` to be `CYKF`. The page text must again be identical, with both weather providers present.
17. Milestone 3, cost. On Ralph use R, because time stands still in S. Call `walk.render()` until two successive renders give equal `walk.info().calls` and `triangles`. Open the page, call `walk.render()` and read both again. Expect a difference of 0. Measure from the click to the next painted frame for 30 openings after the list is ready. The median must be at most 50 ms and the 95th percentile at most 100 ms, chosen so opening feels immediate. Neither has been measured. First record the same measurement for the existing Audio page and report it beside these. Count nodes and listeners with `Nodes` and `JSEventListeners` from the browser's `Performance.getMetrics`, after forcing garbage collection. Expect at most 600 page elements with rows closed and at most 300 more with any one row open. After 50 openings expect the same number of page nodes and listeners as after the first.
18. Milestone 3, readers and existing behaviour. In the accessibility tree at S expect headings at levels 2 and 3 in order, one name for each control and no link whose name is only an address. Require a contrast ratio of at least 4.5 to 1 for body and link colours. Run `node --test tests/credits-and-sources-screen.test.mjs tests/audio-mix-and-priorities.test.mjs tests/subtitles-and-captions.test.mjs tests/sound-asset-pipeline.test.mjs tests/ui-framework.test.mjs` and the type check. Every test must pass, with no change to the last four files except a new case for `keys`.

## Out of scope

- `sound-asset-pipeline` owns sound records, licence review, removal requests and the text in `assets/sources.txt`.
- `title-screen`, `pause-menu` and `settings-menu` own their own layout and the buttons that lead here.
- `full-map-screen` and `ui-framework` own the visible OpenStreetMap link on the map. `weather-system` owns the weather link.
- `menu-and-title-music` owns any music played while credits are open.
- `street-furniture-survey` and other asset owners correct their own source records.
- This item gives no legal advice, does not collect consent through the game and does not add a contributor sign-up form.
- It does not translate source notes, archive third-party pages or check outside links while the game runs.
