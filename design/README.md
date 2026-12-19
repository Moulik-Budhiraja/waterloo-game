# How Waterloo Walk gets built

Work is organised by thing. Each item on the wishlist is one thing we want in the game, owned across the whole map: house exteriors, the interior generator, Dana Porter Library, fences, street lights, the police response, a quest. A curator writes the spec for an item and builders build it everywhere it belongs. The board runs this one way. Nothing grades or sends back work while it runs, and a submitted build is final. Quality comes from evals of the guides, run before and outside the board.

## Stages

1. The wishlist in `design/wishlist/` lists every item. List-making models follow [the lister guide](guides/lister.md) and extend it under Moulik's direction.
2. A curator claims `spec-ID`, follows [the curator guide](guides/curator.md) and writes `design/specs/ID.md`. The spec says exactly what to build, with references, numbers, edge cases, the rollout across the map, milestones and acceptance checks.
3. A builder claims `build-ID` or one of its milestones, follows [the builder guide](guides/builder.md), builds what the spec says, runs the spec's acceptance checks itself and submits. Code for the item goes in `src/things/ID/` and Blender sources in `tools/things/ID/`. The submission goes straight into the shared game and releases the next milestone and the items that depend on it.

Items wait for their dependencies. A spec waits for the specs of the items it depends on, so it can use their interfaces. A build waits for its own spec and for the finished builds of its dependencies. Foundation items (tier 0) come first. A builder that finds a dependency missing or broken submits `Blocked`, which holds everything that depends on that build until a maintainer looks at it.

## Evals

Evals decide whether the guides are good enough to let the board run. An eval run gives a fixed set of sample items in `design/evals/cases.json` to curators and builders exactly as the board would, then a grader from the other model provider scores each spec and build with [the grader guide](guides/grader.md). Moulik rates a sample of the same outputs, and the report shows where the graders agree with him. A pattern of low scores is fixed by changing a guide, never by correcting one item. See [the eval guide](evals/README.md).

## Wishlist items

Each file in `design/wishlist/` is a JSON array of items. IDs are unique across all files.

```json
{
  "id": "street-lights",
  "title": "Street lights",
  "kind": "asset",
  "basis": "place",
  "tier": 1,
  "deps": ["feature-modules", "asset-pipeline", "placement-data"],
  "want": "Every street light in the city, with the right pole, head and spacing for each street type, and working light at night.",
  "refs": []
}
```

- `kind`: `asset` for a family of physical things placed across the map, `landmark` for one specific real place, `system` for simulation logic, `mechanic` for something the player does, `activity` for a quest, job, event or resident routine, `ui` for an interface and `tech` for engine and tooling work.
- `basis`: `place` when the real Waterloo is the reference, `feel` when reference games are, `both` when the item needs each.
- `tier`: 0 for foundations, then 1 to 3. An item's dependencies have the same or a lower tier.
- `want`: one to three sentences on what should exist and why the player cares. The curator turns this into the spec.

The host script `node tools/world/wishlist.mjs` checks the files, adds board tasks for new items in tier order, keeps a bounded number of items open at once and adds milestone tasks after a spec is accepted. `node tools/world/wishlist.mjs --check` validates the files without contacting the board.

## Direction

[The game direction](direction.md) is the source of truth for what the game is. Moulik edits it and the guides. Changing a guide changes every future list, spec and build, so that is where to correct a pattern of bad results, and an eval run checks the change.
