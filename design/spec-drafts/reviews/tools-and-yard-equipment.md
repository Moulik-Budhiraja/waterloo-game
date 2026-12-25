The checker passed ("Spec ready: 8 milestones"). The spec is 9,994 words. To stay under the limit I cut the Coverage table, one snow bylaw source and some repeated prose. All 27 checks remain. Everything was traced in code, not run.

File: `design\specs\tools-and-yard-equipment.md`

**Serious**
- The usual load plus the extension ladder exceeds the carry limit (`inventory-and-ownership/graph.ts`).
- Left click could not start a taken tool or pushed machine (`inventory-and-ownership/index.ts`, `interaction-arbitration/thing.ts`).
- Pushing through Inventory's `control` slot conflicted with Grips (`held-props-and-grips/index.ts`).
- Inventory cannot store fuel, charge or edge (`graph.ts`).
- Walking is 1.93 m/s today, not 1.4 (`player-controller/drive.ts`).
- Pinned snow draws nothing under a clear sky (`surface-weather-layer/winter.ts`). Unmeasured depth stops at 50 mm (`environment-state/index.ts`).
- The games-room stage does not exist, so its checks moved outdoors (`storage-and-shelving-home.md`).
- Nobody reacts to a stolen mower, and gossip cannot carry it (`reputation-and-gossip/index.ts`).
- Setup errors stop every feature (`feature-modules/index.ts`).

**Medium**
- Four yards mow and the fifth washes a car (`yard-life.ts`).
- Yard Y's player stood 1.4 m from a house, with its corner behind the camera, so I moved it (`campus.json`).
- The street case exceeds the first performance allowance (`performance-budget.md`).
- Small models cannot use a 1,024 atlas (`asset-pipeline/index.ts`).
- Detail switches by projected pixels (`level-of-detail/policy.ts`), and the camera is 56°, not 55° (`camera.ts`).
- The household draw's key names were missing. I recovered them, and the ones I re-ran reproduce the published counts (`population.json`).
- A second trimmer hit leaves a resident critical (`damage-model/body.ts`).
- Machine noise needs an explicit range (`perception/senses.ts`).
- The ride-on check depended on the unbuilt vehicle framework. It now has a test adapter.

**Low**
- The wheelbarrow tray was wider than the wheelbarrow (draft's own table).
- A pipeline file, `compatibility.json`, was missing from the list.

**NEEDS A RUNNING GAME**
- Whether Yard Y, Bench B and both wide cameras have clear views, including tree crowns and ground slope.
- Whether hands fit the shovel and stroller profiles on tools and mower bars.
- How ladder turning, set-down, 0.25 m hand release and the 15° slope feel.
- The cost of Inventory commits, all kits and the street case.
- Whether detail changes stay invisible at 6.09 m and 24.37 m.
