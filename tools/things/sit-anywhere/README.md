# Bench replay

Run with Node 24 and Playwright Chromium from the source root. Use a new output directory outside source.

```sh
node tools/things/sit-anywhere/check.mjs "$PWD/../bench-checks"
```

To run fewer cases append names. Use `bench touch` for check 1 and `occupied glass walk restart retry` for check 2. The additional `leaf` case uses the yellow approach in tests/leaf-view.mjs and steps the full game with keyboard E. The `yellow` and `silver` cases face ArtsFurniture 26 and 31 from the front. Use `steps` or `grass` for the S and G setup views. Each case has a fresh browser context. The local server chooses a port.

Each JSON file records the player, seat point, stance, fitted hip target, transformed seat and heel sockets, activity events and resolver reports at the named boundary. Times are milliseconds from reset. The frozen cases sample ordinary controls and advance Life and the activity binding in at most 10 ms increments, splitting at each requested boundary. The service splits again at each marker. Drawing uses the capture harness with the ordinary camera and a fixed observer. No replay controls are installed on a public build.

To drive a custom sequence set SEAT_REPLAY_MODULE to the absolute path of a local ES module with this shape. Use a different label at every boundary.

```js
export default async function replay(seatReplay){
  await seatReplay.reset('B',{run:async({at,after,read,keyboard})=>{
    await at(100,()=>keyboard.down('KeyE'),'down')
    await at(150,()=>keyboard.up('KeyE'),'up')
    const {state}=await read()
    await at(100+500*state.length,null,'stance')
    await after('lowering',250,null,'contact')
    await after('occupied',200,null,'settled')
  }})
}
```

The legacy base remains the action identity. The cap height and lip come from quadWalls in src/arts-quad.ts. The other benches use the installed [Waterloo MultipliCITY](https://www.landscapeforms.com/ideas/univsersity-of-waterloo) model, its survey in tools/world/findings/model-campus-bench and its live traversal sockets. The high rectangular proxy on a backed seat represents a solid back, but its front edge above the seat is empty in tools/campus-bench.py. Only that edge is exempted during the bend and the terminal sight test. A walk across the bench still fails. The glass test inserts a collision segment at lower start because the 100 ms torso envelope would overlap by 1.2 mm.
