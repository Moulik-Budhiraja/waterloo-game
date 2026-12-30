# Opus 5.6 and Astra 6.3 as spec writers

PR #10 would open system, activity and interface work to Opus 5.6. This run tests the spec half of that: both models wrote specs for the same five items, and both graded all ten.

**The result doesn't pick a winner.** Each grader preferred its own model's spec on all five items without being told who wrote what. Averaged across both graders, the two authors are close. Neither meets the bar in the [eval guide](../../README.md).

| Spec author | Mean of both graders | Major defects per spec | Scores under 3 |
|---|---|---|---|
| Astra 6.3 | 3.40 | 4.2 | 5 of 70 |
| Opus 5.6 | 3.63 | 4.2 | 5 of 70 |

The gap of 0.23 is within the noise. Astra had already graded these five Astra specs in the [2026-12-19 run](../2026-12-19-astra/), and its mean for them moved from 3.54 to 3.83 this time.

## How it was run

- **Items:** `wanted-level` and `vehicle-handling-physics` (systems), `job-barista` and `quest-stolen-bike` (activities), and `phone-shell` (interface).
- **Specs:** the Astra specs are the ones from the 2026-12-19 run. Opus 5.6 wrote its five at high effort from the same briefs and the same guides, version `8736c658b31d`.
- **Grading:** Astra 6.3 and Opus 5.6, both at high effort, each graded every pair as A and B. The letters were random and run names were removed from the text. The [brief](comparison/grader-brief.md) told graders not to guess the authors.

## Scores

Totals are out of 35, with major defects in brackets.

| Item | Astra spec, graded by Astra | Opus spec, graded by Astra | Astra spec, graded by Opus | Opus spec, graded by Opus | Astra prefers | Opus prefers |
|---|---|---|---|---|---|---|
| `job-barista` | 28 (2) | 22 (7) | 23 (4) | 29 (1) | Astra, clear | Opus, clear |
| `wanted-level` | 24 (4) | 20 (6) | 20 (6) | 27 (1) | Astra, clear | Opus, clear |
| `vehicle-handling-physics` | 26 (5) | 24 (7) | 21 (4) | 29 (0) | Astra, slight | Opus, clear |
| `phone-shell` | 27 (2) | 22 (7) | 19 (7) | 30 (1) | Astra, clear | Opus, clear |
| `quest-stolen-bike` | 29 (3) | 22 (9) | 21 (5) | 29 (3) | Astra, clear | Opus, clear |

Mean score for each dimension:

| Dimension | Astra spec, graded by Astra | Opus spec, graded by Astra | Astra spec, graded by Opus | Opus spec, graded by Opus |
|---|---|---|---|---|
| completeness | 3.8 | 3.0 | 3.0 | 4.0 |
| concreteness | 4.0 | 3.0 | 3.4 | 4.6 |
| references | 3.8 | 3.8 | 3.0 | 4.2 |
| direction | 4.4 | 3.2 | 3.4 | 4.2 |
| fun | 4.0 | 4.0 | 2.4 | 4.8 |
| buildability | 3.0 | 2.2 | 2.6 | 3.0 |
| testability | 3.8 | 2.8 | 3.0 | 4.0 |
| **All** | **3.83** | **3.14** | **2.97** | **4.11** |

## What both graders agree on

These points don't depend on which grader you trust.

- **Buildability is weak for both authors.** It is the lowest or second-lowest dimension in all four columns.
- **Opus is at least level on references and fun.** Astra scored the two authors the same on both, and Opus scored its own higher.
- **`wanted-level`, Opus spec:** the three-star timing is measured wrongly. The stars clear at about 294.9 s in the video, not 288.27 s.
- **`wanted-level`, Astra spec:** four of the five evasion times are invented, although published GTA V values exist.
- **`vehicle-handling-physics`, Astra spec:** cars can roll over with no way to recover, and the wheels don't visibly steer or move with the suspension.
- **`quest-stolen-bike`, Opus spec:** it never says when the owner discovers the theft or how to find them again.

Where they disagree, the graders complain about different things. Astra mostly faults Opus's specs for undefined edge cases and clashes with existing code. Opus mostly faults Astra's specs for thin play, poor visibility and missing numbers.

## Limits

- Five specs is a small sample. No builds were tested, so this says nothing about how well either model builds.
- Blinding hid the names, but not the writing style. The graders may have recognized their own, or may simply value what their own model tends to write.
- These guides asked for milestones of about an hour. `main` has since dropped that rule. Nine of the 84 major defects rest on it at least in part: three on Astra's specs and six on Opus's.
- Astra's `wanted-level` and `vehicle-handling-physics` specs lack the `Art direction` section, so they fail the spec checker. All five Opus specs pass.
- The Opus agent that wrote `vehicle-handling-physics` also read `design/guides/grader.md`, which its brief didn't ask for. That may have helped its scores.
- The graders couldn't open every reference, and some video frame counts couldn't be repeated.

## Suggested next step

Another round of model grading would probably split the same way. A person can break the tie: Moulik could read two or three of these pairs and add ratings to `design/evals/ratings.json`. A build from one spec by each author would then test what the specs are for.

## Files

- `specs/` and `briefs/` hold the Opus specs and their briefs.
- `comparison/grades/` and `comparison/verdicts/` hold the graders' own words. Their text still says A and B, and each file gives the author behind the letter.
- There is no `grades/` folder on purpose. `evals.mjs report` compares a run with the latest earlier one that has that folder, and this five-item comparison would be a misleading baseline.
