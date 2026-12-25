**Checker:** passed ("Spec ready: 6 milestones"). **Word count:** 9,995. All 18 checks are kept. Nothing was run in the game.

Spec: `design\specs\reviews-and-ratings.md`. Proof files are under `src\`.

**Serious**
- Most visible people have role identities, not town accounts, and planned visits move no bodies: `things\perception\population.ts`
- A setup error stops every feature, and single features cannot restart: `things\feature-modules\index.ts`
- Harness time comes from `when`, reloads must not repeat setup, and performance needs a normal page: `things\capture-harness\browser.mjs`
- Skips cannot go backwards, and the clock copies participant snapshots, so the draft is now tiny: `things\game-clock\index.ts`
- Data is charged at `admit`, and the network has no transfer speed: `things\phone-network-and-numbers\carrier.ts`
- Robbery witnesses come from `prepare().facts`, and no robbery event exists: `things\perception\index.ts`, `city-state.ts`
- Gossip carries only the station shove: `things\reputation-and-gossip\thing.ts`

**Medium**
- Notices are hidden while the phone is open, and `buy` returns only true or false: `connections.ts`
- Damaged saves are never overwritten, so new reviews last only until reload: `things\save-state\store.ts`
- The existing phone directory already lists all 171 places: `things\phone-network-and-numbers\directory.ts`
- Of 346 service points, 204 match shops, 22 match foods and 120 match nothing: `things\food-and-drink-items\directory.ts`
- Check 14 used two people without accounts. I replaced them: `public\assets\population.json`
- Social feed, conduct and customer-demand are now marked as not running, with fallbacks: `design\specs\social-media-feed.md` for the feed

**Low**
- Phone row position and digit shift: `connections.ts`
- Signal bars accept only 0, 1, 3 or 4, and long skips flatten the battery: `things\phone-network-and-numbers\carrier.ts`
- Checkpoint and performance limits are labelled chosen and unmeasured.
- Fixtures vanish on reload, and unknown kinds are errors.

**NEEDS A RUNNING GAME**
- E at pose L offers the $11 wrap, the Take row works there, and the phone opens while the wrap is held.
- Pages fit the panel at text size 2, and the wide cameras frame the views.
- Update, page, skip and 420,000-byte checkpoint times.
- A 90-day skip completes with the real participants and external power.
- Position and reviews survive the reload checks.
- Browser storage holds this save beside every other item's.
