# Campus room registry

[Milestone 2](../../../design/specs/campus-room-registry.md) audits every parent against the public survey. The evidence supports a test catalogue only. See [the disposition table](coverage.md) for every inventory row and game polygon. A production host returns an unavailable room service while the survey is incomplete. No survey data, models or saved games are replaced.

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
node "$R/check.mjs" "$OUT/cases" both final
node "$R/check.mjs" "$OUT/budget" both budget
```

The draft directory contains a release pointer and a directory named by the manifest digest. The latter contains the complete coverage and evidence JSON, the building index and content-addressed detail pages. The command refuses to write into the checkout. Normal installation rejects incomplete coverage before switching the pointer. Review any allocation additions and revise the snapshot only after checking changed inputs. The ledger key records the original assignment. Keep that key and ID through any future confirmed renumbering.

`readRooms(revision, root, {test:true})` in [release.mjs](release.mjs) checks the frozen draft offline. Use `open(parentId)`, `rows({history:true})`, `features(parentId,sheetKey)`, `report` and `evidence`. The offline feature list indexes numbered circulation and its door links separately from the room totals. Look up each row's evidence keys in `evidence.records`, then use the source key in `evidence.sources` for dates, URLs and interpretation.

## Public evidence and coverage

Use `node "$R/survey.mjs" "$OUT" --map` to refresh the structured public sources in a private output directory. Compare both JSON files with the checked-in versions. This verifies the public Facilities headings and links against the independent building survey. It never requests the linked drawings. The UW map layers have edit dates, independent counts and explicit fields. The Pharmacy projection keeps only distinct room tokens. The Engineering table supplies explicit floor numbers. [Owner notes](owners.mjs) identify hand-reviewed limits, access conditions, room numbers and source locators. Confirm changes against the originals before updating the frozen inputs.

[The map audit](census.mjs) reads the parent places family independently. Ten map responses cover the 207 footprints. The northern seam needed an extra window. [The additional extract](map-survey.json) shares the original Davis nodes and ways by version. Retained relations include their member geometry. The two extracts are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. A standalone door or an empty response contributes no room identity. The 149 named grounds have their own disposition.

[Sheet walks](sheets.mjs) separate the numbered enclosures observed on public sheets from circulation, open spaces and uncertain marks. The [MC traces](mc-six.mjs) were read separately at 2100 × 1358 px. They use three corners on the upper outline in `src/math-plan.ts` and check three other corners and the two light wells. Treat those wall centres as estimates. The six separately numbered interiors alongside MC 6444 are outside its usable strip. Hagey, the extra Davis enclosures and schematic QNC observations have no new metric fit. The survey retains incomplete, stale and conflicting evidence. In particular the Health table and policy disagree for LHS 1633.

The audit rejects a missing physical place, level, geometry member, owner row or allocation binding. The two source differences concern witnessed identities only. It is still missing exhaustive public or equivalent owner records for every listed level, including private housing. Some parents have no level list. Public data cannot prove a floor has zero rooms. The normal publishing path refuses this revision. Only the QA transport and an explicit offline test read accept it.

## Reading a room

Declare the Thing dependency and use `ctx.get<CampusRooms>('campus-room-registry')`. Check `status` and `reason`. The building service resolves codes. Its directory header supplies the release digest, which is absent on the service interface. The importer checks the matching places family. HH remains a teaching record even where its game level is unknown. STP joins UTD and HLTH joins EXP. RCH 101 occupies levels 1 and 2 with the building entrance at 3.

`locate('DC','1350',signal)` returns a detached result. For repeated queries use `open(parentId,signal)` and release the handle in `finally`. See [model.ts](../../../src/things/campus-room-registry/model.ts) for filters and result types. Only verified doors can answer `byDoor`. The two rear openings of each Davis hall have game threshold centres, corridor side and matching plan vestibules. The raw node locations remain in the evidence. Step-free status and current access remain unknown.

Use `sheet("0")` for an owner basement such as PHR 0013, even when `floor(0)` has no playable match. Use the category filter to separate `numbered`, named exam `venue` groups and calendar `resource` records. PAC GYM and AA refer to two and three member IDs respectively. They cannot double-count rooms or donate group limits to member spaces. [The consumer replay](consumer-cases.mjs) demonstrates the nine query patterns against the host and disk.  Size filters use the published configuration unless `assign` requires a physical match too. Treat an unknown limit or permission as unavailable.

## Survey decisions

- [Source notes](observations.mjs) distinguish the 2018 teaching sheet, inventory amendments, game positions and later operator evidence. Teaching types inferred from format or seating height variation are provisional. Heights may reflect a slope. Dates on undated public pages are retrieval dates. Historical exam figures remain observations.
- The public 2016 Davis plan and 2025 QNC diagram support label checks. The diagram supplies no metric boundary. The Facilities index identifies sheets only. No floor has an independently closed census. Zero observations cannot prove an empty floor. Coverage fails for incomplete floors and missing identities, required facts or entrances.
- The Davis map is a registered survey. The importer verifies each retained vertex and door against original OSM ways. The CIM wing uses its original coordinates. Only OSM level 0 is confirmed here. Higher circulation levels remain candidates. The game projection wall corrects the rear aisle boundary at 1350 and 1351. The OSM boundary remains in evidence. This changes query membership only.
- [Indoor data](indoor.json) © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. The extract records its date, bounding box, node and way versions and timestamps. No relation referenced a selected indoor way. [extract.mjs](extract.mjs) takes local copies of the map response and both public calendar pages, then an output directory. It checks for new relation geometry and reads data literals without executing the pages.
- Study resources retain their calendar seat IDs and punctuation. Davis F and Porter's six labels have independent notice evidence. No numeric cross-reference or event booking key was inferred. Event capacities do not imply walk-in admission or a current normal limit.

## Replay

The game runner injects [roomProbe.mjs](roomProbe.mjs) on loopback with `?qa` and routes only room files to the isolated draft. It uses the capture harness and muted Chrome with Metal. Choose `desktop`, `phone` or `both`. Touch is a browser profile. It cannot certify phone hardware. Case outputs include the initial actors, player and observer images, query results and resource counters.

In a test page `probe.query` is the hosted service. `await probe.restart(revision)` selects an isolated generation and `probe.current` reads it. Call `probe.hold(key)` before a read, await its `ready`, then call `complete()` or `complete(true)` for corrupt bytes. Use `probe.invalidate()`, `probe.trace()` and `probe.replay(actors)` for stop, counts and actor restoration. Case 3 includes a separate heap diagnostic with a delayed stale response, two building pages and a retained result.

Final mode runs the cancellation case, the census and reversal, all nine consumer queries, and two independent dated replays. Case 8 is the split half of check 6. It invalidates the parent revision, checks the failure and restarts. Only the loopback test driver can supply these synthetic revisions. Changing the weather and Toronto minute after the consumer check must preserve the room and its published limit. The desktop run continues with travel and an unmodified production pointer. Cases mode includes the earlier two M1 survey cases as well.

Travel mode walks down the aisle, moves to the city fixture and returns to DC. It also starts a fresh context against the unmodified production pointer and checks that the game still works with no room catalogue. Player mode measures the chase view and memory. Wide mode repeats only the observer pairs. Run these separately to split the same budget checks on a busy machine. To check a changed build use a fresh output folder and append `--pair` to player or wide mode. That single-pair diagnostic produces no budget verdict. Budget mode alternates three full and idle pairs per camera and profile. It stores every callback time and draw count, verifies actor and draw equality and reports overruns in the budget JSON. Memory mode samples the page heap and live graphics storage separately. It alternates three controls with three cold reads overlapping a stale generation, concurrent DC and MC pages and a detached result. The largest positive difference in sampled heap growth is a diagnostic, not a hardware certification. Serialized byte counters measure data size. The decoded heap can be larger. Heap deltas can include unrelated allocations and garbage collection. Read the reported limits and verdicts even when the runner exits successfully.
