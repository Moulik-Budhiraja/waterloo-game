**Checker passed** ("Spec ready: 6 milestones"). `design\specs\lie-down-and-sleep.md` is 9,973 words, with all 27 checks kept. Everything was traced in code; nothing was run in the game.

**Serious**
- Sofas have one centred seat, or a permanent patron and no seat. All SLC sofas are occupied. Checks 9 and 26 rewritten (`src/room.ts`, `src/slc.ts`).
- The library test sofa overlapped a table. Moved to the other sofa and check 19 redrawn (`src/library-map.ts`).
- Cash is an account balance, not an object. The satchel drop handles only residents' bags, so pack recovery now goes through inventory (`economy/ledger.ts`, `src/encounters.ts`).
- Navigation cancels fleeing residents' routes, so thieves need a new `running` field (`navigation/thing.ts`, `src/crowd.ts`).
- Any movement stands a seated player up, and talk is not offered while seated (`src/life.ts`).
- Cold and rain used arrival kinds the dial rejects (`wait-and-sleep-interface.md`).
- Direct clock skips need their own refusal tests and retries (`game-clock/index.ts`).
- A `lying` body needs three rule changes (player-activity-state).
- Recorded cases need a separate adapter (`capture-harness/thing.ts`).

**Medium**
- Sand test must convert coordinates and exclude paving (`src/park-lake-plan.ts`).
- Camera collapses indoors and lacks ground clearance outdoors (`src/camera.ts`).
- No staff or patrol service exists (`src/response.ts`).
- Closing hours lack Porter, Davis and SLC records (landmark-register's `operations.ts`).
- The draft missed the phone's existing "Rest" (`src/recovery.ts`).
- Settlement spans separate saves; check 24 gained a second stop point.
- PAC has chairs, not benches; towels moved to empty ones (`src/pac-rooms.ts`).
- Test controls, pose clips and most neighbours are now marked unbuilt.

**Low**
- 27 sofa source files, not 23. SLC and Davis sofas are on level 1.
- Doors hold for 0.30 s.
- The park closes only to dogs (`src/dog-walk.ts`).
- The beach camera is over water.
- Performance limits are labelled chosen and unmeasured.

To fit the limit, I turned several tables into lists and cut repeated explanation.

**NEEDS A RUNNING GAME**
- Whether poses touch and clear the sofa arms, bed and ground.
- Why the Arts Quad gave 0 lawn fits.
- Whether the lawn, sofa and beach cameras have a clear view.
- Whether wakers and thieves appear and path correctly on the lawn and Porter level 9.
- Chase timing on real ground.
- Frame, update and draw costs.

The footage timings also need a person who can play video.
