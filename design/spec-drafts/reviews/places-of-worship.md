I corrected the draft in place at `design\specs\places-of-worship.md`. The checker passes ("Spec ready: 8 milestones") at 8,992 words, with all 15 checks and 8 milestones kept. Everything was traced in code; nothing was run.

**Serious**
- The harness rejects every site's review pose as outside the playable circle. Added a shifted review stage at (−780, −400): `capture-harness/browser.mjs`, `geo.ts`.
- Holy Saviour's yaw faced away from the church; now −2.2614. Mecca now has separate object and player angles: `physics.ts`.
- `city.mjs` hard-codes worship hours and phase, so ledger edits alone cannot fix them.
- A temporary service needs two bindings, or `status` stays closed: `landmark-register/operations.ts`.
- A missing dependency or `setup` error stops every feature: `feature-modules/index.ts`.
- The texture budget assumes compressed maps, but the asset loader has no KTX2 support. Milestone 2 now adds it.
- Church-sized doors are not in stock: `exterior-door-family/fit.ts`.
- No hook hides First Baptist's block; milestone 4 now delivers one: `buildings.ts`.

**Medium**
- The severe view exceeds the phone's spare draws by one. The phone target is now 202 draws and 494,000 triangles: `performance-budget.md`.
- The detail comparison limit is 1 of 255, not 2: `level-of-detail.md`.
- Photograph-based doors are allowed 0.25 m, not 0.10 m: `landmark-interior-standard.md`.
- Without a room light map, residents see nothing indoors: `perception`.
- No shared save record exists; three services save separately, and register attachments are not saved.
- No sign owner covers congregation names: `sign-face-generator/owners.ts`.
- Unbuilt items and services are now labelled as such.

**Low**
- St. Columba has no map icon to remove: `campus.ts`.
- Conrad Grebel's stained glass has no test: `west-grebel-skin.ts`.
- There are no stone or slate parent finishes: `material-library`.
- The register has no `unknown` schedule: `landmark-register/hours.ts`.

**NEEDS A RUNNING GAME**
- Ground height and flatness at the review origin, and the stage height.
- Whether the stage hides and restores ground, trees, buildings and walls cleanly.
- Framing and obstruction of the normal, wide, rear and inside views.
- Real triangle, draw and texture totals on laptop and phone, and the 4 ms room step.
- Compressed-texture support on target phones.
- Detail-level pixel differences and the approach from 160 m.
- Door walk-through, closing-time exit, and pane state after a reload.
