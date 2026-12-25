# Everyday motion library, milestone 3

25 December 2026. Technical measurements on the local Mac. Art approval remains pending.

## Reproduce

Use Node 24, Blender 5.3.1 and Chrome for Testing with Metal. Give each command a fresh output directory outside the source tree.

```sh
t=tools/things/everyday-motion-library
node "$t/motion.mjs" audit --family all --out ../audit
node "$t/court.mjs" --case 5 --out ../batch
node "$t/court.mjs" --case 6 --out ../stream
node "$t/court.mjs" --case 7 --out ../cost
node --experimental-transform-types --test src/things/everyday-motion-library/*.test.mjs src/things/character-animation/*.test.mjs tools/things/asset-pipeline/{catalogue,pipeline}.test.mjs tests/resident-model.test.mjs
npm run check
```

## Adoption

Register the checked family when needed. Collect simultaneous requests before calling selectBatch. Results follow canonical ID then token order. Use selectMotion for a single request. Supply the stable ID, optional partnerId in role order, months and shoulder width and height in metres. An owner may restrict age cells with disjoint half-open ages ranges. Reserve a single allocation for both roles. Pass its key and revision to prepareMotion, or use prepareRoles with the corresponding reply. On refusal or abandonment release the allocation and unused leases. The allocation signal belongs to the logical activity, separate from the signal for a streamed display.

Only opt into freePhase and ongoing together for a continuing ambient cycle without discrete effects. Allow variableRate independently. For fixed contacts leave both off. Use locked when even the preparation is constrained. Pass allocation to startMotion on the primary owner. The layer samples on the owner's original clock. Wrist targets and marker times use the same transformed phase. Owner events remain the only source of effects. Regular stop frees the slot.

For streaming, saveMotion before stopMotion with cause stream. Keep the allocation in the activity and update elapsed using active simulation time. Supply a new lease, the same allocation and rebind true on the replacement owner to restoreMotion. The new binding generation may differ. Actor ID, seed, token, body revision, target identity and performance still have to agree. Release the reservation if the owner disappears. Any unsupported change needs a fresh request. No city activity is automatically enrolled.

## Evidence

The typing observation is the [20 fps recording](https://media1.tenor.com/m/XykzLHBZW9YAAAAC/the-sims.gif). The digest matched the recipe. Frames 0, 4 and 8 show one wrist descending and returning while the opposite wrist moves independently. The QA student stands at virtual keys, with inferred wrist depth and offsets. The backpack obscures the hands from chase. The side view exposes both hands.

The first cycle defines the published review digest. A second continuous cycle verifies fit again without extending stored bounds with floating point roundoff. Ten legacy bodies share the same bytes at L1. Nora and the student use the full fallback. No reduced motion data or geometry is selected. The court checks resolved pixels against a hidden-subject background. The detached matrix checks all registered tracks and skins numerically. The projected 20 mm clearance test still rejects the student, runner, server and inferred student builds for the back targets. Those refusals are intentional. The closer hand probes do not establish a successful wrap.
