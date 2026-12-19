# One folder per wishlist item

## Summary

When this item is finished, every wishlist item can live in its own folder, `src/things/ID/`, and join the game without anyone editing `src/main.ts`. A small generator finds every folder that has an `index.ts`, writes an ignored registry file, and the game entry loads whatever the registry lists. Each thing gets a fixed set of hooks: `setup` with access to the scene, ground, physics, player, people, rooms, campus props and clock; `update` once per game frame; `save` for its own persistent data; and `teardown` that removes everything it added. A thing that throws is switched off on its own and never stops the game loading. Three existing features move over as proof: the Student Life Centre notice boards, the Ryan and Siegfried Halls kitchen and party, and the residential yard chores. The player sees and hears exactly what they did before.

## References

- Current game entry, `src/main.ts` at commit `332dee0` (read 19 December 2026). It imports 63 modules and wires every feature by hand in 621 lines: constructors between lines 108 and 245, a 14-way `Promise.all` at line 585 and about 80 calls inside `update()` between lines 347 and 480. 62 commits have changed it, nearly all of them to wire in one feature each. This is the contention the item removes. Take from it the exact order of calls inside `update()`, which this spec keeps.
- Current build, `tools/build.mjs` (read 19 December 2026). It bundles `src/main.ts` with esbuild 0.25 into `dist/main.js`. Several play scripts bundle or serve `src/main.ts` themselves: `tests/household-play.mjs` and `tests/pet-replay.mjs` bundle it with their own esbuild plugin, and `tests/learning-play.mjs`, `tests/recovery-play.mjs`, `tests/shifts-play.mjs` and `tests/fleet-play.mjs` serve each `.ts` file to the browser one at a time after stripping types. Take from this that the registry must be a real `.ts` file on disk, not an esbuild virtual module, or those scripts break.
- esbuild glob-style imports, https://esbuild.github.io/api/#glob (read 19 December 2026). esbuild can bundle every file matching a template-literal `import()`, but the program still has to know the names at run time, and the per-file play scripts above cannot use it. Take from this the decision to generate an explicit list instead.
- Unity `MonoBehaviour` lifecycle, https://docs.unity3d.com/ScriptReference/MonoBehaviour.html (Unity 6, read 19 December 2026). Each component gets `Awake`/`Start`, `Update` and `OnDestroy`, and the engine, not a central script, calls them. Take the shape: setup once, update every frame, a destroy hook that undoes setup, and one failing component that does not stop the others.
- Godot overridable functions, https://docs.godotengine.org/en/stable/tutorials/scripting/overridable_functions.html (Godot 4.x stable, read 19 December 2026). `_ready`, `_process(delta)` and `_exit_tree` run in tree order. Take the rule that update order is defined and repeatable, not the order files happen to load.
- three.js "How to dispose of objects", https://threejs.org/docs/#manual/en/introduction/How-to-dispose-of-objects (r180, read 19 December 2026). Removing an object from the scene does not free its geometry, material or textures. Take from it what `teardown` must do with resources a thing created itself.
- TypeScript declaration merging, https://www.typescriptlang.org/docs/handbook/declaration-merging.html (TypeScript 5.9, read 19 December 2026). An interface declared in one file can be extended from another file. Take from it how later items add typed services without editing a shared file.
- MDN `visibilitychange` and `pagehide`, https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event and https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event (read 19 December 2026). The last reliable moments to write `localStorage` before a tab closes, especially on iOS Safari. Take from it when the registry flushes saved data.
- Node type stripping, https://nodejs.org/api/typescript.html (Node 26, read 19 December 2026). The unit tests import `src/**/*.ts` directly under `node --test`. Take from it that a thing's internal modules must stay importable by tests without a bundler.

## Player experience

Nothing a player can see, hear or do changes. They load the game, the loading screen says "Planting trees" and "Opening campus" as before, and they land at the same place. Inside the Student Life Centre the same printed notices sit on the same bulletin boards. In the Ryan and Siegfried Halls second-floor kitchen someone washes dishes at 08:00, 12:45 and 18:30, and on about half of Friday and Saturday nights the common room has five guests, three of them dancing. In five yards across the neighbourhoods residents mow the lawn or wash the shared car on fair summer afternoons. Fast travel, the elevator panel, the bus shift and custody all behave as before.

A good version is invisible: frame for frame the same views as before the change, a load that takes the same time, and a game that still opens when one thing is broken. A bad version shows any of these: a notice board that is empty for a second after entering the building, a kitchen washer who freezes or jumps when the player teleports, a mower that keeps mowing after the thing is stopped, a missing GLB that leaves the player on the "Unable to load campus" screen, a stutter every 15 seconds when data is saved, or a frame-time increase someone can measure.

## Behaviour and numbers

### Files

- `src/things/thing.ts` (shared, owned by this item): the `Thing`, `Context`, `Frame`, `Instance` and `Services` types and the `thing(definition)` helper that returns its argument with types checked.
- `src/things/runtime.ts` (shared, owned by this item): discovery of the generated list, ordering, setup, the per-frame loop, saving, failure handling and the QA controls.
- `src/things/all.ts`: generated, never committed. Add `src/things/all.ts` to `.gitignore`.
- `tools/things.mjs`: the generator. It exports `writeThings(root=process.cwd())` and runs it when executed directly.
- `src/things/README.md`: a builder note of at most 600 words with a copyable `index.ts` template and the rules in this section.
- One folder per thing, `src/things/ID/`, whose `index.ts` has `export default thing({...})`. Other modules in the folder are private to it.

### Folder rules

- `ID` matches `^[a-z0-9]+(-[a-z0-9]+)*$`, is at most 48 characters and equals a wishlist item ID. For the three moved features below, which have no wishlist entry yet, the folder name is the ID; a later wishlist item with the same subject takes the folder over.
- Nothing outside a thing's folder imports from it, except the generated `all.ts` and tests under `tests/`. A thing may import any shared module in `src/` (for example `../../people.ts`) but never another thing's folder; it reaches another thing only through services.
- A folder without `index.ts`, or whose name breaks the pattern, is skipped and the generator prints one warning line naming it.

### The generator

`writeThings()` lists `src/things/*/index.ts`, sorts the IDs by plain string order, and writes `src/things/all.ts` only if the content differs from the file on disk, so unchanged builds do not touch its timestamp. Content, for two things:

```ts
// Generated by tools/things.mjs. Do not edit.
import t0 from './residence-kitchen/index.ts'
import t1 from './slc-notices/index.ts'
export const things=[['residence-kitchen',t0],['slc-notices',t1]] as const
```

With no folders it writes `export const things=[] as const`. It runs at the start of `build()` in `tools/build.mjs`, in `npm run check` (`node tools/things.mjs && tsc --noEmit`), in `npm test` (`node tools/things.mjs && node --test ...`) and at the top of every script under `tests/` and `tools/` that bundles or serves `src/main.ts` (find them with `grep -l main.ts tests/*.mjs tools/*.mjs tools/world/*.mjs`). The generator takes under 50 ms for 500 folders (chosen, so it never adds noticeable time to a build).

### The hooks

```ts
type Thing={
  after?:string[]          // IDs whose setup must finish first
  version?:number          // saved-data version, default 1
  setup(ctx:Context):Instance|void|Promise<Instance|void>
  migrate?(data:unknown,from:number):unknown
}
type Instance={
  update?(frame:Frame):void
  save?():unknown          // JSON-serialisable, at most 64 KB
  teardown?():void
}
type Frame={dt:number,elapsed:number,snap:boolean,conditions:Conditions}
```

`Context` carries the shared game objects as they exist in `main.ts` today: `scene` (`T.Scene`), `gfx` (`Graphics`), `ground` (`Ground`), `plan` (`Plan`), `physics` (`Physics`), `player` (`Walker`), `camera` (`Chase`), `avatar` (`Person`), `people` (`{models,crowd}`, where `models` is the object `getModels()` returns and `crowd` is the `Crowd`), `rooms` (`Interiors`), `site` (`CampusProps`), `sound` (`Sound`), `mobile` (boolean), `assets` (`URL_BASE`) and `clock()` returning the current `Conditions` (the same `local` value `update()` computes, or `waterloo.value` before the first frame). Each thing gets its own context, which adds:

- `id`, its folder name.
- `saved`: its data from the last session, after `migrate`, or `undefined`.
- `signal`: an `AbortSignal` that aborts when the thing is torn down or fails. Async work checks it before adding anything to the scene.
- `add(object, parent=scene)`: adds and records the object. The runtime removes every recorded object from its parent after `teardown` runs, so most things need no removal code. It does not dispose GPU resources.
- `listen(target, type, handler)`: adds an event listener that the runtime removes on teardown.
- `provide(name, value)` and `use(name)`: named services typed by the `Services` interface, which later items extend with `declare module` blocks in their own folders. `provide` throws if the name is already provided. `use` throws `"service NAME is not provided; add its thing to after"` when nothing has provided it yet.
- `log(...args)`: `console.warn` prefixed with `[things] ID:`.

Later foundation items, such as `player-activity-state` and `interaction-arbitration`, are things too. They provide services and may add new optional members to `Instance`, `Context` or `Frame`. Adding an optional member must not require any change in an existing thing.

### Wiring in `main.ts`

- Build the shared context after `cabins` is created (current line 241), so every listed object exists.
- `main.ts` provides one core service for the moved yard chores: `neighbours`, typed `{readonly held:boolean}`, reading `homes.held`.
- Start setups by adding the runtime's start promise to the `Promise.all` at current line 585 and removing `installNotices(scene,rooms.group)` from it. Things with no `after` set up concurrently. A thing with `after` starts when all named things are ready. The game waits for all setups at most 20 s (chosen: twice the slowest current asset wait seen on the MacBook), then opens anyway; a thing that finishes later starts updating on the next frame.
- Call the runtime's update once per `update()` call, immediately after `crowd.reserved=homes.count` (current line 448), where `yardLife.update` is today, with `dt` set to 0 when `snap` is true, `elapsed=p.elapsed`, and `conditions=local`. Remove the `HomeLife` and `YardLife` construction and update calls. Frames stop while the map, lift panel, travel or freeze is active, exactly as `update()` does today.
- Things update in dependency order, then by ID, the same order every frame.

### Saving

- One `localStorage` key, `waterloo.things.1`, holding `{"ID":{"version":N,"data":...}}`.
- The runtime calls every `save()` and writes on `pagehide`, on `visibilitychange` to hidden, every 15 s of wall time while frames run (chosen: frequent enough that a crash loses little, rare enough to cost nothing), and on `walk.things.flush()`. It writes only when the combined JSON text changed.
- A save result over 64 KB of JSON text (chosen) is dropped for that flush and logged once per session; the previous saved value stays.
- When the stored version differs from the thing's `version`, `migrate(data, storedVersion)` runs; without `migrate`, `saved` is `undefined`. Entries for IDs that no longer exist are kept unchanged.
- Storage that throws (private mode, quota) leaves the data in memory and never throws into the game.

### Failure handling

- A setup that throws or rejects marks the thing `failed`, logs the error once and aborts its signal. Things that list it in `after` are marked `failed` with the reason `needs ID`. An `after` naming an unknown ID, or a cycle, fails the things involved with the reason in the log.
- An `update` that throws marks the thing `failed`, runs `teardown` and the automatic cleanup, and logs once. Other things keep updating that frame.
- A `teardown` that throws is logged; recorded objects and listeners are still removed.

### QA controls

Only when the existing QA mode is on (`localhost` or `127.0.0.1` with `?qa`):

- `walk.things.list()` returns `[{id,state,setupMs,updateMs,error}]`, where `state` is `loading`, `ready`, `failed` or `stopped` and `updateMs` is the mean update time over the last 120 frames.
- `walk.things.stop(id)` tears a thing down; `walk.things.start(id)` sets it up again with its latest saved data.
- `walk.things.add(id, definition)` registers and starts a thing at run time, for tests.
- `walk.things.flush()` saves now.
- `?without=a,b` skips those IDs at load.

Timing with `performance.now()` runs only in QA mode.

### Budgets

- Runtime overhead per frame, excluding the things' own work: at most 0.05 ms mean with the three moved things, and at most 0.5 ms mean with 500 things whose `update` is empty (chosen: under 1% of a 60 Hz frame for the expected first year of items).
- `dist/main.js` grows by at most 6 KB minified for `thing.ts` and `runtime.ts` (chosen).
- Time from navigation to `body.ready` on the MacBook stays within 3% of the base commit, median of three cold loads (chosen, to allow for measurement noise).

### Moved features

- `slc-notices`: `src/campus-notices.ts` moves to `src/things/slc-notices/notices.ts`, and `index.ts` calls its install function with `ctx.rooms.group`. The `childadded` listener goes through `ctx.listen`. Teardown removes every mesh named `SLC notices` and disposes the GLB's geometries, materials and texture.
- `residence-kitchen`: `src/home-life.ts` moves to `src/things/residence-kitchen/kitchen.ts`. Setup constructs `HomeLife` with `ctx.scene`, `ctx.physics`, `ctx.people.models.street` and `ctx.rooms`; update calls it with `ctx.player` and `frame.conditions`. Teardown removes its root group and disposes the `sink.glb` resources; it does not dispose `Person` geometry, which is shared with the crowd.
- `yard-chores`: `src/yard-life.ts` moves to `src/things/yard-chores/yards.ts`. Setup constructs `YardLife` with `ctx.scene`, `ctx.physics`, `ctx.people.models.street` and `ctx.site`; update calls it with `ctx.player`, `frame.conditions` and `ctx.use('neighbours').held`. A mower or car-wash GLB that finishes loading after teardown is discarded and never added.
- `tests/campus-notices.test.mjs`, `tests/home-life.test.mjs` and `tests/yard-life.test.mjs` change only their import paths and keep passing unchanged otherwise.

## States and edge cases

- Thing states: `loading` to `ready` on setup; `loading` or `ready` to `failed` on any throw; `ready` to `stopped` on `walk.things.stop`; `stopped` or `failed` to `loading` on `walk.things.start`. Only `ready` things update or save.
- Stopping during an async setup aborts the signal; the setup's later result is torn down immediately and the state stays `stopped`.
- Teleport, fast travel, the elevator and custody restore call `update(0,true)`; things receive `snap:true` and `dt:0` and must place themselves without easing.
- Pause, map, lift panel, document hidden and travel: no frames, as today. Saving still happens on `visibilitychange`.
- Bus shift mode (`?shift=1`) and custody: things run as the legacy features did; `frame.conditions` is the bus run's clock in shift mode, as `local` is today.
- Time of day, weather and season reach things only through `frame.conditions` and `ctx.clock()`; the runtime itself ignores them.
- Reload: saved data returns through `ctx.saved`. With storage blocked, every thing starts with `saved` undefined and the game plays normally.
- A missing asset (`404`) inside one thing fails only that thing; the game reaches `body.ready` and every other thing works.
- Two things providing the same service: the second fails at setup with `service NAME is already provided`.
- `?without=ID` for a thing others depend on fails the dependants with `needs ID`.
- Adding a folder needs no change to any shared file; deleting a folder removes the thing at the next build and keeps its saved entry.

## Interfaces

Provides to every later item:

- `thing()` and the `Thing`, `Instance`, `Context`, `Frame` and `Services` types from `src/things/thing.ts`.
- The context members, hooks, ordering, save storage and failure rules above.
- The `neighbours` service from `main.ts`.
- The QA object `walk.things`.

Used by later items without being specified here: `player-activity-state` will provide a service that other things query, and `interaction-arbitration` will provide a service where things register what the player could do near them. `save-state` may replace the storage behind `ctx.saved` and `save()` without changing those signatures. `game-clock` may extend `Conditions` or provide a clock service. `capture-harness` may drive `walk.things`.

This item has no dependencies.

## Coverage

The registry covers every thing in the game, wherever it is on the map. After this item, three things are registered, with these places used in the checks (game coordinates in metres, `x` east and `z` south):

- `slc-notices`: seven bulletin faces on three floors of the Student Life Centre. The ground-floor board centre is at `(-288.09, -181.76)`, floor height 3.14 m; standing at `(-285.21, -180.90)` with yaw 1.280 faces it from 3 m.
- `residence-kitchen`: the second floor (`rooms.active.level === 1`) of Ryan and Siegfried Halls, kitchen near `(-391.6, 72.27)` and common room near `(-382.89, 81.32)`.
- `yard-chores`: five yards, four mowing and one car wash: `(630.84, -543.13)`, `(-750.41, 663.96)`, `(-712.19, 194.16)`, `(499.71, -790.25)` and the car wash at `(449.003, -730.939)`.

The other roughly 790 modules in `src/` stay where they are. Each future item moves its own legacy code into its folder when it is built.

## Milestones

```json
[
  {"title":"Hook types, generator and runtime wired into main.ts","goal":"Add thing.ts, runtime.ts, tools/things.mjs, the ignored all.ts and the script changes; main.ts starts and updates the registry with zero things and the game is unchanged; unit tests cover ordering, after, failures, teardown cleanup and the 500-thing budget."},
  {"title":"Saved data and QA controls","goal":"Add the waterloo.things.1 store with flush rules, versions, migrate and the 64 KB limit, plus walk.things list, stop, start, add, flush and the ?without parameter, tested in the running game with a thing added at run time."},
  {"title":"Move the Student Life Centre notices","goal":"Move campus-notices into src/things/slc-notices with async setup and teardown, remove it from main.ts, update its test, and prove the boards look the same and that a missing GLB no longer blocks loading."},
  {"title":"Move the residence kitchen and yard chores","goal":"Move HomeLife and YardLife into residence-kitchen and yard-chores using update, the clock, people, rooms, site and the neighbours service, remove their wiring from main.ts, write src/things/README.md and update every script that bundles or serves main.ts."}
]
```

## Acceptance checks

Run in-game checks against a local build at `http://127.0.0.1:PORT/?qa` with Playwright (or `node tools/world/views.mjs` for fixed views), a 1280 × 800 viewport, `/conditions` answered with `{"report":null}`, and the browser clock fixed with `page.clock.setFixedTime`. "Base" means the same procedure on commit `332dee0`. Teleport with `walk.go(x,z,yaw,pitch)`, then `walk.freeze()` and advance with `walk.step(1/30)`.

1. Milestone 1, unit. `node tools/things.mjs` with no folders writes `export const things=[] as const`; with fixture folders `b-thing`, `a-thing`, `Bad_Name` and `no-index` (empty) it lists `a-thing` then `b-thing`, warns about the other two, and running it twice leaves the file's modification time unchanged.
2. Milestone 1, unit. With fixture things A (`after:['B']`), B and C, each recording its calls: setups finish B before A starts; over 3 frames the update order is B, A, C every frame; a fourth thing D with `after:['missing']` is `failed` and the others are `ready`.
3. Milestone 1, edge case. A fixture whose `update` throws on frame 2: its `teardown` runs once, objects it added with `ctx.add` are no longer in the scene, a listener added with `ctx.listen` no longer fires, one warning beginning `[things] ID:` is logged, and the other things update on frames 2 and 3.
4. Milestone 1, performance. In Node, 500 things with empty `update`, 1,000 frames: mean runtime update time at most 0.5 ms on the MacBook. `npm run check` and `npm run build` pass, and `dist/main.js` is at most 6 KB larger than base.
5. Milestone 1, player camera. Fixed time 2026-10-13 10:00 local, sky Clear. Load the game; it opens at the first fast-travel place. Screenshot after `walk.step(1/30)` 30 times from the following camera; compared with base at the same steps, no pixel channel differs by more than 8 out of 255 outside the HUD clock.
6. Milestone 1, wide. `node tools/world/views.mjs OUT -240.469 -259.437 1.801 0.6` on this build and base: images match within the tolerance of check 5.
7. Milestone 2, save. In game, `walk.things.add('probe',{setup:ctx=>{let n=ctx.saved??0;return {update(){n++},save:()=>n}}})`, step 10 frames, `walk.things.flush()`, reload with the same URL and add the same thing: its `ctx.saved` is 10. `localStorage['waterloo.things.1']` parses to `{"probe":{"version":1,"data":10}}`.
8. Milestone 2, edge case. Set `version:2` with `migrate:(d,from)=>({count:d,from})` and reload: `ctx.saved` is `{count:10,from:1}`. With `localStorage.setItem` replaced by a function that throws, `flush()` raises nothing and play continues. A `save` returning a 70,000-character string is not written and logs once.
9. Milestone 2, QA. After check 7, `walk.things.list()` includes `probe` as `ready` with a numeric `setupMs`; `walk.things.stop('probe')` makes it `stopped` and its `update` stops counting; `walk.things.start('probe')` makes it `ready` again with `ctx.saved` equal to the value it last saved.
10. Milestone 2, player camera and wide. With the `probe` thing from check 7 added and the page reloaded, repeat the following-camera screenshot of check 5 and `node tools/world/views.mjs OUT -240.469 -259.437 1.801 0.6`: both match base within the tolerance of check 5, and no frame in 900 steps (30 s of game time) takes more than 2 ms longer than the median frame because of a flush, measured with `walk.things.list()` timings and `performance.now()` around `walk.step`.
11. Milestone 3, player camera. Fixed time 2026-10-13 12:00. `walk.go(-285.21,-180.90,1.280,0.05)` then 20 steps: the bulletin board fills the centre of the screen with the same printed notices as base at the same pose, within the tolerance of check 5.
12. Milestone 3, wide. Same time, `walk.go(-240.469,-259.437,1.801,-0.074)`, walk in through the main entrance to the ground floor: the scene holds 7 meshes named `SLC notices` once the ground, upper and lower floors have been visited, as on base.
13. Milestone 3, edge case. Block `/assets/campus-notices.glb` with a 404: the game reaches `body.ready`, `walk.things.list()` shows `slc-notices` as `failed`, and every other thing is `ready`. Unblocked, `walk.things.stop('slc-notices')` leaves 0 meshes named `SLC notices` and `start` brings back the same count. Loading with `?qa&without=slc-notices` shows no `slc-notices` entry in the list and 0 such meshes.
14. Milestone 4, player camera. Fixed time 2026-12-17 19:00 (Thursday). `walk.go(-391.6,72.27,0)`, then `walk.rooms.choose(1,walk.p,walk.chase)` until `walk.rooms.active.level===1`, and turn the camera with `walk.chase.place` to face the object named `Sponge`. After 30 steps, exactly 1 person under the group `Ryan and Siegfried Halls` is visible and the `Sponge` position changes between steps 10 and 20. At 19:30, 0 are visible.
15. Milestone 4, party. Fixed time 2026-12-19 22:30 (Saturday) at `(-382.89, 81.32)` on the same floor: 5 guests are visible and the head rotation of each of the first three changes between consecutive steps, as on base.
16. Milestone 4, wide. Fixed time 2026-07-04 17:40 (Saturday), sky Clear. `walk.go(622.84,-537.13,-0.927,0.2)`, 60 steps: the mower operator walks back and forth in the yard at `(630.84, -543.13)` from the following camera and in `node tools/world/views.mjs OUT 630.84 -523.13 3.142 0.6`, matching base within the tolerance of check 5. At 17:04 to 17:33 on the same day the car wash at `(449.003, -730.939)` shows its washer when `homes.held` is false.
17. Milestone 4, edge case. During the mowing in check 16, `walk.things.stop('yard-chores')` hides the operator and the mower on the next frame and leaves no object from `mower.glb` or the operator in the scene. Stopping `yard-chores` before its first mower load finishes, then letting the load complete, adds nothing to the scene.
18. Milestone 4, performance and cleanliness. `src/main.ts` no longer mentions `HomeLife`, `YardLife` or `installNotices`; `npm test`, `npm run check` and `npm run verify` pass; every script found by `grep -l main.ts tests/*.mjs` runs in a fresh checkout where `src/things/all.ts` did not exist. With the three things, `walk.things.list()` shows a summed `updateMs` within 0.05 ms of the moved features' combined cost measured on base, and `body.ready` arrives within 3% of base, median of three cold loads.

## Out of scope

- One state for what the player is doing, and the busy flags in `main.ts`: `player-activity-state`.
- Prompts, the E action and the click action: `interaction-arbitration`. The `prompt()` and `action()` chains in `main.ts` stay as they are.
- A unified, versioned store that items can read from each other, and moving `waterloo.city.1` and other legacy saves: `save-state`.
- Loading things by area: `world-streaming`.
- The calendar, term dates and time skipping: `game-clock`.
- Scripted recordings for checks: `capture-harness`.
- Render-time hooks; the mirrors and reflections in `render()` stay in `main.ts` until an item needs them.
- Moving the remaining legacy features; each owning wishlist item moves its own.
