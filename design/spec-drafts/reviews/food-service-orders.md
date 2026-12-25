The checker passed ("Spec ready: 6 milestones"). The spec is 9,997 words. Everything was traced in code or by building the rooms in Node. The game was not run.

Edited file: `design\specs\food-service-orders.md`. Proof paths below are under `src\`.

**Serious**
- Zero-cost collection would be refused, and swapped food needs its own product and point: `things\food-and-drink-items\journal.ts`.
- `contact` cannot hand over food from the pass, and collecting restarted its freshness: `journal.ts`.
- Counters offer nothing while food is held, and seated players get only eating or `Stand up`. I added hooks: `life.ts`.
- The ledger has no refund, transfer or escrow, and party `food-counter` links to older receipts: `city-state.ts`.
- Unwitnessed walk-outs charge nothing, and one debt could not be settled alone: `city-state.ts`.
- Returning wrong food had no working call: `journal.ts`, `city-state.ts`.
- A setup error stops the whole map, and a pinned clock stops kitchens: feature host, `things\game-clock\live.ts`.

**Medium**
- The `press` gesture stops walking: `life.ts`.
- No staff voice exists. Calls are now a tone with a caption: `things\audio-system\graph.ts`.
- The 12.5 m hearing test could not fit inside Now Tea, so it moved to Lazeez: room geometry.
- The ginger ale is 4.86 m from Pose M. I added Pose B: room geometry.
- Checks now use harness `when` and `seed`, reset fixtures after reload, and time performance outside the harness: `things\capture-harness\browser.mjs`.
- Milestones now say which counters adopt orders when, so none becomes unreachable.
- Checks now have controls for cash, witnesses, servers, portions and failures.

**Low**
- Resident-model IDs are text, and the default crew has no IDs: `things\resident-model`.
- `counterLabel`, private `onShift()` and `order:true` price behaviour: `life.ts`, `connections.ts`, `main.ts`.
- Unbuilt services are now labelled as such, and missing requirements were added: `things\`.
- Listeners are queued, and unknown kinds are refused (design additions).
- Late orders can be cancelled during preparation; the state table contradicted this.
- Reference text and reasons were shortened to fit the limit.

**NEEDS A RUNNING GAME**
- All six poses, the wide camera views, and whether furniture or people block them.
- How prompts, the choice panel and captions look.
- Whether the tone is audible at 11.5 m through real walls.
- The new seated and full-hands offers, once the hooks exist.
- The chosen 50 ms, 100 ms and 512 KB limits, and unchanged draw calls and triangles.
