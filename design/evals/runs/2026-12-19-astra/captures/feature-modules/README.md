# Arts Quad with an empty catalogue

The player and wide PNGs show the start of the walk. The files ending in `-end.png` show the same cameras after 0.220 seconds. The player passes the lamps on the brick path. The fixed wide view includes the yellow canopies and the Waterloo letters.

The WebMs replay each 20 ms simulation step in slow motion. In the two `blur-` clips the window loses focus halfway through the press. The held key clears immediately and speed falls from 0.914 to 0.387 m/s.

Run `npm run build` and `PORT=0 npm start`. Open the printed local address with `?qa` appended. In the browser console, run

```js
walk.waterloo.set({sky:'Clear',minute:600})
await walk.go(57.8,58.1,0.15,0.05)
walk.update(0,true)
walk.render()
```

Hold W for 0.2 seconds. The recorded walk ends at (57.759, 57.828). For the fixed camera, use the same starting pose and run

```js
walk.freeze()
const wide=walk.chase.camera.clone()
wide.up.set(0,1,0)
wide.position.set(67,walk.p.y+17,41)
wide.lookAt(48,walk.p.y+2,67)
wide.fov=58
wide.updateProjectionMatrix()
walk.lens.draw(walk.renderer,walk.scene,wide)
```

Run `walk.freeze(false)` to resume. The exact seed and clock are in the [milestone 1 acceptance check](../../specs/feature-modules.md#acceptance-checks). Run `node --test tests/feature-modules.test.mjs tests/world-view-build.test.mjs` to check discovery with disposable entries.
