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
