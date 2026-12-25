I corrected the draft in `design\specs\social-media-feed.md` and edited nothing else. The checker passes ("Spec ready: 6 milestones") at 9,522 words. All 18 checks remain. No check has been run in the game; everything was traced in code or calculated.

**Serious**
- Most visible people aren't in the population file, so viewers and witnesses with bodies had no accounts. I added "street accounts" (`resident-model/sources.ts`).
- Residents' uploads can't use the phone network, which accepts only the player. They now use the feed's own timer (`phone-network-and-numbers/carrier.ts`).
- Perception supplies no player face value, and the shove has no face point. The feed now builds its own sample (`perception/actions.ts`).
- Nothing reports residents' daily routines, 4-point acts or vehicle stunts, and there is no police roster. Fixtures and fallbacks are now named (`resident-model/live.ts`, `response.ts`).
- The view table ignored the draft's own reshare rule. I recalculated: 1,553 views after an hour, step 3 at 13:35, desk intake at 13:45 (`population.json`).
- A setup error stops every feature, and a damaged save ignores later writes (`feature-modules/index.ts`, `save-state/service.ts`).

**Medium**
- Two bars never occurs. Outdoor uploads take 6 s, not 12 s, and failed uploads aren't refunded (`coverage.ts`, `carrier.ts`).
- The aftermath clip lasts 1.4 s, so its interest is 0.075, not 0.15 (draft's own rules).
- Check 13's poses, the officer's position and the light at S were unsafe assumptions (`response.ts`, `perception/senses.ts`).
- Check 17 used a zero step, which never updates features (`main.ts`).
- Gossip's `block` case would also break, not just `feed` (`reputation-and-gossip/check.mjs`).
- Test time now uses the harness fields `when` and `seed` (`capture-harness/browser.mjs`).

**Low**
- The busiest minute has 65 sessions, needing 13 updates (`population.json`).
- The temporary phone list can't align columns (`connections.ts`).
- Added the missing catalog, `feedQA` and phone-hook entries (`catalog.ts`, `main.ts`, `connections.ts`).
- Added undocumented draw keys and ordering, and errors for unknown kinds (needed to reproduce the draft's totals).

**NEEDS A RUNNING GAME**
- Real light and shade at scene S.
- Whether the face stays readable after the shove turns the player to 58° from the witness (limit 60°).
- Cost of saving about 1.08 MB, idle and 64-view update times, and the 16-hour skip.
- Whether feed text fits the phone panel.
- How the head turn looks.
