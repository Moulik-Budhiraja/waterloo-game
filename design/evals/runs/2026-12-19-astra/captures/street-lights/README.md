# Hagey Boulevard, milestone 1

Open the local game with `?qa`. In the browser console run `walk.waterloo.set({minute:720,sky:'Clear'})` and `await walk.go(-605,-1024,-3.06,-.11)`. Turn slightly right to see the full shaft beside the player.

- **player.png and player.webm** show the tapered concrete pole and swept arm carrying the original head. The player looks right at one second and back at two.
- **wide.png and wide.webm** show where the shaft meets the grass. The camera moves two metres east while the player stands still.
- **side.png and night.png** show the opposite approach at noon and 10 pm. Use `await walk.go(-599,-997,.25,-.28)` and set the minute to 720 or 1320.

Run `node tools/things/street-lights/check.mjs http://127.0.0.1:PORT/` with the local server port to repeat both passes. At two seconds each pass requests the cell twice. One shaft, arm, head, light and barrier remain. The base is at 17.0224 m. A walker with a 0.29 m radius stops at the centre and clears both sides at 0.60 m.

## Interfaces

The December street plan supplies the foot and bearing. The concrete type and splash wear are the test assumptions. This one fixed support uses the outdoor collision grid and the existing light grid. Utility poles stay with the current power network. Instancing, damage and saved state come in later milestones.

The approved comparison rig is unavailable. I compared the bands, exposed tip and curve with [Waterloo’s photo](https://www.waterloo.ca/media/l11hfgf4/cobra-streetlight-1.jpg) at matching scale in daylight and at night. Art approval is outstanding.
