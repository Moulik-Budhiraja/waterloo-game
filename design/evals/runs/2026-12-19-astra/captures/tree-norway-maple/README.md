# Bare Norway maple at 267 Lester Street

[Milestone 1](../../specs/tree-norway-maple.md) uses the measured 61 cm tree. The other numbers are forced trunk diameters in centimetres. Each player PNG shows the base beside the sidewalk. Each wide PNG shows the forks from above. Each four-second WebM starts in Chase and moves the recording camera west for the last two seconds. The rig PNG shows the campus bench and unpruned trees at 3, 14, 41, 61 and 90 cm from left to right.

Run `npm run build` and `PORT=0 npm start`. Open the printed localhost URL with `?qa` appended. Once the game loads, run this in the console.

```js
walk.freeze()
walk.waterloo.set({sky:'Clear',minute:720})
await walk.go(529.83,-511.16,0,-.12)
await walk.maple(61)
walk.render()
```

Change the diameter and repeat the last two lines to switch sizes. Reload to restore the generic tree. For the July 15 replay run `node tools/things/tree-norway-maple/capture.mjs SCRATCH OUTPUT` with Chrome and FFmpeg available. The test uses 60 simulation steps and 30 recorded frames per second.

## Interfaces

The QA adapter replaces one Woods instance and updates its existing solid stem. It assumes the surviving Lester survey point, seed 24, intact wood and zero seasonal shift. The other trees keep their original draw sequence. The 61 cm stem measures 0.61 m across at 1.30 m. Its ten limbs start at 3 m. The 3 cm stem keeps a solid radius of 0.085 m and lets the camera arm pass.

I compared the spread with the [spring aerial](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537550,4813612,537590,4813652&bboxSR=26917&imageSR=26917&size=480,480&format=jpg&f=image&layers=show:44) and the branching with [Morton's Norway maple](https://mortonarb.org/plant-and-protect/trees-and-plants/norway-maple/).

Deviations: The shared framework and standard rig are unavailable. The preview uses a local adapter and a Blender scale comparison with the campus bench. It uses the broad curve's 14 m span. The surveyed 13 × 12 m override belongs to the inventory milestone.
