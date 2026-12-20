# Campus room registry

[Milestone 1](../../../design/specs/campus-room-registry.md) is a frozen test catalogue. See [the disposition table](coverage.md) for every inventory row and game polygon. A production host returns an unavailable room service while the survey is incomplete. No survey data, models or saved games are replaced.

## Reproduce from the repository root with Node 24

Use a fresh output directory outside source, supplied below as `$OUT`. Run these jobs serially.

```sh
R=tools/things/campus-room-registry
node tools/world/findings/spec-campus-room-registry/audit.mjs > "$OUT/audit.json"
node tools/survey/classroom-audit.mjs "$OUT/seats.json"
node -e 'require("node:assert/strict").deepEqual(...process.argv.slice(1).map(p=>JSON.parse(require("node:fs").readFileSync(p))))' "$R/seats.json" "$OUT/seats.json"
node "$R/release.mjs" "$OUT/draft"
node "$R/snapshot.mjs" "$OUT/coverage.md"
diff -u "$R/coverage.md" "$OUT/coverage.md"
ROOM_OUT="$OUT" node --test "$R/registry.test.mjs"
node "$R/check.mjs" "$OUT/cases" both cases
node "$R/check.mjs" "$OUT/travel" desktop travel
node "$R/check.mjs" "$OUT/budget" both budget
```

The draft directory contains a release pointer and a directory named by the manifest digest. The latter contains the complete coverage and evidence JSON, the building index and content-addressed detail pages. The command refuses to write into the checkout. Normal installation rejects incomplete coverage before switching the pointer. Review any allocation additions and revise the snapshot only after checking changed inputs. The ledger key records the original assignment. Keep that key and ID through any future confirmed renumbering.

`readRooms(revision, root, {test:true})` in [release.mjs](release.mjs) checks the frozen draft offline. Use `open(parentId)`, `rows({history:true})`, `report` and `evidence`. Look up each row's evidence keys in `evidence.records`, then use the source key in `evidence.sources` for dates, URLs and interpretation.

## Reading a room

Declare the Thing dependency and use `ctx.get<CampusRooms>('campus-room-registry')`. Check `status` and `reason`. The building service resolves codes. Its directory header supplies the release digest, which is absent on the service interface. The importer checks the matching places family. HH remains a teaching record even where its game level is unknown. STP joins UTD and HLTH joins EXP. RCH 101 occupies levels 1 and 2 with the building entrance at 3.

`locate('DC','1350',signal)` returns a detached result. For repeated queries use `open(parentId,signal)` and release the handle in `finally`. See [model.ts](../../../src/things/campus-room-registry/model.ts) for filters and result types. Only verified doors can answer `byDoor`. Size filters use the published configuration unless `assign` requires a physical match too. Treat an unknown limit or permission as unavailable.

## Survey decisions

- [Source notes](observations.mjs) distinguish the 2018 teaching sheet, inventory amendments, game positions and later operator evidence. Teaching types inferred from format or seating height variation are provisional. Heights may reflect a slope. Dates on undated public pages are retrieval dates. Historical exam figures remain observations.
- The public 2016 Davis plan and 2025 QNC diagram support label checks. The diagram supplies no metric boundary. The Facilities index identifies sheets only. No floor has an independently closed census. Zero observations cannot prove an empty floor. Coverage fails for incomplete floors and missing identities, required facts or entrances.
- The Davis map is a registered survey. The importer verifies each retained vertex and door against original OSM ways. The CIM wing uses its original coordinates. Only OSM level 0 is confirmed here. Higher circulation levels remain candidates. The game projection wall corrects the rear aisle boundary at 1350 and 1351. The OSM boundary remains in evidence. This changes query membership only.
- [Indoor data](indoor.json) © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. The extract records its date, bounding box, node and way versions and timestamps. No relation referenced a selected indoor way. [extract.mjs](extract.mjs) takes local copies of the map response and both public calendar pages, then an output directory. It checks for new relation geometry and reads data literals without executing the pages.
- Study resources retain their calendar seat IDs and punctuation. Davis F and Porter's six labels have independent notice evidence. No numeric cross-reference or event booking key was inferred. Event capacities do not imply walk-in admission or a current normal limit.

## Replay

The game runner injects [roomProbe.mjs](roomProbe.mjs) on loopback with `?qa` and routes only room files to the isolated draft. It uses the capture harness and muted Chrome with Metal. Choose `desktop`, `phone` or `both`. Touch is a browser profile. It cannot certify phone hardware. Case outputs include the initial actors, player and observer images, query results and resource counters.

In a test page `probe.query` is the hosted service. `await probe.restart(revision)` selects an isolated generation and `probe.current` reads it. Call `probe.hold(key)` before a read, await its `ready`, then call `complete()` or `complete(true)` for corrupt bytes. Use `probe.invalidate()`, `probe.trace()` and `probe.replay(actors)` for stop, counts and actor restoration. Case 3 includes a separate heap diagnostic with a delayed stale response, two building pages and a retained result.

Travel mode walks down the aisle, moves to the city fixture and returns to DC. It also starts a fresh context against the unmodified production pointer and checks that the game still works with no room catalogue. Player mode measures just the chase view and memory. Budget mode alternates three full and idle pairs per camera and profile. It stores every callback time and draw count, verifies actor and draw equality and reports overruns in the budget JSON. Memory mode samples the page heap and live graphics storage separately. Serialized byte counters measure data size. The decoded heap can be larger. Heap deltas can include unrelated allocations and garbage collection. Read the reported limits and verdicts even when the runner exits successfully.
