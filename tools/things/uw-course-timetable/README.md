# Waterloo teaching timetable

Milestone 1 of [the timetable spec](../../../design/specs/uw-course-timetable.md) indexes teaching only. Run these from the source root with Node 24, one job at a time. Choose an output directory outside source.

```sh
T=tools/things/uw-course-timetable
D=src/things/uw-course-timetable
node "$T/audit.mjs" ../audit
node "$T/check.mjs" 1 ../proof1
node --test tests/uw-course-timetable.test.mjs tests/learning.test.mjs tests/weather.test.mjs
npm run check
```

The offline audit **exits unsuccessfully** while coverage or a placement fails. It still writes the per-term class dispositions, date counts, excluded patterns, planned demand and room conflicts outside source. It generates a small release descriptor there. The installed descriptor refuses the incomplete join. No partial classroom list enters the live game. Only replace a good release after a complete, reviewed audit. The game does not fetch the source pages or load draft fixtures.

## Refresh

```sh
node "$T/download.mjs" ../tables
node "$T/import.mjs" ../tables ../normalized
cp ../tables/under.html ../tables/grad.html ../tables/1269/
node tools/world/findings/spec-uw-course-timetable/audit.mjs ../tables/1269
```

Start with a clean tables directory. The downloader resumes existing files. The importer uses each captured file's UTC modification day for retrieval and the original page footer for source date. Archive with times preserved. Compare the candidate normalized directory against `$D/data`, reconcile changes, then install the complete set together. The versioned manifest includes the URL, selectors, SHA-256 of each response and of each normalized term. An explicit no-match has no publication date. Never count a missing page as empty.

Each compact section tuple stores level, subject, catalogue, class number, component and padded section together, campus/location, association, both related sections, enrolment cap and total, wait cap and total, ordered time and room pairs including continuations, Held With edges, cancellation, reserve row count and where a Closed Section notice appeared. Empty cells carry no inferred time. See [source.ts](../../../src/things/uw-course-timetable/source.ts) for the typed decoder.

## Evidence checked 20 December 2026

Both [undergraduate](https://classes.uwaterloo.ca/under.html) and [graduate](https://classes.uwaterloo.ca/grad.html) selectors offered 167 subjects for each of four terms. The 1,336 result pages covered 14,402 headers. Four nonempty pages retained older dates even on a second query. The manifest preserves them. Preliminary spring 2027 has no timed local teaching. Its 2,365 headers do not supply permission to infer meetings.

| Term | Timed sections | Ranges | Combined patterns | Occurrences before placement | Patterns without teaching days |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spring 2026 | 1,277 | 2,266 | 158 | 19,559 | 9 |
| Fall 2026 | 3,149 | 5,134 | 223 | 49,272 | 4 |
| Winter 2027 | 2,738 | 4,055 | 304 | 41,516 | 21 |
| Spring 2027 | 0 | 0 | 0 | 0 | 0 |

The 18 December fall census and the 20 December refresh agree on all headline counts. The curator counted 5,146 nonempty cells. On the refreshed pages the 12 non-range cells in timed sections are **Closed Section** notices in column 11. Another notice appears in a reserve row. The code preserves enrolment closures separately from cancellations. Date-only continuations also remain metadata. [The Centre's definitions](https://uwaterloo.ca/the-centre/academics/academics-undergraduate-students/registering-courses/understanding-schedule-classes) distinguish linked components and Held With sections. Only an explicit link and matching place, date and time combine totals. AVIA pairs a tutorial with a lecture, and PLAN 669 tutorials share ENVS 469 labs.

The [School of Pharmacy](https://uwaterloo.ca/pharmacy/undergraduate-students/timetables) links cohort files through SharePoint. I could not verify their exceptions publicly. The [PHARM table](https://classes.uwaterloo.ca/cgi-bin/cgiwrap/infocour/salook.pl?level=under&sess=1269&subject=PHARM&cournum=) supplies the bounded block and long lab. PHARM 150 remains in Waterloo. OFF WATERLOO, STJ ONTARIO and other off-site rows lack verified on-campus venues. The clock suppresses ordinary meetings outside teaching dates, including early field blocks. They remain in the exclusion report for evidence review. The normal teaching window resolves 08:00–08:50 as 20:00–20:50. These late readings are estimates pending a second dated timetable. The audit lists each affected class and refuses production release without clarification.

The [MC renewal record](https://uwaterloo.ca/educational-technology-hub/projects-and-initiatives/classroom-technology-renewal-project) supports the current halls. [Research Day](https://uwaterloo.ca/pharmacy/events/pharmacy-research-day-2026) documents PHR 1008. Neither source assigns a course. The test registry has 996 numbered rooms and 16 other records. Neither MC hall has a teaching operator key even though both have 191 physical and listed places. PHR 2019 lacks a verified capacity and PHR 1008 is missing. There are zero evidenced teaching channels. All 110,347 occurrences fail placement. The proof uses isolated test limits, a clearly marked PHR 1008 fixture ID and no real door permissions or chair assignments.

The proof serves only the offline draft over loopback on desktop and keeps the unchanged production pointer on the touch profile. Both use the real feature host. The separate test service reads the clock without writing a save. Follow the numbered results in `checks.json`. The three paired runs are local Chrome diagnostics under shared load. They cannot certify a physical phone or the release hardware budget.

## Milestone 2

Run `node tools/things/uw-course-timetable/check.mjs 2 ../proof2` for cases 1–6 and 10. This repeats the curator pose and ordinary phone inputs, freezes the walker, and runs the same cases as the Node tests against a detached game clock, resident store and timetable. The desktop registry probe uses the incomplete draft only over loopback. Both profiles must report an unavailable live timetable. The paired test advances T through its first tied change, measures the transition separately, and compares subsequent frames with the recorded demand. Heap samples include an overlapping refresh. They exclude GPU and other processes.

### Consumer contract

Use the timetable Thing's service. Check `status().ready` before planning. A missing release or a changed registry returns unknown. A known place with no demand returns zeroes. The elective has no mapping here.

- A place is a durable room ID, its registry parent, Waterloo, Kitchener or `campus` for the full university. `flow(place, instant)` returns incoming, inside and departing targets. Each physical allocation contributes independently. The same fields in `remaining` subtract the distinct assigned people for each allocation and clamp at zero. Inspect `mismatch` for excess assignments. Demand includes section keys, destination and verified route information through the booking.
- Subscribe with an optional place, section, resident or kinds filter and dispose the returned listener when finished. Each delivery has ordered records for one instant, the matching place's flow and a skipped flag. Reconcile the reached state after a skip. Do not play intermediate cues. Use `bookings` to check exclusive locks before offering space.
- Version 1 enrolment facts use the provider `university-enrolment-and-grades`, a local key starting with `section/` and an Assignment value or null for withdrawal. Assignment fields are section, role, UTC millisecond from and exclusive until (null for open), optional zero-based ordinal and optional blocked flag. Legacy assignments from that provider use its section key and UTC minutes. Other facts, occupations, seating and attendance never imply a registration. The timetable reads these records without writing them.
- Read `itinerary` in advance of travel. A move keeps the meeting ID. A forced transfer lists both segments in one appointment. A cancelled reminder retains its previous interval and reason. An unknown route gives no traversal permission. Actual travel, reminders, sounds and attendance belong to downstream owners.
- Call `proposeTotals` for a dry run. Pass the current revision, unique string serial and an array of typed edits to `apply`. Moves and cancellations use a meeting ID, closures a room and Toronto date, replacements a room and UTC interval, and totals a section, integer total and provider revision. Commit a larger room and its increased count together. A closure with no replacement commits cancellation and lists the affected meetings under conflicts. Changes take effect at the committed cursor.
- Save version 1 stores references and accepted edits. A restart rebuilds the timetable, checks previous intervals and resident references, and reconciles acknowledgements from clock receipts. Changed or unmappable IDs never trigger a best-guess transfer. No live clock registration or timetable write occurs with the incomplete release.

## Milestone 3

Run `node tools/things/uw-course-timetable/check.mjs 3 ../proof3` from the assigned source with Node 24. The replay repeats M1–2, reads the frozen extracts, stages a draft registry only on loopback and runs the exam cases in the game. Inspect the numbered views, `checks.json`, `census/audit.json` and each term's dispositions and conflicts. Running `audit.mjs` alone still exits nonzero for an incomplete release.

### Evidence checked 20 December 2026

I checked both selectors and compared all 406 fall undergraduate CS, PHARM and ECE headers with the normalized extract. They matched, with no room numbers. [Facilities](https://uwaterloo.ca/facilities/floor-plans) requires a university login. The [Pharmacy handbook](https://uwaterloo.ca/pharmacy/current-pharmd-students/pharmd-undergraduate-student-handbook) directs students to private course information for rooms. [Pharmacy schedules](https://uwaterloo.ca/pharmacy/undergraduate-students/timetables) point to cohort files on SharePoint. I could not substantiate the 27 early or late tutorial readings from a second dated public record.

[The Centre](https://uwaterloo.ca/the-centre/academics/final-examinations) confirms the four 150-minute windows and fall dates. The [schedule notice](https://uwaterloo.ca/the-centre/academics/final-examination-schedule) requires sign-in. [Odyssey](https://uwaterloo.ca/odyssey/instruct/exams/layout-conventions) binds GYM to 1105 and 1106 and AA to 3001, 3003 and 3004. The [3 May 2022 plan](https://uwaterloo.ca/the-centre/sites/default/files/uploads/documents/pac-layout-1.pdf) gives 857 plus 138 desks, with 95 in section 6. That plan establishes block sizes. The registry must independently confirm the operator, applicable limits and admission rules.

| Source | Estimated papers | Estimated writer places | Kitchener papers | Ordinary slots |
| --- | ---: | ---: | ---: | ---: |
| Spring 2026 | 550 | 38,966 | 11 | 44 |
| Fall 2026 | 1,277 | 107,640 | 15 | 44 |
| Winter 2027 | 1,265 | 87,187 | 13 | 52 |
| Preliminary spring 2027 | 0 | 0 | 0 | 44 |

These are estimates derived from local lectures with positive demand. A writer place is one exam registration. One person may take several papers. No individual schedule was available. The public release has zero authorized exam layouts. Neither the 3,092 groups nor the 110,347 unplaced teaching occurrences generate a production lock.

### Contracts

Supply `finals.layouts` keyed to registry rooms with source and issue day. Use only documented eligible fixed desks in `rows`, excluding tablet arms. Use a known exam limit where available. An explicitly evidenced fixed-desk room without row counts can use half its normal capacity. Supply named PAC layouts together to include the activity area. The entire configured venue has one exclusive lock across its member IDs. Check `bookings` on any member before offering an athletics or ordinary reservation.

Use dated `finals.notices` to identify an exemption, cancellation, paper shared across sections, independent practical or a fixed sitting. A documented local sitting can link an otherwise remote section with no teaching patterns. The clock supplies the target term's exam interval. A different year regenerates the slot. Only an explicit emergency notice or replacement can use the final day. The default estimate groups lecture sections by course. A teaching Held With link alone does not establish a joint exam.

Read `exam(section, ordinal)` for a zero-based reservation index, venue, PAC section, site change and immutable booking. A negative, fractional or out-of-range ordinal has no block. The index is a place in a capacity reservation. It grants no access and identifies no physical chair. The verified flag requires both registry counts. Check `examConflicts()` for overlapping registrations and duplicate ordinal claims. City enrolment resolves fixed clashes. A split writer's itinerary follows just their block. A replacement or closure targets a physical reservation, so move all portions of a split paper together when changing its time.

### Interpreting the replay

The independent census compares every original class key, component, time, bounds and teaching date. The unavailable service must answer unknown at every boundary and one millisecond either side for all draft rooms. Separately, the exam stress test uses the real aggregate totals, all registry identities, controlled half-capacity classrooms, controlled PAC blocks and one explicit PHR 1008 fixture. It excludes unplaced teaching and never publishes those permissions. A second list assembled through section reads checks every room, interval, seat range and paper. The replay rebuilds in isolation and checks the same answers again. The performance replay uses the largest controlled term's earliest busiest boundary. Report full frames separately from the paired timetable cost. Emulated touch and heap samples on a shared machine cannot certify release devices.
