I corrected `design\specs\email-and-notices.md` in place. The checker passes ("Spec ready: 4 milestones") and the spec is 9,348 words. Nothing was run in the game; everything was traced in code. I edited no other file.

**Serious**
- Several checks needed a reload or 72° and 78° cameras, which harness cases cannot do. The driver now uses its own page (`tools/things/capture-harness/run.mjs`).
- The phone goes flat after 48 hours, so long checks now put it on power. A cut-off phone cannot fetch its own cut-off message (`src/things/phone-network-and-numbers/carrier.ts`).
- Carrier events alone miss some fetch moments, so `can` is now asked each update while mail is missing (`carrier.ts`).
- The player cannot walk with Messages open (`src/things/ui-framework/thing.ts`).
- The player starts with $45 and the laptop costs $50. A different phone comes only from a purchase, refused while the old one is left or signed out (`src/device-market.ts`, `src/device-services.ts`).
- Refused saves are never retried automatically, so the module now retries (`src/things/save-state/store.ts`).
- Newsletter counts missed the Kitchener Market. Kitchener has 53 issues, not 32, and both cities have 99 (`src/things/events-calendar`).

**Medium**
- The one-year total is 50 messages, not 49. The October newsletter rows are also corrected (`src/things/events-calendar`).
- `obligations` also returns invoices owed to the player, and invoices store no issue time (`src/things/economy`).
- The kitchen job sends no event, so it is polled (`src/shifts.ts`).
- Weak-signal and used-up-data checks now give exact setups and byte totals (`src/things/phone-network-and-numbers/routing.ts`, `carrier.ts`).
- `walk.mailQA` does not exist, so milestone 1 now delivers it. Existing controls are listed separately (`src/things/phone-network-and-numbers/thing.ts`).

**Low**
- Opening Messages already costs 1,024 bytes (`device-services.ts`).
- The notice line has one slot and could replace another notice (`src/connections.ts`).
- Speed limits are labelled chosen, and the older render baselines must be measured again.

**NEEDS A RUNNING GAME**
- Whether a parked car is listed near scene L.
- What the wide cameras at L and T show.
- Whether a prepared save gives a usable laptop, and whether leaving, signing out and pairing work at the Dana Porter seat.
- How the notice line looks and waits.
- Save time for a full record, on the Mac mini.
- Time for a one-year skip.
- `unread()` speed and current render baselines.
