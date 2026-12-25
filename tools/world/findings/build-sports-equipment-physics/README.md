# Equipment session replay

Run from synchronized source with Node 24 and an external output folder.

```
node --test src/things/sports-equipment-physics/*.test.mjs
node --test --test-name-pattern="sports prompts|practice|goals receive shots" tests/park.test.mjs
node tools/things/sports-equipment-physics/field.mjs --case sessions --out ../equipment
```

The field runner writes JSON before checking thresholds. Case 8 uses the live pitch and SLC, the actual physics and animation services and a simulated activity owner. The owner provides the saved physics snapshot alongside the sports checkpoint. Its transfer counter has to advance on committed changes of possession. On restore supply the newest committed state, the same owner and object ID, the profile revision and an approved holder for a held item. Supplying a newer record to an old live registration cannot supersede it. Return that registration first. The owner keeps the visible mesh and must suspend its own pose writer in acquire and resume it in returnBody. The isolated consumer fixtures exercise the shared hooks. They do not start 52 matches.

Case 9 currently exits with the p95 assertion. In timing.json the first two rows are the specified comparison. The third is a diagnostic using the same 24 compound shapes and starting motion with default solver contacts, without sports forces, surface pairs or pose writers. The different rebounds and settling times mean the third row cannot be subtracted from either of the others. The slow batches include contact with the original terrain. All rows exclude grid setup. No fixture is simplified for performance. The wide comparisons include a separate render with equipment hidden to reject empty images.
