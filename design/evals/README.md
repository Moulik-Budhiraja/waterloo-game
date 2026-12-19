# Evals

The board runs one way and nothing on it grades work. Evals are where we measure whether the guides produce work that is good enough to trust, before the board runs and again after any guide changes.

## Cases

`cases.json` lists the sample items. They cover every kind of item and most domains, so a guide that does well on them is likely to do well on the rest of the wishlist. Each case says whether the eval also builds its first milestone, because builds cost far more than specs.

```json
{"item": "melee-punching", "build": true, "why": "Core feel mechanic the old pipeline got wrong."}
```

## Running an eval

1. Commit the guides you want to measure, then run `node tools/world/evals.mjs prepare NAME`. It creates `design/evals/runs/DATE-NAME/` with `run.json`, which records the guides version, and one curator brief per case in `briefs/`. Each brief is the board's own task text, pointed at the run folder.
2. Start one curator per brief at high effort. While the board's curator model is still being chosen, run the same cases once with Opus 5.5 and once with Astra 6.3, in two runs. Each curator writes `specs/ID.md` in the run folder.
3. Grade every spec with both Astra 6.3 and Opus 5.5 at high effort, following [the grader guide](../guides/grader.md). Each writes `grades/ID.spec.GRADER.json`, and the report averages the two so neither provider's preference for its own writing decides a comparison.
4. Run `node tools/world/evals.mjs builds RUN` to write builder briefs for the build cases. Build from whichever run's spec scored higher for that case. Start each builder in its own worktree on Astra 6.3 at medium effort, as the board does. Then grade each finished branch with Opus 5.5, which writes `grades/ID.build.json` and saves the images it used under `captures/ID/`.
5. Run `node tools/world/evals.mjs report RUN`. It writes `report.md` with the mean of each dimension, each case's mean and lowest score, the change since the previous run, agreement with Moulik's ratings and every major defect grouped by the guide that should prevent it.

No agent in a run sees another's output except the builder, who reads its spec, and the grader, who reads what it grades.

## Ratings

Moulik rates a sample of each run's outputs on the same dimensions. Ratings go in `ratings.json` as entries of the form `{"run": "...", "case": "...", "stage": "spec", "scores": {"fun": 2}, "note": "..."}`. He can rate a single dimension. The report counts a grader score as agreeing when it is within one point of his.

## The bar

The guides are ready for the board to run without review when every case averages at least 4, no score is below 3, Moulik has rated at least five outputs and the graders agree with him on at least 80% of the scores he rated. When a run misses the bar, change the guide named by the recurring major defects, using the rules the graders propose, and start a new run. Never fix the bar by editing one spec or build.

`node tools/world/evals.mjs check` validates the cases and every grade file.
