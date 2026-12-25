The checker passed ("Spec ready: 6 milestones"). `design/specs/security-cameras.md` is 9,751 words. All 14 checks and 6 milestones remain. I edited only that file. Nothing was run in the game; geometry and light came from Node scripts.

**Serious**
- **Lamp rule:** ION lamps sit inside a box barrier made of four thin sides, so the draft's rule never worked. It now covers the box and the shader (`stations.ts`, `physics.ts`, `night-light-rendering/thing.ts`, `field.ts`).
- **Reports at save time:** a fine issued while the page closes can be lost. Reviews now finish only in an update, with a crash-safe order (`feature-modules`).
- **Rejected saves:** these are protected from overwriting, so cameras keep clips in memory only for that session (`save-state/store.ts`).
- **Test setup:** population, light and clock controls were assumed to exist. Milestone 1 now delivers them (`perception/thing.ts`, `game-clock/index.ts`).
- **Smashing cameras:** no throw in today's game can do it. Milestone 4 uses a test object (`connections.ts`, `product.ts`).

**Medium**
- One punch does not knock anyone down, and each hit is its own incident (`damage-model/body.ts`, `connections.ts`).
- Camera pitch signs were unstated and are opposite to the views (`senses.ts`).
- `swing` commits on every press; station shoves have no face; no action has clothing points (`actions.ts`).
- A crash the player did not cause leaves no clip (`connections.ts`).
- A fixed time of day stops reviews (`game-clock/live.ts`).
- Joule limits had no link to damage doses (`parts.ts`).
- The perception pose is 5 m from a terminal roof, so cameras will appear there after milestone 5 (`terminal-plan.ts`).
- Unknown kinds are now refused, and slow listeners no longer delay crimes.
- `save-state` and `night-light-rendering` were missing from the required features.
- 24 camera tests took a median of 1.3 to 2.6 ms in Node. The event limits are now 2 ms median and 4 ms at the 95th percentile, both chosen.

**Low**
- Mathematics 3 cameras are 7.0 m and 11.0 m inside the outline, not 8.6 m and 12.5 m (game outline data).
- `reputation-and-gossip` does not read crime receipts (`reputation-and-gossip/thing.ts`).
- The Hemlock lens offset is now stated, which gives the 8.018 m distance.
- The survey publishes no active camera rows (its manifest).

I did not re-verify the web sources or the inferred counts (672, 103).

**NEEDS A RUNNING GAME**
- Whether the pinned victim is hit at D, P, Q and H.
- Live lux at P and Q with every nearby lamp.
- Shade at each spot, including under the canopy.
- Camera pictures, sign legibility and detail changes.
- Frame time, draw calls, memory and event cost.
- Page-close and reload order in a browser.
