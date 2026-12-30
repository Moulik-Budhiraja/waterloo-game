# First candidate review

Captured on 29 December 2026 against 94a53869 with Blender 5.3.1, Node 24
and Playwright Chromium on AMD Renoir via ANGLE GL/EGL. Reproduce with
[the inspection commands](../../../things/art-reference-set/README.md).
Open the generated index.html beside packet.json. It links the full and
reduced exports, photos with attribution, studio views, live court and
isolated game frames. All six entries await Moulik's decision.

| Candidate | Full triangles | Reduced | Colour draws | Named parts |
|---|---:|---:|---:|---:|
| Bench | 2064 | 1704 | 3 | 38 |
| Light | 1328 | 1296 | 4 | 24 |
| Stop | 5332 | 5308 | 4 | 15 |
| Bay | 6560 | 6512 | 6 | 422 |
| Sedan | 12796 | 12700 | 8 | 453 |
| Person | 7824 | 7776 | 6 | 92 |

At the Arts Quad the specified poses showed the painted path, both banks
of furniture and the Sit down prompt at 5.7115 m. The current array has
36 Arts entries plus four other seats. The current chase camera gives the
following east, up and south readings in metres.

| Pose | East | Up | South |
|---|---:|---:|---:|
| Close | 19.947 | 8.401 | 68.078 |
| Wide | 18.103 | 11.235 | 61.513 |
| Normal | 21.758 | 9.401 | 66.458 |

The ordinary court recorded zero reference requests. The empty scene
recorded zero draws and triangles. The two existing backed-seat meshes
gave 2 draws and 2558 triangles in all 16 control views. Each study used
6,991,040 compressed material bytes or 27,962,000 in forced RGBA8.
All 56 full/reduced 1280 × 800 pairs and 112 adjacent distance probes
had maximum channel delta zero. The held bench lost ownership to stop.
The missing photo, broken GLB and corrupt material upload each closed
without handles. Each retry succeeded. Closing restored the court pose
and prompt with zero owned allocations.

The 26 standard rig frames per family include two elevations. The glTF
importer now suppresses the hidden bone-display mesh, which had added a
one-metre radius helper to the adult bounds. The new measured adult height
is 1.760 m. The sedan length is 4.6944 m including grille relief.
The armature, backpack, bench gaps and feet, unlettered sign back, curtain
and window recess, lamp neck and wheel arches can be inspected in the
orbits. The 3 m rear car shot aims at the rear axle to avoid the cabin.

The GCJ product plate supplies the light comparison. Its warm cone is
an approximation at 2400 lm. The sedan uses a same-generation Touring
photograph with 2026 Canadian dimensional targets. The collision boxes
are conservative. The inspection versions simplify surface wear, cloth,
castings, vehicle panels and facial details. The material library uses
metric projection on joined faces. No production decisions or map
placements were created.

Two fresh browser sessions produced 112 identical decoded candidate
frames. The live crowd can vary independently. Compare the game and
replay directories with replay.mjs. The version digest for this capture
is `13677b31eb138a547c1bdac8dce0606fbf24640d93cbf361eeff7d40cf7726aa`.
