# Inspection candidates

Run from the checkout root with Node 24, Blender 5.3.1 on PATH, Playwright
Chromium, curl and Poppler. Use a working DISPLAY with ANGLE GL/EGL. Choose a new absolute
output directory outside the checkout. No command authorizes a reference.

```sh
D=tools/things/art-reference-set
node "$D/build.mjs" "$OUT/rebuild"
node "$D/photos.mjs" "$OUT/photos"
node "$D/capture.mjs" "$OUT/game" "$OUT/photos"
node "$D/capture.mjs" "$OUT/replay" "$OUT/photos"
node "$D/replay.mjs" "$OUT/game" "$OUT/replay"
node "$D/turns.mjs" "$OUT/turns"
node "$D/review.mjs" packet "$OUT"
node "$D/review.mjs" validate "$OUT"
```

The build writes both exports and their inspection manifest under public.
A second build uses a fresh Blender process. Both detail variants are checked
as joined meshes against the full-detail pipeline ceiling. Reduced variants
retain material slots and omit the buried taper on pins. They are inspection
alternatives only. No runtime distance switch is registered. Part boxes
bound the authored vertices in game coordinates and are approximate. They
are never registered as gameplay obstacles.

Photos are downloaded only for local inspection. The source record uses
fractional left, top, width and height from the top left of the source or
the specified one-based PDF page. The sedan photograph is a 2022 Touring
from Wikimedia Commons, using the Canadian 2026 dimensional targets.
The GCJ comparison uses the manufacturer product plate. Its lighting study
shows the warm optic only, without a measured street distribution.

The inspection command bundles the probe into the temporary view build.
For a local staged view build, supply its dist directory as the third
argument to capture.mjs. Use only a temporary copy because the command
writes inspection.js and the six crops there. The QA request uses high
quality and a 1280 × 800 drawing buffer. It exercises the capture adapter
and the same renderer as the live court. At 3 m the rear sedan view targets
the rear axle so that the camera stays outside the body. Joined faces
sample the material library along their dominant plane in metres.
At each distant view the projected pixel extent sets the qualification
limit. The comparison also measures the same pose 1 mm closer and farther
and records the desktop and touch selection. These are inspection limits.

Game frames 0–3 are detail views, 4–7 are wide, 8–11 are distant and
12–15 are overhead. Each group starts at the front and advances in quarter
turns. Game camera positions, cost controls, recovery and per-pixel
differences are in the game directory. Cycles turns 00–23 rotate in 15°
increments. Frames 24 and 25 are orthographic measurement views. Pass a
single ID after the turns directory to rebuild just one family.

Open index.html beside packet.json. The models directory holds downloadable
copies of the checked GLBs. The court images include live actors and are
recorded separately from the six version digests. Validate authenticates
the saved packet against the current models, evidence and source inputs.
Keep the directory with the exact
source revision. A missing turn, changed source, malformed model or failed
pixel comparison prevents generating a new packet. Promotion is unavailable
until the separate decision milestone.
