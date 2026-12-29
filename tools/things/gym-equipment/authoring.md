# Gym station models

## Board status

As of 26 December 2026, `build-gym-equipment-m1` is Blocked and needs a maintainer to reopen it. Contributors cannot claim it until then.

Reuse the eight GLBs in `public/assets/things/gym-equipment/` instead of remodelling them. They do not complete the milestone. The kettlebell, mat and punching bag are not on `main`.

The previous worker reported 11 GLBs and working station interactions in `gym-equipment-repair.tar.gz`, stored beside that run's source. Recover it before starting and compare its models with these. Its report lists full contact and collision checks, an animated resident competing for equipment, belt and cable motion, sound, wear, damage and save coverage as unfinished.

Save the board notes and both demo images before reopening because the reset clears them. A maintainer can then run:

```sh
echo "Reuse the 8 GLBs on main. Recover gym-equipment-repair.tar.gz. See the board status in tools/things/gym-equipment/authoring.md for remaining work." | npm run -s world -- review build-gym-equipment-m1 Pending
```

These are local rest-pose assets, not a replacement for the live room builders in `src/fitness.ts`. Rebuild and check all eight from the repository root:

```sh
blender -b --factory-startup --python-exit-code 1 --python tools/things/gym-equipment/build.py -- treadmill elliptical bike rower power-rack bench dumbbell-rack cable-machine
node --test tools/things/gym-equipment/models.test.mjs
```

The tests load each GLB in Three.js and check its size, support height, triangles, material opacity and contact sockets. Named parts are rigid groups, with `socket__` markers parented to them. The models do not include animation, inventory, collision or runtime batching.

Each file in `models/` defines `build(g)`. All lengths and points are in **game millimetres** (X right, Y up, Z toward arrival). Set the origin on the floor under the centre of the spec box. Use positive dimensions. `build.py` supplies the following Blender helpers, converts to metres, collects rigid parts, and exports a GLB. The default part is `frame`; use meaningful separate parts with pivots for moving pieces, not one node per bolt. All helper methods use positional arguments as shown:

```python
g.part('belt', (0, 250, 0))  # select named rigid group with absolute rest pivot; g.part('frame') returns to static frame
g.box((x,y,z), (width,height,depth), 'pad', bevel=0) # axis aligned, optional 1-segment bevel in mm
g.rod((x1,y1,z1), (x2,y2,z2), radius, 'steel', sides=10) # capped cylinder between endpoints
g.beam((x1,y1,z1), (x2,y2,z2), width, thickness, 'frame', bevel=0) # rectangular; width along projected X, or Z if parallel to X
g.mesh([(x,y,z), ...], [(0,1,2), ...], 'yellow') # custom faces with outward winding in game coordinates
g.socket('left-grip', (x,y,z)) # attach named contact point to current part, position in absolute game mm
```

Materials: `frame` #181c1e, `pad` #27282a, `rubber` #101214, `yellow` #e2aa14, `grey` #484f56, `blue` #4382a0, `steel` #a4adb3, `chrome` #d7dfe1, `maple` #c7945b, `screen` #0c1720, `red` #bf352b, `white` #e3e6de. No external textures. Keep the whole station under 6000 triangles including children. Each box costs 12 triangles, bevelled 44; rod 4 × sides − 4. No coincident faces, floating hardware or below-floor geometry. Model the rest state, not animation or game logic. See `design/specs/gym-equipment.md` for proportions and touch points.

From the repository root: `blender -b --factory-startup -t 1 --python-exit-code 1 --python tools/things/gym-equipment/build.py -- NAME`. Target: `public/assets/things/gym-equipment/NAME.glb`. Add `--preview DIR` to save inspection renders outside the source tree. Blender 5.3.1, Cycles CPU. No game registration or board submission is performed by these commands.
