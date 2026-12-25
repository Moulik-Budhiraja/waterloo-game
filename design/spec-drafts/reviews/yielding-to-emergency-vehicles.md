**Checker:** passed ("Spec ready: 7 milestones"). **Words:** 9,992 by `wc -w`. All 23 checks and 7 milestones remain. No check was run; everything was traced in code.

**Serious**
- `probe` returns no sound loss, and its debug total counts the listener's own car. Milestone 1 now adds a clean loss read (`perception/senses.ts`, `cabins.ts`).
- Sight stops at 40 m and the driver's own roof blocks the mirror view. Longer range and ignored bodies are now required (`senses.ts`, `cabins.ts`).
- No van or 7 m body exists. The stand-in now has its own footprint (`road-contact.ts`).
- Harness cases cannot call controls mid-run. Timed actions are now fixture parameters (`capture-harness/browser.mjs`).
- Check 10 used Phillip Street cars from both directions, but only lane 17 enters there (`campus.json`).
- Red lights would hold the responder, and crossing on red emits `violation`. Both are now covered (`junction-control-and-signal-timing/index.ts`, `traffic.ts`).
- The missing-service fallback was impossible: one startup failure stops every feature (`feature-modules/index.ts`).
- A responder queued for over 20 s became "parked", breaking check 11 (the draft itself).

**Medium**
- Check 1 ignored the lane offset: notice distance is 49.3 m, not 52.6 m. Start positions and times were recomputed (`campus.json`).
- Junction occupancy exists only at installed junctions (`adapters.ts`, `network.ts`).
- Repeated siren `emit` calls would flood resident memory; it now uses one `begin` stream (`perception/accounts.ts`).
- Rerouting now uses `navigation.prohibit` (`navigation/index.ts`).
- Buses have no drivers; grip and 8 m/s² braking arrive later (`traffic-driver-ai.md`).
- King Street's west cycle track overlaps the pavement by up to 0.8 m (`campus.json`).
- Check 21 now uses the existing snow fixture (`environment-state/thing.ts`).
- Check 17 needed a way to seat the player (`driving.ts`).

**Low**
- `npm test` would have skipped the proposed test file (`package.json`).
- 25 stop-sign lines were missing from the counts (`campus.json`, `traffic.ts`).
- Two dependency specs exist but were called "Not built" (`design/specs`).
- `roundabout-driving.md` has a temporary siren rule that this item replaces.
- Performance limits are now marked as never timed, with a measurement required first.

**NEEDS A RUNNING GAME**
- Cost of 128 m and 250 m probes, and whether 8 a tick fits.
- Whether camera and player views at RUN-200, PHILLIP and KING are clear of trees, poles and signs.
- Whether the pull-over, wheel steering and queue movement look natural.
- Whether the box stand-in reads clearly on screen.
