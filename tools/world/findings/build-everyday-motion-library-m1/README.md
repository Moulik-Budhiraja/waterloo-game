# Typing on the shared rig, 25 December 2026

Run from the project root with Node 24 and Blender 5.3.1. Each output path must be fresh and outside source. Supply a different directory for each retry. The court uses the standard private game build with Chrome for Testing and a local ephemeral port.

```sh
t=tools/things/everyday-motion-library
s=src/things/everyday-motion-library
key=everyday-motion-library/typing/adult-regular-a/solo
node "$t/motion.mjs" build --family typing --out ../build
node "$t/motion.mjs" check --family typing --out ../checked
node "$t/motion.mjs" replay --from ../checked/record.json --out ../rechecked
node "$t/motion.mjs" audit --family all --out ../audit
node "$t/motion.mjs" compare --clip "$key" --against "$key" --out ../cycles
node "$t/sheets.mjs" ../sheets
node --experimental-transform-types --test "$s/motion.test.mjs"
node "$t/court.mjs" --case 1 --out ../loop
node "$t/court.mjs" --case 2 --out ../bodies
```

Use `check --publish` to install a complete checked revision. The manifest holds the index, source hierarchy, motion extension, three level records and per-body review digests. The loader fetches only level zero. A change to recipe or export requires a higher revision. The Blender script bakes quaternion actions then writes a deterministic glTF binary with only joint nodes and animation tracks. The generic catalogue recognizes these motion files. Run the motion checker for their decoded samples and offline rebuilds.

## Adoption

Fetch the family manifest explicitly and pass it to registerFamily. Use selectMotion with the owner's age in months, measured height, width and assigned slot. Take a lease through prepareMotion. Pass the bound body, active clock, ready stance, owner permission, revision, abort signal, two swept targets and the owner's normal pose callback to startMotion. Call updateMotion once per owner step. It can ask the owner to pose at intermediate markers during a stall. Only the owner can authorize a text change. A held keyboard, desk, sitting transition and gaze remain with their existing owners. Release rejected leases and stop any accepted session on interruption. The court's station, inferred shoulders and mock sweep are for isolated QA only.

## Evidence and limits

The [reference loop](https://media1.tenor.com/m/XykzLHBZW9YAAAAC/the-sims.gif) runs at 20 frames per second. Frames 0, 4 and 8 give the return time. The wrist offsets and opposing phase are inferred. The single-piece hands lack individual finger articulation. The court uses virtual fingertip sockets over an invisible station. The side view exposes the hands hidden by the backpack in chase.

The detached run covers 12 real skins and one inferred descriptor per performance, with 41 baked times plus off-grid review samples. The bounds describe the sweep of joint origins. Frame checks exercise fit, joint order and loop closure. They cannot certify every triangle of clothing against every other triangle. The studio comparison uses the standard lights, floor and CPU settings with Blender's helper bone shapes excluded from framing. The complete descriptor sheets use a compact WebGL diagnostic view with rows for inferred front, student front, inferred side and student side. No art approval is implied.
