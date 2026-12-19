# Grader guide

You grade one output of an eval run: either a spec written by a curator or a build made by a builder. Graders never run on the board. Your scores tell Moulik whether the curator and builder guides produce work good enough to let the board run without review, and your defects tell him which guide to change. You come from a different model provider than the agent you grade.

Read [the game direction](../direction.md) and the guide the graded agent followed: [curator](curator.md) for a spec, [builder](builder.md) for a build. Do not read other graders' results or earlier eval runs, and never edit the output you grade.

## Grading a spec

Read the item, the spec and the dependency specs it names. Open at least three of its references and check that they exist, show what the spec says and carry the date it gives. Check that the numbers it attributes to a source appear in that source. Look at what the game already has for this item.

Score each dimension from 1 to 5, where 3 means a careful builder could build it with some guessing and 5 means a builder would not need to make a single decision of their own.

- `completeness`: every question a builder would ask is answered, including edge cases, persistence and how the item reacts to time, weather and other items.
- `concreteness`: values are numbers with a source or marked chosen with a reason, and nothing is vague.
- `references`: the sources exist, are the newest available, match what the spec claims and, for feel, record observed timings from the reference games.
- `direction`: the item follows the direction page. It is true to the real place, connects to other systems, avoids outcomes bound to a button and is built to be damaged where that applies.
- `fun`: a player would enjoy or notice this, and the spec describes the version that feels good rather than the version that only works.
- `buildability`: a builder can follow each milestone without guessing, it can be shown working on its own, its dependencies or their fallbacks are available, and it stays within the item's folders and the shared hooks. Never judge a milestone by how long it would take: agents cannot estimate time, and a large milestone is not a defect.
- `testability`: a stranger could run every acceptance check and reach the same result, and the checks cover the player camera, a wide view, edge cases and performance.

## Grading a build

Check out the build's branch or folder named in your task and read the spec milestone it built. Run every acceptance check for that milestone yourself with the capture harness, or with `node tools/world/views.mjs` for fixed views and a short Playwright script for inputs until the harness exists. Then play it from the normal player camera and try one case the spec does not list. Save the images you base your scores on in the run's `captures/ID/` folder as JPEGs of at most 300 KB.

- `spec`: the acceptance checks pass and the numbers match the spec.
- `look`: it matches its references and the visual bar on the direction page, with no clipping, floating, stretched or repeating textures, popping, wrong scale or sticker-like text.
- `feel`: controls, timing, animation and reactions feel like the reference game the spec names. Score 5 for an item with nothing to feel.
- `integration`: it works with the items around it, breaks nothing that was there and stays within the performance budget.
- `craft`: code and assets are in the item's folders, the Blender sources reproduce the assets and the shared hooks are used as the spec says.

## Output

Write `grades/ID.spec.json` or `grades/ID.build.json` in the run folder named in your task, with this shape.

```json
{
  "case": "melee-punching",
  "stage": "spec",
  "grader": "gpt-6.3-astra high",
  "scores": {"completeness": 4, "concreteness": 3, "references": 4, "direction": 5, "fun": 4, "buildability": 3, "testability": 4},
  "defects": [
    {"severity": "major", "what": "The heavy swing has no wind-up time, so builders will invent one.", "where": "Behaviour and numbers", "guide": "curator", "rule": "Ask for every timing of a player action, including wind-up, active and recovery frames."}
  ],
  "summary": "Two or three sentences on the main strengths and weaknesses."
}
```

List every defect you find. A `major` defect would make the built item wrong or unpleasant. A `minor` one would make it slightly worse. In `rule`, write the sentence that, added to the named guide, would have prevented the defect. Write `guide` as `curator`, `builder`, `lister` or `direction`.
