# Right jab in air

Stand empty-handed on the Arts Quad grass facing Graduate House. Tap the left mouse button once. To interrupt the jab, switch windows as the hands rise.

For the same view, open a fresh local game with `?qa` at 960 × 540. Set the clock to 10:00 Toronto on 13 October 2026 and run this in the console after loading.

```js
walk.freeze()
walk.waterloo.set({minute:600,sky:'Clear'})
walk.chase.distance=2.7
await walk.go(50.50,42.16,-1.570796,.13)
walk.update(0,true)
walk.render()
walk.melee.subscribe(console.log)
walk.freeze(false)
```

Each pair shows the player camera and a separate wide camera north of the player. The WebMs play in slow motion. Times below use the simulation clock from mouse down.

* **tap** shows a 60 ms press. **peak** shows the right wrist at full extension at 240 ms. **idle** shows the hands back at the sides at 590 ms.
* **blur** shows the same tap interrupted at 90 ms. The stills show the raised hands just before focus leaves. **relaxed** shows the end of the blend at 170 ms. The swing never starts.

The wide camera looks from (51, 38, 2.3) toward (51, 42.16, 1) in east, south and height above the grass. It does not steer the jab.
