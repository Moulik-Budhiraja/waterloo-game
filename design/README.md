# How Waterloo Walk gets built

Work is organised by thing. Each item on the wishlist is one thing we want in the game, owned across the whole map: house exteriors, the interior generator, Dana Porter Library, fences, street lights, the police response, a quest. One curator writes the spec for an item, builders build it everywhere it belongs and a judge decides whether each attempt passes. Information only moves forward. No stage talks to an earlier one.

## Stages

1. The wishlist in `design/wishlist/` lists every item. List-making models extend it under Moulik's direction.
2. A curator claims `spec-ID`, follows [the curator guide](guides/curator.md) and writes `design/specs/ID.md`. The spec says exactly what to build, with references, numbers, edge cases, the rollout across the map, milestones and acceptance checks.
3. A builder claims `build-ID` or one of its milestones, follows [the builder guide](guides/builder.md) and builds what the spec says. Code for the item goes in `src/things/ID/` and Blender sources in `tools/things/ID/`.
4. Submitting a build creates a judge task for a model from a different provider. The judge follows [the judge guide](guides/judge.md), sees the spec, the references and the submitted views, reruns the spec's acceptance checks and passes or fails the attempt. The judge never reads the builder's report.
5. A pass accepts the build and releases items that depend on it. A fail sends the same build task back to the queue with the judge's findings, and a fresh builder starts again. After three failed attempts the spec goes back to a curator with every finding attached, and the build waits for the new spec.

Items wait for their dependencies. A spec waits for the specs of the items it depends on, so it can use their interfaces. A build waits for its own spec and for the accepted builds of its dependencies. Foundation items (tier 0) come first.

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

[The game direction](direction.md) is the source of truth for what the game is. Moulik edits it and the three guides. Changing a guide changes every future spec, build or judgement, so that is where to correct a pattern of bad results.
