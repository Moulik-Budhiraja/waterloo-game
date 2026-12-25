The checker passed ("Spec ready: 6 milestones"). The spec is 9,982 words, with all 13 checks and 6 milestones kept. Nothing was run in the game.

Edited: `design\specs\material-impact-sounds.md`. Proof paths are under `src\` unless noted; P is `things\physics-and-ragdoll\`.

**Serious**
- Lab reset replaces the physics service, so listeners must rebind: `P\lab.ts`
- Owner-only grouping split one body and merged fixtures; walking feet would have sounded: `P\anatomy.ts`, `P\lab.ts`
- A car is one box with material `road` and no hood; added zones, rewrote check 8: `P\cars.ts`, `things\damage-model\world.ts`
- No control drops a phone; check 6 now uses a new QA control: `things\held-props-and-grips\impact.ts`, `flight.ts`
- Thrown food already uses the solver, so reporting it would double hits: `connections.ts`
- One failed setup stops every feature, so "missing dependency" fallbacks were impossible: `things\feature-modules\index.ts`
- Radius and caption are fixed at registration, so each hit needs its own handle: `things\audio-system\index.ts`

**Medium**
- `settled` has no height; it now comes from two poses: `things\held-props-and-grips\index.ts`
- `select` rejects single loops and needs admission wiring; a full pool rejects: `things\sound-asset-pipeline\variations.ts`, `index.ts`
- Recordings cannot play while the manifest is `pending` (checks 9 and 10): `tools\things\sound-asset-pipeline\catalogue.mjs`
- Driven bodies missed scrape detection; check 5 rewritten: `P\service.ts`, `P\body.ts`
- Impact events carry no ground code; lookup added: `P\world.ts`
- Check 1 needed a registered material for its rebound: `P\impulses.ts`
- Check 7's box left its slab, and check 4 could not test repeats; both recomputed from the spec's own rules
- Unbuilt dependants were treated as callable: no code in `things\`

**Low**
- `npm test` omits the physics tests: `package.json`
- Captions use `textKey`: `things\audio-system\index.ts`
- Wheels send no contacts: `P\wheels.ts`
- Unmeasured costs are now labelled

**NEEDS A RUNNING GAME**
- Whether the chosen car zones match the drawn hood, windscreen and roof
- Phone fall height, and any blocked path, at F and S
- Contact sequences of the dropped body and kicked box
- Cost of `states()`, slide and roll reports, and synthesis
- How the synthesised sounds, trims and cutoffs sound
- Whether suppressing the landing tone prevents doubled sounds
- Framing of the saved views
