# Seyori Fen at University Shops Plaza

Build with `npm run build`, start with `PORT=0 npm start` and open the printed local address with `?qa` appended. Once the loading screen clears, run this in the browser console.

```js
walk.freeze()
walk.waterloo.set({minute:720, sky:'Clear'})
await walk.go(257.13,-229.24,3.83,0.20)
walk.city.state.data.keys.push('258.41/-228.21/1')
await walk.fen()
walk.step(0)
```

Run `walk.freeze(false)` to walk around or press E to enter. Reload to remove the model override.

I recorded the pearl 2024 Plain G at noon on Tuesday 6 October 2026 in a fresh game. Both clips start after the glass and body load. I repeated the request at two seconds and checked the same four contact points, one chassis shadow, one Fen and the unchanged neighbouring car at the start, midpoint and end. The largest measured gap or burial was under 0.01 mm.

- `player.png` and `follow.webm` show both driver-side wheels from the normal camera.
- `wide.png` and `sweep.webm` show the yellow bay lines, lamp and adjacent cars from the detached camera.
- `sill.png` shows the space under the floor. `front.png` shows the specified front view.
- `close.png` and `rear.png` show the window seals, fuel door and lamps. `driver.png` shows the view after entry.
- `cabin.png` isolates the five headrests, seats, parcel shelf, dash and steering wheel.
- `sedan-front.png` and `sedan-rear.png` compare both cars at native scale on the same wheel plane in the same light. The comparison is provisional until the approved sedan and rig are available.

The [Ford Escape technical sheet](https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2025/specs/2025_Ford_Escape_Technical_Specifications.pdf#page=5) gives a 106.7 inch wheelbase, about 2.71 m. The Fen uses 2.70 m.
