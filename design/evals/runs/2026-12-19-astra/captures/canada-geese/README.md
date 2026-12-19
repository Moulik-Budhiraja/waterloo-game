# Canada geese, milestone 1

The adult stands facing east on the Laurel Creek lawn. The six chase and wide PNGs show the same spot at 0.88, 0.98 and 1.06 m body length. Both WebMs show the middle size at rest. The detail view shows the chin patch and feet. The Blender render compares the middle size with the existing pedestrian.

Run `npm run build` and start the local game with `PORT=0 npm start`. Append `?qa` to the printed loopback URL. Once campus opens, run this in the browser console.

```js
walk.waterloo.set({sky:'Clear', minute:600})
await walk.go(-235,-35,0,.26)
await walk.geese.adult(.2)
```

Use .19999 for small or .8 for large. The optional second draw selects frayed tips at .75 and above. Run `walk.geese.stop()` to remove the bird.

For [check 1](../../specs/canada-geese.md), run `node tools/things/canada-geese/check.mjs SCRATCH OUTPUT` with an existing scratch directory and a capture directory. Each size and camera gets two fresh runs of 480 steps at 60 Hz with seed 731, clear skies and Toronto time fixed at 10 am on April 21, 2026. The script rejects wet support and checks all 12 sole points against the terrain. The largest absolute error was 5 mm.

## Interfaces

The shared bird skeleton, material library, feature registration and standard render rig are unavailable. This fixture uses a local skeleton, one packed 2048² texture, local QA setup and render hooks, and the game's height and water queries. The Blender scale comparison uses local lighting. I compared the plumage and profile with [Cornell's side view](https://cdn.download.ams.birds.cornell.edu/api/v2/asset/59953191/900). Population and movement start in later milestones.
