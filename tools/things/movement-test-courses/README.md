# Campus movement courses

Use Node 24 and the local capture-harness Chrome setup. From the source root run

```sh
node --test --test-concurrency=1 tools/things/movement-test-courses/*.test.mjs
node tools/things/movement-test-courses/check.mjs --out /absolute/new/directory
```

The directory must be new, with an existing parent outside the source tree. Use `--case mc-chair` or another id below for a partial run. Add `--video` for silent 30 fps diagnosis. The private build runs the complete check before promotion, including after data-only changes. The command prints the report directory. Allow time for 51 fresh contexts and three separate controller measurements. They run serially.

| Site | Required | Unavailable without additional site or owner support |
| --- | --- | --- |
| Arts | arts-clear, arts-down, arts-rain, arts-up | |
| SLC | slc-ledge (inferred rim), slc-miss | slc-planter |
| PAC | pac-pad (dry refusal) | pac-swim, pac-interrupt, pac-closed |
| MC | mc-chair, mc-occupied | |
| ION | ion-depart, ion-open, ion-shut | |
| Village 1 | dock-lip (temporary box), dock-rail, field-drop and field-step (F controls) | dock-open |
| Silver Lake | lake-return | |

When PAC resolves to the 23 mm tile above the specified start, the site gate fails before dispatch. A separate diagnostic preserves the exact input and pose for the geometry owner. It cannot replace the failed route. Three triangle contacts at the same instant and horizontal location count as one pad refusal while keeping their individual body ids.

The conditional records keep their own inputs, missing owner and required controls. Selecting one runs those controls and reports partial coverage. A new provider triggers review. Register a verified pose and its positive, refusal and recovery cases before accepting it. A control never substitutes for a missing integration. The station runs timetable trip 115 separately from the pinned weather clock. MC and ION use normal live activity routing.

Use `--case mc-occupied` to run both MC tests. In the second run, each reachable chair has a stationary occupant and a reservation in the room's live seat registry. The first E leaves the player in the aisle and starts a conversation with a nearby student. In the original three-press probe that conversation took the remaining key presses. The reviewed input keeps all six E edges and adds Escape at ticks 12 and 14 to close the conversation through the phone controls. At tick 36 only the intended chair opens. The next E must take that exact chair, and the final E must return the player to the same aisle. The trace includes the seat locks, the occupants' poses and the player's seat after each input.

The command stages one private build. Each route has three fresh contexts. The first finds decisions. The second records the resulting still schedule. The third replays the second manifest. Controls dispatch after the photo at their boundary. In a trace row, `observations["movement-test-courses"].events` preserves emission order. Terminal motion events count controller solves. The local physics clock keeps advancing through a climb, swim, seat or ride. Input dispatch records keep the original boundary and ordinal even for synchronous E interactions. Contact fractions start at the previous step end.

Use `--compare /absolute/recording/root --out /absolute/new/report` to verify the three inventories and rerun comparison and damage checks without launching Chrome. Point it at the directory containing the case folders. Omit video in this mode. Reports contain relative paths to the original evidence. Read `report.json` last. Exit 0 means all selected course checks passed, 1 means bad input or an interrupted capture, and 2 means a measured failure. In a running comparison process, `readCourseFailure(id)` in `compare.mjs` returns a copy of the recorded failure. It never initiates relocation.

## Evidence and limits

A full comparison also reads `walking.json` and both `legacy/checks.json` and `bound/checks.json`. Keep every trial. Report paired and batch p95 at 0.25 ms per solve independently. The fresh 960 × 600 owner runs evaluate 3 ms per update separately for the grid and fall, 15 sleeping parts at 30 seconds and a 5 mm limit per plant. A successful owner exit still requires the individual measurements. If the fatal incident assertion stops the owner before the plants and repeat timer, the recorded failure and missing rows remain red. Untimed image checks at F and Arts cover only the ground and court detail switches. Repeat the timing checks on an idle release machine.

World routes retain the initial actor inventory, per-update digests, actual owner transitions and directed progress on the support. The fixed pad, rail and shut-door limits use dimensions independent of the reported contact. For rounded edges preserve the signed endpoint and chord minima separately. A suspect chord through a curved substep remains incomplete where the owner provides no internal sweep segments. Review the actual player and observer frames for identity and occlusion. A nonblank image alone cannot prove an unoccluded contact.

The Arts starting fixtures use the isolated controller laboratory at A and B with real Arts geometry. The camera pair comes from capture version 1. The controller owns each solve. The observer checks its committed supported segment using a capsule cast and standing query, the independently sampled movement ramp and the two shoe probes over the drawn stone levels. The controller does not expose internal curved sweep legs. A slide, flight or constrained segment cannot pass this profile. The synthetic pane and carrier cases exercise the comparator only.

The 21 April 2025 [university photograph](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/44/attachments/33) supports three groups of three. The model's 0.975 m rise is inferred. Paving and tread probes are separate, following the controller's own Arts checks. Paving has existing failures at the 5 mm pivot, 2 mm penetration and 15 mm swing limits. The report keeps these failures and rejects additional or worse ones.

Current ambient lighting observations omit host and worker timings. For older traces, the comparison separates `started`, `cost` and `stages` only when all three are present and valid. Partial records fail. The raw capture comparison and its status are retained. All other fields, including readiness, actor digests, every camera transform and raw RGBA hash, must match. Background atlas changes settle on the frozen simulation clock.

The command never updates `arts.json`, `reviewed.json` or `anchors.json`. Entries tagged `replayVerified: false` retain the input digest and independent checkpoints from the spec probes. They are not approved full replays. Only a separately reviewed passing recording can supply `review` with the build, assets, initial state and mechanical summary. Retain any earlier failures in the review. A replacement needs the trusted parent and candidate results, passing independent checks and exact normalized replay, a review of the two views, and an explicit diff with rationale, owner versions and any input change. The reviewed summary contains no user recordings. The test-only mutations operate on independent copies.
