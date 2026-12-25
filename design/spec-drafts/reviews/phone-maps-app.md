The checker passes ("Spec ready: 6 milestones") on `design\specs\phone-maps-app.md`, now 9,889 words. Everything was traced in code or data; nothing was run in the game.

**Serious**
- Every resident answers "Where are you?" privately today, because no place source is supplied (`src/things/messaging-backend/thing.ts`). Milestone 5 now adds one, plus a position provider for nearby residents only.
- Answers take 1,768 ms of game time and need a free resident. Under `?qa` the clock is pinned, so none arrive (`src/things/game-clock/live.ts`). Checks 6, 14 and 16 now skip the running clock.
- Sending ignored stamps, `stale` and `duplicate`, and a line still queued at a reload fails (`src/things/messaging-backend/index.ts`). Rewrote the send rules and check 13.
- A setup error stops every feature, and one feature cannot be stopped alone (`src/things/feature-modules/index.ts`). Check 3 now forces an `update` error.
- The harness cannot reload, replaces `performance.now` and fixes pixel ratio at 1 (`src/things/capture-harness/browser.mjs`). Reloads, presses and timing moved to a browser script.
- Unbuilt services lacked prerequisites. Added a table of what each milestone needs.

**Medium**
- Check 15 could end early through the 8 m arrival rule (`design/specs/waypoints-and-gps-route.md`). Sam now starts 100 m away.
- The message thread shows no attachment today (`src/things/messaging-backend/thing.ts`). Rewrote check 12.
- Used network event IDs are saved for good, so the data charge needs a session number (`src/things/phone-network-and-numbers/carrier.ts`).
- Shop records have no kind, so a clinic could appear under Food (`public/assets/campus.json`). Added a hand-written table.
- The 16-sheet limit failed at wide spans. Performance limits are now labelled chosen, with baselines measured first.

**Low**
- Drag starts above 6 px, and 80 ms is a time constant (`design/specs/full-map-screen.md`).
- Route colour is `#c58bff`; walking time can say "at least" (`design/specs/waypoints-and-gps-route.md`).
- The draft missed the existing `phone-map` surface, limited to 8 marks (`src/things/map-icon-set/placement.ts`).
- Check 10 needed GTA V, which Ralph lacks. It now uses public footage or reports "not measured".

**NEEDS A RUNNING GAME**
- Frame-time baselines, and whether the chosen performance limits hold.
- Whether poses P and Q give clear views with the phone open.
- Card heights, wrapping, French and right-to-left text at real font sizes.
- Readability and match of the map beside the pause map.
- Touch, pinch and keyboard feel, and the timed press count.
- Whether clock skips stop early for other features at the check dates.
