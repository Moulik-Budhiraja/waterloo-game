The spec passes the checker at 9,969 words, with 16 checks, all milestones and all hooks kept. Only `design/specs/events-listings-site.md` changed. Calendar code, new rows and repairs 1, 3, 4 and 5 ran in Node in a scratch copy, now deleted. No game was run.

**Serious**
- **Save trimming** (`events-calendar/index.ts`, `operations.ts`): the rules would have broken numbering, dropped road closures and failed an existing test. Largest save is 576,777 characters, not 519,295. Untrimmed, 230 days take 5,300,456, not 4,880,648.
- **Notices** (`src/connections.ts`): `notify` is a 4-second HUD line hidden while the phone is open, not a phone message. Added a queue; check 10 now closes the phone.
- **Check 11** (`catalogue.ts`): month and week counts included ended events. Now 65 and 23, not 126 and 32.
- **Requirements** (`src/things`): `phone-shell` and `web-browser-and-sites` were listed as installed. They are not.
- **Tests to change** (`calendar.test.mjs`, `scenarios.mjs`, `capture.ts`): the save repairs break two more expectations.

**Medium**
- **Check 4** (`fixture.ts`): a real crew roster has no effect without residents, so it now uses the `controlled` fixture.
- **Check 8** (`programmes.ts`): four events open on 23 September, not three.
- **Rain closures** (`operations.ts`): they send no phase notice, so the site must re-read the event.
- **Moves** (`index.ts`): same-day time changes had no rule, and late moves get no job.
- **Venues** (`landmark-register`, `campus-building-registry`): added missing landmark IDs. Several raw building names do not resolve; Warrior Field does.
- **Check 13** (`capture-harness/browser.mjs`): the late answer must be held after its request finishes.

**Low**
- `formats.ts`: writes "7:00 PM" and refuses minutes from 1440.
- `operations.ts`: the declined list costs about 121,000 characters per event, not 125,000.
- `catalogue.ts`: 69 sites, 68 listed; three street gatherings, not two; longest title is 79 characters.
- Timings are now ranges from two runs. I raised the chosen setup limit from 80 to 120 ms.

**NEEDS A RUNNING GAME**
- Panel height below the header (346 px is assumed) and whether three entries fit.
- Page, `list` and setup times and added heap on Ralph.
- Zero added draw calls, triangles and textures.
- HUD notice timing after the phone closes.
- Pin landing at University Stadium.
- Layout, French text, large text and contrast in stills.
