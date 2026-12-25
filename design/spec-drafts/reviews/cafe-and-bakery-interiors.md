The spec is corrected and the checker passed ("Spec ready: 4 milestones"). It is 9,307 words. I traced everything in code only; nothing was run or seen in the game.

File: `design\specs\cafe-and-bakery-interiors.md`. Proof paths below are under `src`.

**Serious**
- Probing for optional services would throw, and a missing required one stops the whole host: `things\feature-modules\index.ts`.
- Unbuilt services were treated as usable. Milestone 1 now delivers the test rooms, check command and test doubles through the harness: `things\capture-harness\thing.ts`.
- Loaves cannot be registered as written. They need three new food families and models: `things\food-and-drink-items\index.ts`, `catalogue.ts`.
- The health café pose was inside a booth table; it is now (23.3, 47.3): `health-cafe.ts`.
- Visitors ignored the 43 or 26 body limit and the patron ID rules: `crowd.ts`.
- At Williams, 1.059 is a height, not a scale. Machine positions are recalculated: `foodrow.ts`.

**Medium**
- Missing espresso callers and size conflicts: `perimeter.ts`, `tea.ts`, `venues.ts`, `west-watson.ts`.
- Petro-Canada and Tim Hortons were listed as two places but are one: `city-retail-plan.ts`.
- Today the player pays and holds the item at the press; contact, cancel and put-back are new: `life.ts`.
- Armchair timings depend on an unbuilt service: `life.ts`.
- Teaching and exam days now come from the clock, and check 7 uses 15 October 2026: `things\game-clock\calendar.ts`.
- Moving a counter 1 mm loses its food: `things\food-and-drink-items\directory.ts`.
- Order calls and power cuts now match `design\specs\food-service-orders.md`.
- Millisecond checks are now in 1/60 s ticks: `things\capture-harness\thing.ts`.

**Low**
- `seed` input and output: `things\resident-model\index.ts`.
- Detail switches use the larger of width and height, with a 90% margin: `things\level-of-detail\policy.ts`.
- Damage profile names: `things\damage-model\parts.ts`.
- Also corrected: save rules, existing soft seats, the regression test list, a dated map snapshot for check 10, and budgets labelled as unmeasured.

**NEEDS A RUNNING GAME**
- Clear stances and views at poses C, B and H.
- New machines clearing the Williams cup rack, and grinder fit at both cafés.
- Walking distance from Williams to a teaching building (about 140 m in a straight line).
- Whether loaf grips and models pass their limits.
- Baseline frame time, and whether the chosen triangle, draw and 2 ms limits hold.
- How a full café looks when only 43 or 26 people can be bodies.
- Sound balance and detail-switch visibility.
