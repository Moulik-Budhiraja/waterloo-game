# Rotating minimap with blips and live route

## Summary

The corner radar draws roads, building footprints, paths and water from the shared city map, wherever the player is in Waterloo or Kitchener. It turns with the camera, widens smoothly with vehicle speed, widens by a further half on the Conestoga Parkway, Highway 8 and Highway 401, and closes in when the player walks indoors. The player's car, home, waypoint and active commitments appear as blips that stay on the rim when they are beyond the edge, and nearby services appear at their doors. A route given by another item is drawn on the streets and shortens behind the player as they move. The radar keeps its present place, size, button and tap, and replaces the crop of the campus picture that feeds it today. Police cones, transit lines and floor plans have fixed hooks to draw into it.

## References

All pages were read on 24 December 2026. No footage was played on the writing computer. The frame counts below come from stepping the stored frames of two GIF files one at a time.

- [GTA drift clip with a speed readout](https://media.tenor.com/THDg98Ta10IAAAAM/grand-theft-auto-drift.gif), file from the [Tenor page dated 22 June 2020](https://tenor.com/view/grand-theft-auto-drift-gta-car-drive-gif-17582486), 220 × 124, 72 frames of 0.10 s, so 10 fps. It is GTA V with a modified map texture and speed readout.
  - Turning, start event "the yellow block's upper edge is level and begins to tilt" at frame 43 (00:04.300). Mid-turn, "the block points at the upper right corner" at frame 51 (00:05.100). Stop event "the block's long side is upright" at frame 56 (00:05.600). That is 13 frames, 1.3 s, for about 90°, or roughly 69° per second. The map differs in every one of those frames, and I could see no separate easing after the view settles. Take from it: the map follows the view in the same frame, with no smoothing of its own.
  - Holding, from frame 35 to frame 43 (0.8 s) the map keeps one orientation while the readout drops from about 35 to 25 mph. Take from it: slowing down must not turn the map.
  - Zoom, the readout falls from 114 mph at frame 0 to 26 mph at frame 40, but the map turns and slides too much at this resolution to measure a scale change. This clip gives no zoom value.
- [GTA V driving clip](https://media.tenor.com/SiELem3QRocAAAAM/gta5-gta-v.gif), file dated 26 June 2021, 220 × 124, 59 frames of 0.10 s. The wide road below the junction leans furthest at frame 16 (00:01.600) and is nearly upright by frame 48 (00:04.800), 32 frames or 3.2 s. The radar stays in the lower left throughout, 58 frames or 5.8 s. Take from it: a fixed frame whose content turns, and wide pale roads on a dark ground that read at about 40 pixels across.
- [Radar zoom guide](https://fivem-minimaps.com/guides/fivem-radar-zoom-settings), updated 11 September 2026. It says GTA V is close on foot, further out in a vehicle and furthest at high speed. It gives no metres. Take the ordering only.
- [Radar timing fix](https://github.com/andrewnakas/gtav-recomp/pull/128). It describes a zoom that eased in steps gated by 25 ms and misbehaved at high frame rates. Take from it: zoom must depend on elapsed time and never on the number of frames.
- [vhud-rs](https://github.com/bhubbard/vhud-rs), a third-party recreation. It scales the map by 1.20 on foot, 0.75 driving and 0.40 at high speed, a total range of 3.0 times. It is not a measurement of GTA V. It is used only as a sanity check on the range of 3.375 times chosen below.
- [Route and waypoint guide](https://fivem-minimaps.com/guides/fivem-gps-routes-waypoints). It describes a route line to the waypoint and blips held at the radar's edge. Take both.
- [Wanted level in GTA V](https://gta.wiki/w/Wanted_Level_in_GTA_V), edited 22 October 2026. The radar flashes red and blue while police can see the player and shows view cones while they search. The hooks below must support this.
- [Conestoga Parkway](https://en.wikipedia.org/wiki/Conestoga_Parkway), edited 16 December 2026: 20.7 km, posted at 90 km/h throughout, made up of parts of Highways 7, 8 and 85. [Highway 401](https://en.wikipedia.org/wiki/Ontario_Highway_401): 110 km/h.
- [OpenStreetMap](https://www.openstreetmap.org/) through the Overpass API, data stamped 2026-12-24T15:16:06Z, under the Open Database Licence. A query for `highway=motorway` and `motorway_link` between 43.36, −80.62 and 43.53, −80.36 returned 444 ways. The tags to recognise are "Conestoga Parkway" with refs 85, 7 and 7;8 at 90 km/h, "Highway 7/8" with ref 7;8 at 90, "Highway 85", "Highway 8" with ref 8 at 100 and 90 (one 0.4 km way at 70), and "Highway 401" with ref 401 at 110.
- The game's own files, read on 24 December 2026: [the HUD](../../src/hud.ts), [the game loop](../../src/main.ts), [driving](../../src/driving.ts), [the map icons](../../src/things/map-icon-set/index.ts) and `public/assets/campus.json`, dated 2026-12-13T05:11:09Z.

## Player experience

I am on foot in Arts Quad. The circle in the corner shows the library, the paths I can take and the ring of buildings around me. I turn my head and the map turns in the same instant, so whatever is ahead of me is always up. The small N slides around the rim, and building codes stay upright.

I get into my car and pull out. As I pick up speed the map draws back smoothly, so I see the next junction about ten seconds before I reach it. When I brake for a light it closes in more slowly than it opened, so a short stop does not make it pump. On the parkway the map opens much wider, the freeway is a heavy pale tan line, the footpaths are gone and I can see the next interchange. When I leave by a ramp it closes to the city view.

My waypoint is a mark on the rim until I come near it, then it slides inward to the real spot. The coloured route lies on the streets and the part behind me disappears as I drive. My car sits where I left it. A friend I agreed to meet upstairs has a small up arrow on the mark. On foot, the pharmacy and cafe marks sit on their own doors.

I open a door and walk in. In under a second the map closes in on the floor plan. I walk out and it opens again.

A good radar can be read in a glance and never draws attention to itself. A bad one lags behind the camera, jumps between zoom levels, shows seams between map squares, slides a shop mark to a false place, loses the waypoint behind another mark, shows a freeway under a bridge as if I were on it, or shows a blank circle in Kitchener. Tapping the radar or pressing M opens the map exactly as today. This item adds no other press, wait or sound.

## Behaviour and numbers

### Frame and coordinates

- Keep the one `#mini` canvas in the `#map` button, its 384 × 384 backing, its place and its CSS size. `D` is the measured content width in CSS pixels. Measured values recorded by earlier specs are 132 at 960 × 540 and 76 on 480 × 320 touch. The largest is 202 − 4 = 198.
- `W` is the diameter of the circle in world metres. The scale is `D/W` CSS pixels per metre.
- World coordinates are metres east `x` and south `z`. With camera yaw `a`, an offset (e, s) from the player lands at `u = (D/W)(e·cos a − s·sin a)` and `v = (D/W)(e·sin a + s·cos a)` from the centre, with v downwards. This is the rotation in use today.
- The player's arrow stays at the centre and points up, because the map turns with the camera and not with the body. The rotation is unsmoothed.
- Draw when the game loop calls `hud.draw`. It does so when more than 1/30 s of `p.elapsed` has passed since the last draw, so every second or third frame at 60 Hz, and at once after a jump in position. Keep that cap. `Hud.refreshText` also calls `drawRadar` outside the loop when the language or text size changes, so a draw must not assume that time has passed. There is no draw while the game is paused, frozen, travelling, in a hidden tab or showing the lift panel.

### Width from speed

Speed `v` is the absolute ground speed in m/s of the vehicle that carries the player, from the first row that applies. It is 0 on foot, swimming or falling.

| Carried by | Speed today | Heading |
|---|---|---|
| Driven car | `drive.exitSpeed`, already absolute | `drive.moving.rx`, `rz`, a unit vector |
| Motorcycle or electric cycle, `cycles.mounted` | `cycles.speed` | `cycles.vehicles[cycles.active].yaw` |
| Train, `phys.riding` | `state.speed` of the `transit.trains` entry with `boarded` set | none, `rail` is true |
| Bus (`shift.aboard`), duty run or `fleet.moving` | no public speed. Use the distance the player moved between draws over the change in `p.elapsed`, ignoring a draw after a jump | direction of the same movement |

All values in this table are chosen. The aim is to show the next junction at least 7.5 s ahead.

| Situation | Target width T |
|---|---|
| On foot, any pace | 208 m, today's width |
| In or on a vehicle, not on a freeway | `clamp(208 + 10.4·(v − 5), 208, 468)` m |
| In or on a vehicle, on a freeway | 1.5 times the row above, so 312 to 702 m |
| Indoors, ordinary rooms | 208/3.16 = 65.8 m, today's width |
| Indoors, shops | 208/6.4 = 32.5 m, today's width |

Worked values:

| v | City T | Seconds to the rim | Freeway T | Seconds to the rim |
|---|---|---|---|---|
| 0 | 208.0 | not moving | 312.0 | not moving |
| 5 m/s (18 km/h) | 208.0 | 20.8 | 312.0 | 31.2 |
| 13.89 m/s (50 km/h) | 300.4 | 10.8 | 450.7 | 16.2 |
| 25 m/s (90 km/h) | 416.0 | 8.3 | 624.0 | 12.5 |
| 30 m/s (108 km/h) | 468.0 | 7.8 | 702.0 | 11.7 |
| 30.56 m/s (110 km/h) | 468.0 | 7.7 | 702.0 | 11.5 |
| 45 m/s (162 km/h) | 468.0 | 5.2 | 702.0 | 7.8 |

The 7.5 s aim is not met above 31.2 m/s in the city. The cap is kept because a 7.8 m street would otherwise be thinner than 2 CSS pixels at D = 132.

### Easing

- Ease the logarithm of the width: after `dt` seconds, `W = T·(W/T)^exp(−dt/τ)`. This gives the same result for one long step or many short ones.
- τ is 0.6 s when T is wider than W, 1.2 s when T is narrower, and 0.15 s when the player has just crossed between indoors and outdoors, until W is within 1% of T. All are chosen: opening has to keep up with acceleration, closing must not pump at lights, and a doorway should feel immediate.
- From 208 to 702: 448.7 m at 0.6 s, 660.7 at 1.8 s and 696.3 at 3.0 s. From 702 to 208: 325.4 at 1.2 s, 221.0 at 3.6 s. From 208 to 65.8: 100.5 at 0.15 s and 66.3 at 0.75 s.
- `dt` is the change in `p.elapsed`, in seconds. The width does not move while the game is paused.
- Set W to T at once on the first draw, on a draw that `main.ts` marks as a snap (`go` and `travel` end in `update(0, true)`), and on every draw while reduced motion is on. The game has no reduced motion preference of its own today. Read `matchMedia('(prefers-reduced-motion:reduce)')`, as `main.ts` and `atmosphere.ts` do.
- Today's `indoor()` fixes its zoom at 3.16 or 6.4 from `r.l.b.shop`, and skips walls more than 52 m and stairs more than 49 m away. Give it an optional zoom of 208/W for the easing, and widen both limits to at least W/2 + 5 m while W is above 94 m. Its lines, labels and label reach already follow the zoom.

### Being on a freeway

- A freeway is a road record of class `motorway` whose name or ref is one of Conestoga Parkway, Highway 7/8, Highway 85, Highway 8, Highway 401, or refs 85, 7, 7;8, 8, ON 8 and 401. Compare normalised names, and require the class. King Street, which older signs call Highway 8, is not class `motorway` and never counts.
- The vehicle is matched when it is within half the road's width plus 4 m of the centre line, its travel direction is within 30° of the road's direction in either sense, and its height is within 2.5 m of the road surface when the record has heights. Bridges in these cities clear at least 4 m, so 2.5 m separates the two decks. All three limits are chosen.
- When the record has no heights, a crossing street fails the 30° test. A parallel service road fails the distance test.
- Turn the freeway state on after 1.0 s of continuous match and off after 2.0 s without one. Both are chosen. A `motorway_link` ramp keeps the present state and never starts it. Stopped traffic keeps its last direction, so a jam does not end the state.
- The state is always off on foot, indoors and on rail vehicles.

### What is drawn, from bottom to top

Keep today's colours. Widths are in world metres, baked into the map squares.

| Layer | Colour | Near squares | Far squares |
|---|---|---|---|
| Ground | `#273737` | fill | fill |
| Grass, wood, pitch, parking | `#31443a`, `#385041`, `#374e41`, `#2b3938` | fill | fill |
| Water areas; streams | `#3c6c78`; `#50808a` | fill; 0.73 × width | fill; 6 m |
| Paths, steps, cycleways, approaches | `#596c64` | 0.73 × width, at least 1 m | not drawn |
| Parking aisles | `#3e4e49` | 0.73 × width | not drawn |
| Service roads, driveways | `#56635f` | 0.73 × width | 6 m; driveways not drawn |
| Streets | `#818880` | 0.81 × width | at least 11 m |
| Arterials (`primary`, `secondary`) | `#969d94`, chosen | 0.81 × width | at least 14 m |
| Freeways | `#c2a878` with a 2 m `#1c2928` edge, chosen | 0.81 × width, at least 9 m | at least 18 m |
| Rail and ION track | `#808682` | 0.73 × width | 4 m |
| Buildings | `#97a29b` if the player can enter, otherwise `#657672`, with a 1 m `#1c2928` edge | fill | fill |

- At D = 132 and W = 702 the scale is 0.188 px/m, so a far street is 2.1 px wide and a freeway 3.4 px. At D = 76 they are 1.2 and 1.9 px.
- Do not draw fences, hedges, retaining walls or districts. Skip buildings raised above the street except M4, as today.
- Draw bridges after the roads they cross, ordered by the record's level.
- Above the squares, draw on the canvas in this order: the limit of the playable area (yellow `#ffcf36`, 1.6 units of D/208), layers from other items, the route, building codes, the north disc, role blips, then the player's arrow. Service marks are not on the canvas. `map-icon-set` places them as SVG elements above it, so only their exclusion boxes keep them off the arrow, disc, codes and blips. A route or layer passes beneath them.
- Building codes use today's list, type and 16 to 97 unit range, where one unit is D/208 pixels. They have full opacity to W = 312 and fade linearly to none at W = 340.
- The north disc keeps its text, its radius of 9.65 × text scale units and its distance of 101 − 10 × text scale units, which is 91 at text scale 1 and 81 at 2.

### Map squares

- The map is cut into the 256 m squares of `world-streaming`, with the same `i_j` keys. Each square is painted once to a canvas, then moved and turned as an image.
- Near squares are 512 × 512 pixels, 2 pixels per metre. Far squares are 256 × 256, 1 pixel per metre. Each has a 2 pixel border on every side holding the neighbouring map, so that no line shows between them when turned.
- Use near squares to W = 416, far squares from W = 448, and blend linearly between the two. At W = 432 each has half weight. Paint far squares first at full opacity and near squares over them at `(448 − W)/32`.
- Paint at most one square per radar draw, nearest to the player first. Request in this order: squares the circle touches, then those within W/2 + 128 m of the player, then, at speed, those the circle would touch 4 s ahead. Stop at the memory cap below. Never drop a square the circle touches now to make room for a later group.

### Blips

Role blips use the drawings of `map-icon-set` at 16 CSS pixels, upright:

| Role | Key | Shown when |
|---|---|---|
| Waypoint | `waypoint` | A waypoint exists |
| Commitment | `commitment` | It is accepted (messaging seat `booked`, or `kept` once both have arrived), not finished, and starts within 120 minutes of game-clock time or is under way. Show at most three, earliest start first |
| Home | `home` | The player has a current home and is not inside it |
| Own vehicle | `car`, `van`, `truck`, `motorcycle` or `bicycle` | The player is not in or on it |

- The two hour window and the limit of three are chosen, so that the rim stays readable.
- Every role blip is always visible. Its ring radius is `R = D/2 − 2 − 8√2`, which keeps the whole square inside the circle at every angle: 24.69 px at D = 76, 52.69 at 132 and 85.69 at 198. If the true offset is longer than R, draw it at R along the same bearing. There is no jump at the crossing, because the two rules agree at R.
- Paint in the order own vehicle, home, commitments from latest to earliest, waypoint. The waypoint is therefore never covered by another blip. A blip may cover the north disc.
- When the target is more than 3.0 m above or below the player's feet, add a 6 px wide triangle on the top or bottom edge of the mark. 3.0 m is chosen because storeys here are about 4 m.
- Role blips are drawn on the canvas from `lookup(key).path`, a 16 unit path, on the same rounded ink square. They move by fractions of a pixel. A blip appears and disappears without animation.

Service marks go through `map-icon-set`:

- Attach once with `attach('minimap-radar', 'mini', hud.mini)`. While attached, the icon set's own campus marks for the radar are off. `attach` returns undefined when the icon set is unavailable. The radar then draws without service marks.
- Publish with a revision that is a safe integer and rises on every call, because `publish` refuses any other. Publish an empty list indoors: the icon set's own rule for hiding marks indoors does not act on an attached owner.
- Publish the permitted services within W/2 of the player, with a view whose `project` uses the current W. `publish` rounds each mark to a whole pixel. Pass the arrow (half side 0.08 D), the north disc (half side 0.05 D × text scale), each visible building code and each role blip as exclusions. The icon set then places at most four 16 px marks, nearest first, and drops any that do not fit. Services are never moved to the rim, because a shop mark must sit at its door.
- Show all service kinds while W is at most 312. Above that, show only `gas`, `ev`, `parking` and `hospital`. Show none indoors. The split is chosen, because these are the services a moving driver acts on.

### Live route

- Draw the route supplied by its owner as a line of `max(3, 0.03·D)` CSS pixels, which is 3 at D = 76, 3.96 at 132 and 5.94 at 198. The colour is `#c58bff` with a 1 px `#1c2928` edge. Violet is chosen because no road, water, limit or police colour uses it.
- Vehicle legs are solid. Foot legs are dots of the same width with centres 2.2 widths apart. Transit legs are solid with a 1 px ink centre line.
- On each draw, project the player onto the route from 10 m behind to 60 m ahead of the last position on it. Move the start of the line to that point. It never moves back by more than 10 m, so a route that crosses itself does not lose a loop.
- If the player is more than 30 m from that part of the route, leave the line as it is. The route's owner decides when to plan again. A new revision replaces the whole line in one draw.
- Outdoors, draw legs with no floor key. Indoors, draw only the legs whose floor key equals the current floor.

## States and edge cases

| State | Radar |
|---|---|
| Walking outdoors | City map, W from the table, all blips |
| In a vehicle, train or bus | The same, with v from that vehicle |
| Indoors | Today's floor drawing with rooms, walls, stairs, exits and lifts, at the indoor width, with role blips and no services |
| Enclosed bridge or tunnel | As today: a passage entered from a room draws its plan at the ordinary room width. The open terrace passage has no room, so the city map is drawn at 208 m, with `mapPose.indoors` true and no services |
| Map or pause menu open | The radar is covered and nothing advances |
| Phone open, subtitles, photo mode | The framework or that item's rule decides visibility. The radar does not draw while hidden |
| Fast travel flight | Hidden. On landing W is set at once and the destination's squares are requested during the flight |

- **Doorways.** The drawing changes from map to floor plan in the draw in which `rooms.active` changes, and the width eases from its present value. Walking in and out repeatedly restarts the easing from the present width and never jumps.
- **A square is still loading.** Paint its area in the ground colour. If the other resolution of that square is ready, show it in the meantime. The route, blips and arrow draw regardless.
- **A square fails.** Try again after 1, 4 and 16 s, then stop until the player leaves and returns within range. Report its key in `read().missing`. Never cover the radar with an error message.
- **Late results.** Each request carries the source revision and an abort signal. Discard a result whose revision is old or whose square is no longer wanted, and close its canvas. A newer revision keeps the old picture until the new one is painted.
- **The source is missing or stops.** Use the campus reader described below.
- **This item fails to start.** An error that leaves a feature's `setup` stops every feature and shows the retry screen, so it would take the whole game down. Catch it inside `setup`, as `map-icon-set/thing.ts` does: undo what was attached, record a diagnostic, and return a service whose methods do nothing and whose `read()` reports it unavailable. `Hud` then draws today's radar at 208 m and the icon set's own marks return.
- **A draw throws.** `main.ts` asks for the next frame after the HUD draw, so an uncaught error here would freeze the game. The function given to `bindRadar` catches its own errors. On the first one it removes the hook and the icon handle, sets `radarWidth` to 208, records the diagnostic and returns false, so that today's radar is drawn in the same call.
- **Stopping and restarting.** There is no way to stop one feature: `walk.things.stop` stops them all. The service's own `stop` removes the HUD hook, the icon handle, all providers, squares and pending requests, and sets `radarWidth` to 208. `radarQA.enabled(false)` calls the same teardown for the checks. A restart begins with no providers from the earlier run.
- **A provider throws or returns a bad record.** Skip that provider for this draw, report its owner once, and keep drawing the others. Coordinates must be finite. The last record wins for a repeated id.
- **Moving objects.** Read blip positions at each draw. If the player's car is towed, its provider changes the position. If it is destroyed or sold, the provider removes it.
- **Reversing or sliding.** Speed is absolute, so reversing at 10 m/s gives 208 + 10.4 × 5 = 260 m.
- **Leaving a car.** While the car moves, E brakes, and `drive.park` refuses above 0.55 m/s. An ordinary exit therefore happens at 208 m or while the width is still closing. The only exit at speed is fast travel, which sets W at once. In both cases v is 0 from the next draw.
- **Time, weather and season.** They do not change the radar. Snow does not whiten it and night does not dim it.
- **Outside the playable area.** The map still draws where data exists, and today's boundary notice still appears by its own rule.
- **Walls and glass.** Nothing on the radar is hidden by them. Items that need sight, such as police cones, clip their own shapes.
- **Reload.** This item saves nothing. Its providers restore their own records and W starts at its target.
- **Text size.** Building codes and N grow with the player's text scale of 1 to 2 as they do today. Blips stay at 16 px. The accessible name of `#map` is unchanged. The icon set already points the button's `aria-describedby` at its own list, and that overrides `aria-description`. So put the waypoint's name and compass direction in one hidden element of this item, and add its id to `aria-describedby` beside the existing one. Update it only when either changes, at most once every 5 s.

## Interfaces

Put the code in `src/things/minimap-radar/`, with fixtures and checks in `tools/things/minimap-radar/`. The thing's id is `minimap-radar`. Its `requires` list is `ui-framework`, `map-icon-set`, `messaging-backend` and `game-clock`, which are all registered today. Add `city-map-data` in milestone 5 and not before: an id in `requires` that is not registered stops every feature.

### Provided

```ts
interface Radar {
  blips(owner: string, read: () => readonly Blip[]): () => void
  route(owner: string, read: () => Route | undefined): () => void
  layer(owner: string, order: number, draw: (g: CanvasRenderingContext2D, view: View) => void): () => void
  rim(owner: string, read: () => { colour: string, alpha: number } | undefined): () => void
  floor(owner: string, draw: (g: CanvasRenderingContext2D, view: View) => boolean): () => void
  motion(owner: string, read: () => { speed: number, heading: number, rail: boolean } | undefined): () => void
  read(): Snapshot
}
type Blip = { id: string, key: string, name: string, x: number, z: number, y?: number,
  role?: 'waypoint' | 'commitment' | 'home' | 'owned-vehicle', start?: number, pinned?: boolean }
type Route = { revision: number, legs: { mode: 'drive' | 'foot' | 'transit', floor?: string,
  points: readonly (readonly [number, number])[] }[] }
type View = { D: number, W: number, yaw: number, x: number, z: number, indoors: boolean,
  project(x: number, z: number): { x: number, y: number } }
type Snapshot = View & { target: number, speed: number, freeway?: string, marks: readonly Mark[],
  routeMetres: number, missing: readonly string[], pages: number, bytes: number, cost: number }
type Mark = { id: string, x: number, y: number, pinned: boolean, level: -1 | 0 | 1 }
```

- Every registration returns a remover that can be called more than once. A second registration of the same kind by one owner throws. Only one owner may hold `route` or `floor` at a time.
- `Blip.start` is a `GameClock` instant in milliseconds, the same unit as `terms.start`. `x`, `y`, `z` are world metres. A provider leaves out a commitment once it has finished, because a blip carries no end. `motion` speeds are m/s, and its `heading` uses the camera's yaw convention.
- `cost` is the time of the last draw in milliseconds, taken with `performance.now()` around the whole draw. The capture harness replaces that clock, so read `cost` only outside it.
- `src/hud.ts` gets one new method, `bindRadar(draw)`, in the style of `bindMapDraw`. `drawRadar` calls the bound function first and runs its present code only if none is bound or it returns false. It then sets `mapPose` and calls `mapDraw`, as today. `cursor`, `outline` and `drawMap` are private to that file, so export the ones that are reused. `indoor` is already a public method and `labels` a public field.
- `hud.draw` gets one optional last argument, `{speed, heading, rail, car, motorcycle, snap}`, which `src/main.ts` fills from the table in "Width from speed". Features receive neither `cycles` nor `transit`, so this is the only way for them to arrive. `Hud` keeps the last value for `refreshText`, with `snap` false.
- `hud.mapProjection.radarWidth` becomes the current W. One existing reader is wrong at any other width than 208: `radar()` in `map-icon-set/views.ts` places the north exclusion at `91·side/radarWidth` and limits code labels to 16 to 97 metres. Change these to `91·side/208` and to 16 to 97 times W/208 in the milestone that first moves W.
- `Hud` receives the complete block list only at start. `main.ts` passes `session.mapBlocks` to the constructor and clears it two lines later, and `hud.data.blocks` then holds only the fixed and streamed blocks. Keep that list in a `Hud` field for the campus reader, and release it once the reader has sorted it. The memory this holds is not measured. Measure it in milestone 1 before choosing to keep records instead of painted squares.

### Who uses it

- `waypoints-and-gps-route` supplies the waypoint blip and `route`, decides when to plan again and owns the line on the road surface. Until it exists there is no waypoint outside the tests. The travel pin on the present full map is a fast travel choice, is cleared when the map closes, and is not a waypoint. That item's spec was written before this one. It plans its own `Hud.routeLayer(draw)` and places its own 20 px pennant. Where this item exists, it must use `route` and `blips` instead, and milestone 4 removes any `Hud.routeLayer` and self-placed radar pennant already built, so that nothing is drawn twice.
- `wanted-display-and-search-radar` uses `blips` with `pinned: false` for police, `layer` for sight cones and `rim` for the red and blue pulse. `rim` paints a ring 4 CSS pixels wide just inside the edge. That item owns the timing and must follow the reduced flashing setting.
- `transit-map-overlay` uses `layer` for lines and `blips` for vehicles.
- `indoor-floor-maps` uses `floor`. When its function returns true it replaces today's floor drawing. When it returns false, today's drawing is used.
- `area-and-street-caption` and `hud-core-readouts` keep reading the bounds of `#map`. `touch-hud-layout` keeps deciding the radar's rectangle.
- `full-map-screen` and `phone-maps-app` read `city-map-data` directly. The 4096 × 4096 campus picture stays because the full map still draws from it, and `full-map-screen` retires it.

### Used, and what to do until it exists

- **`city-map-data`** has no spec yet. This item needs four things from it: `page(key, signal)` returning the clipped roads, paths, water, green areas, rail and buildings of one 256 m square with ids, class, name, ref, width, level and, where known, heights; a `revision`; a list of services with key, name, door position and permission; and the outline of the playable area. If its names differ, write one adapter in `source.ts` and change nothing else.
- **The campus reader** is the fallback. It sorts `hud.data` and the retained full block list into the same page shape once at start. Its roads have no class or ref, so it treats type `road` as a street and never reports a freeway. Its services come from `entrances(blocks)` in `map-icon-set/campus.ts`, given that full list. The icon set calls the same function with `hud.data.blocks` alone, so its own marks miss shops whose blocks were not loaded at start.
- **`ui-framework`** gives the slot, layout events and tokens. It has no reduced motion setting, so read the media query. M and the tap keep their present path.
- **`game-clock`** gives the instant used for the 120 minute rule.
- **Commitments** come from the player's seats in `messaging-backend` with status `booked` or `kept`: `terms.point`, `terms.start` and `terms.end`. A point is `{key, level, x, y, z}`, with key `outside` or `room/<block id>`. Off-site points, which include work shifts, give no blip. Today nothing lists a player's plans: `plan(actor, id)` needs the id, and `save()` copies the whole store. Milestone 3 adds one read method, `agenda(actor)`, which returns `plan(actor, id)` for each unfinished plan of that actor. Read it again when `revision()` changes or the game minute changes, never on each draw. `commitments-journal` and `personal-agenda` later register their own provider, and this adapter is then removed. Do not take the `personal-agenda` consumer slot, because each name has one owner per actor.
- **Home** comes from the property and housing items through `blips`. The player has no home record today, so no home blip appears until one registers.
- **Own vehicle** comes from the vehicle ownership items through `blips`. Until then this item supplies at most one, the first of these that the player is not in or on: the car last driven in this session, at its live position and forgotten on reload; then the plaza motorcycle, if its key `plaza-motorcycle` is in the saved `keys`, at `cycles.vehicles[1].at`. Other saved `keys` and `taken` entries are permission to drive a shared or stolen car. They do not record a place, so they give no blip.

### Existing code and tests

| Existing | What happens |
|---|---|
| `drawRadar`, `indoor`, `cursor` and the label list `hud.labels` in `src/hud.ts` | Keep. The floor plan, arrow, codes and N are reused. The atlas crop remains only as the fallback |
| `map-icon-set/views.ts` | Correct `radar()` as described under "Provided". `maps.ts` and `tests/map-icon-set.test.mjs` stay. The test's stub already supplies `radarWidth` |
| `tools/things/map-icon-set/check.mjs`, `map-check.mjs`, `fixture.mjs` | Run their campus adapter cases after `radarQA.enabled(false)`, because they assert its marks, and `map-check.mjs` assumes 208 m. Their report of a missing `minimap-radar` owner then clears |
| `tools/things/campus-building-registry/browser.mjs` | Unchanged. It reads building codes by watching `fillText` on `walk.hud.mini`, so keep drawing codes with `fillText` on that canvas and never bake them into squares |
| `tools/things/hud-core-readouts/check.mjs`, `ui-framework/check.mjs`, `localized-text-system/live.mjs` | Unchanged. There is still one `#map`, with the same name, size and tap |
| `subtitles-and-captions/style.css`, `touch-hud-layout` | Unchanged. They hide or size `#map` from outside |

### Test control

None of this exists today. Milestone 1 adds `walk.radarQA` as a getter in the `walk` object of `src/main.ts`, beside `messagingQA`, so it is present only under the existing local `?qa` switch. Each later milestone adds the parts its own checks use.

- `read()` returns the snapshot.
- `enabled(false)` runs this item's teardown alone, and `enabled(true)` runs its setup again.
- `fault('setup' | 'draw')` makes the next setup or draw throw inside its guard.
- `messages(service, now)` points the commitment adapter at a detached messaging service and an instant, and `messages()` returns it to the real ones.
- `hold({x, z, y, yaw, speed, heading, vehicle, floor})` draws from this pose instead of the player's, and `hold()` releases it. A new hold does not set W at once, so easing can be tested. `floor` is the key of a floor that is already loaded, or absent outdoors. Squares then load for the held place, so any point in both cities can be checked without its streets being built.
- `advance(seconds)` advances only the easing and the freeway timers, then draws.
- `settle()` sets W to T and resolves when every wanted square is painted or reported missing.
- `source('city' | 'campus' | 'fixture')`, `fail(key, times)` and `vector(true)` choose the data, force failures, and draw the squares' geometry directly without squares.
- `blips(list)` and `route(value)` stand in for the owners that do not exist yet.

## Coverage

- There is one radar for the local player. It covers every point of Waterloo and Kitchener that `city-map-data` covers, and every building with a floor plan. It has no placed objects and no random draws.
- The present campus file holds 2,391 buildings, 7,344 street lines and 1,070 areas. A script over that file on 24 December 2026 counted 256 occupied squares, taking only drawn shapes and counting all of a shape's points in every square that its bounds touch. The mean is 527 points and the maximum 3,308, in square `0_-1`. The densest block of 4 × 4 squares holds 30,794. Clipping will lower these counts.
- Per street type the file holds: foot 2,976, approach 1,658, road 633, service 604, driveway 516, aisle 477, steps 191, bike 151, fence 68, rail 33, stream 27, hedge 5 and retaining wall 5. Of these, 68 + 5 + 5 = 78 are not drawn and 7,266 are.
- The 444 OpenStreetMap ways are 243 of class `motorway` and 201 ramps. Five of the 243 are Arthur Street South, ref RR 85, which is not in the want, so the freeway rule applies to 243 − 5 = 238 ways.
- These places are used in the checks. All four freeway places lie outside the streets built today, so until milestone 5 they are reached only through `radarQA.hold` with fixture data. Coordinates use the game's conversion `x = (lon + 80.542)·80920` and `z = (43.47 − lat)·111110`.

| Place | x, z | Yaw along the road | Source |
|---|---|---|---|
| Conestoga Parkway, ref 85 | 3549.4, −1160.4 | 0.350 | OSM way 34442230, 90 km/h |
| Conestoga Parkway, ref 7;8 | 1138.5, 6251.7 | −1.119 | OSM way 1310777764, 90 km/h |
| Highway 8 | 11891.8, 6454.2 | 1.075 | OSM way 4001111, 100 km/h |
| Highway 401 | 10198.2, 12179.1 | 3.069 | OSM way 4040111, 110 km/h |
| Fairway ION station | 8103, 5298 | any | OSM node 5030621624 |
| Conestoga ION station | 1029, −3095 | any | OSM node 4770417274 |

## Art direction

- The silhouette is today's circle with a 2 px pale border at the lower left. Inside it, pale roads lie on a dark green-grey ground, buildings are flat blocks and water is muted blue. There are no textures, gradients, shadows or street names. The approved reference to render beside it is the present radar at Arts Quad, from the current build.
- Nothing is copied from GTA. The icons are the project's own from `map-icon-set`.
- Detail falls with width in one way only, the blend from near to far squares between 416 and 448 m, so nothing pops.
- Budgets:
  - The item adds 0 triangles, 0 WebGL draw calls and 0 MB of WebGL textures.
  - Squares are plain RGBA8 canvases. No compressed format applies, because a 2D canvas cannot use one. A near square with its border is 516² × 4 = 1.07 MB and a far one 260² × 4 = 0.27 MB. Keep at most 16 near and 36 far: 17.0 + 9.7 = 26.8 MB. Drop the least recently used that the circle does not touch. This comes on top of the 4096 × 4096 campus picture, about 67 MB, which stays until `full-map-screen` retires it. The source records that squares are painted from are extra, and are not measured.
  - The need fits. A 448 m circle touches at most (⌈448/256⌉ + 1)² = 9 near squares, and a 702 m circle at most (⌈702/256⌉ + 1)² = 16 far ones.
  - Each draw places at most 9 + 9 = 18 square images, during the blend, and at most 6 role blips with 4 service marks from the built-in providers.
  - The drawing budget on Ralph is a median of 1.5 ms and a 95th percentile of 3 ms per radar draw, not counting a draw that also paints a square. Painting one square may take up to 6 ms. These are chosen, not measured, so that a draw every second or third frame at 60 Hz stays a small part of the 16.7 ms. Nobody has timed today's radar draw. In milestone 1, before writing the new drawing, time it at Q and P and record the median and 95th percentile beside these limits.

## Milestones

```json
[
  {
    "title": "Draw the radar from map squares",
    "goal": "Replace the campus picture crop with cached 256 m squares painted from the shared page shape through the campus reader, which is given the full block list kept from start. Time today's draw first. Keep the same width, colours, codes, arrow, north mark, floor plans and tap, add the HUD hook with guarded setup and draw that fall back to today's radar, and deliver the radarQA test control."
  },
  {
    "title": "Widen with speed, further on freeways, and close in indoors",
    "goal": "Pass each vehicle's speed and heading to the HUD, ease the radar width by elapsed time from that speed, the matched freeway and the indoor state, correct the icon set's radar view for a changing width, blend near and far squares, and prove the freeway rule on a fixture of the four mapped freeway sections and a crossing street."
  },
  {
    "title": "Show role blips and nearby services",
    "goal": "Draw waypoint, commitment, home and own vehicle blips that hold to the rim and show height, publish service marks at their doors through the icon set, add the messaging method that lists a player's plans, and connect the commitment, last-driven-car and owned-motorcycle adapters."
  },
  {
    "title": "Draw the live route and open the layer hooks",
    "goal": "Draw drive, foot and transit legs that shorten behind the player and swap cleanly on a new revision, and provide working layer, rim, floor and motion hooks for the items that build on the radar. Move any route line or pennant that the waypoint item already draws on the radar onto these hooks."
  },
  {
    "title": "Cover all of Waterloo and Kitchener",
    "goal": "Add city-map-data as a dependency once it is registered, read every square, freeway, water body and service of both cities from city-map-data, survive slow, failed and late squares, and hold the drawing and memory budgets along the freeways and in the densest squares."
  }
]
```

## Acceptance checks

Common setup: run on Ralph in Chrome through the capture harness, in the way `personal-records.md` describes: viewport 960 × 540, device scale 1, a fresh profile and `?qa`. The case has `when` `2026-12-19T12:00:00-05:00`, `seed` 12345 and `sky` `Clear`. Do not replace `Date.now` alone, because that sets neither the game's date nor its clock. Wait for `document.body` to have the class `ready`, for `walk.things.ready` and `document.fonts.ready`. Then call `walk.freeze()` and await `walk.streaming.drain()`. `walk.step(dt)` advances and draws while frozen. Expect D = 132. If the measured D differs, use the measured value in the formulas. The harness replaces `performance.now`, so check 20 runs on an ordinary `?qa` page. `radarQA` and every hook named below come from this item's milestones, and none exists today.

Pose **Q** is `walk.go(57.8, 58.1, 1.438, 0.084)` in Arts Quad. Pose **P** is `walk.go(268.4, -239.2, 0.534, 0.069)` at University Shops Plaza. The **normal view** is the player camera at that pose. The **wide view** moves the recording camera 20% of the way towards a point 1.4 m above the player's feet, raises it 0.35 m, sets a vertical field of view of 76° and looks 1.2 m above the feet, without changing the player's yaw. Set it after `walk.update` and before `walk.render`, because the update places the camera again. "Held at" means `walk.radarQA.hold` with those values, then `settle()`.

1. **Milestone 1, normal view.** At Q, capture the radar with this item running and again after `radarQA.enabled(false)`, which gives today's drawing. Expect W = 208, the same LIB code and the same arrow and N. The centre of N is 91 × 132/208 = 57.75 px from the centre, at u = 57.75 × sin 1.438 = 57.24 and v = −57.75 × cos 1.438 = −7.65. Compute in a script from the campus file the buildings within 104 m of Q: it gives 9, and all 9 are visible. Blur both captures by 1 px. The mean difference per channel is at most 6 of 255.
2. **Milestone 1, wide view.** At P, capture the wide view, then turn the player's yaw by +1.571 rad in one update and capture again. In the first draw after the turn `read().yaw` equals the camera yaw within 0.001 rad, and a point ahead of the player on the map has moved a quarter turn. The radar's rectangle on screen is unchanged.
3. **Milestone 1, squares against direct drawing.** Hold at Q with yaw 0, 0.4, 0.785 and 1.2, on foot. Capture the 384 × 384 canvas from squares and with `vector(true)`. In each pair the mean difference per channel is at most 3 of 255, at most 2% of pixels differ by more than 64, and no straight line of background colour follows a square's edge.
4. **Milestone 1, edge case.** At Q, call `enabled(false)`, `fault('setup')`, then `enabled(true)`. Expect the game still running, `walk.things.ready` resolved, a diagnostic for `minimap-radar`, today's 208 m radar, the icon set's own marks and a working tap. Call `enabled(true)` again and expect one `#map`, one `#mini` and one draw per HUD update. Call `fault('draw')` and step 0.1 s: today's radar returns in that draw and later steps still run. Enable it once more. Unfreeze, then press M, release it after 2 ticks of 1/60 s (33 ms): the map opens and the game pauses. Press Escape 3 ticks later and expect play to resume with W unchanged.
5. **Milestone 2, normal view.** At Q, call `hold` with vehicle true, freeway fixture off and speeds 0, 5, 13.89, 25, 30 and 45 m/s, settling each time. Expect W of 208, 208, 300.4, 416, 468 and 468 m, each within 0.5 m. Then set speed 0 and settle, set 30, and call `advance(0.6)` once. Expect 468 × (208/468)^0.3679 = 347.3 m. Repeat with 60 calls of 0.01 s and expect the same within 0.1 m.
6. **Milestone 2, freeways.** Load the fixture and hold on each of the four freeway places in Coverage with the listed yaw and heading, vehicle true, at 25 m/s on both Conestoga Parkway sections, 27.78 on Highway 8 and 30.56 on Highway 401. After `advance(0.9)` `freeway` is empty. After a further `advance(0.2)` it names the road. After `settle()` expect 624, 624, 1.5 × (208 + 10.4 × 22.78) = 667.3 and 702 m, each within 0.5. No footpath is drawn, and the freeway line is at least 18 × 132/702 = 3.4 px wide.
7. **Milestone 2, edge case.** With the fixture's crossing street, hold a car at 13.89 m/s on the bridge directly over Highway 8, with a heading 90° from the road, for `advance(5)`. `freeway` stays empty and W is 300.4 m. Put the car on the freeway until the state is on, then on a ramp for 5 s: the state stays on. Move it to a street 100 m away: it is still on after 1.9 s and off after 2.1 s.
8. **Milestone 2, indoors, wide view.** Find the layout whose `b.ref` is `LIB` in `walk.plan.layouts`, take `r = walk.rooms.load(layout)`, call `walk.rooms.enter(r)`, then teleport to `r.lift.x, r.y, r.lift.z, r.lift.angle`, as `tools/things/ui-framework/check.mjs` does. That is the Porter library lift at (−25.07, 6.788, 34.02), level 2. Capture the wide view. Hold at Q outdoors and settle at 208 m. Then hold at the lift with `floor` set to the loaded floor, without settling. After `advance(0.15)` expect W = 100.5 m, and after a further `advance(0.6)` 66.3 m, each within 2%. The floor plan is drawn from the first draw. Repeat with the browser emulating `prefers-reduced-motion: reduce` and expect 65.8 m in the first draw.
9. **Milestone 2, real car.** Sort the parked cars by distance from P and stand 1.8 m to the driver's side of the first one for which `drive.nearby` returns that car. That call needs the player within 2.41 m, beside the doors and on the car's level. The profile needs at least $12 and no open police report. Press E, which opens a panel, and press 1 to get the keys. There is no enter event, so step until `walk.city.drive.car` is set. Hold W for 3.0 s and release. In every draw `read().speed` equals `drive.exitSpeed`, `target` equals the city formula for that speed within 0.5 m, and W never changes by more than 5% per 1/30 s of `p.elapsed`. Record with a camera 12 m above the car, looking down.
10. **Milestone 3, normal view.** At Q, supply a waypoint at P. The offset is 210.6 m east and −297.3 m south, which gives (204.7, 107.5) px, 231.2 px from the centre. It is beyond R = 52.69, so expect a pinned mark at (46.65, 24.49), within 0.5 px. Then supply it at (57.8, 8.1) with yaw held at 0: expect an unpinned mark at (0, −31.73).
11. **Milestone 3, services, wide view.** At P, on foot, pass every block in `public/assets/campus.json` to `entrances` in a separate script, not the loaded blocks, and project the result with the formula in this spec. It gives 119 services, 35 of them within 104 m of P. Every service mark on the radar is within 1 px of its own door position, there are at most 4, and none overlaps the arrow, N, a code or a role blip. Hold at P in a vehicle at 25 m/s: expect no service marks, because the campus file's only driver service is the Shell station at (251.8, 772.4), 1,012 m away. Hold at (251.8, 700) in the same way and expect its `gas` mark and no other.
12. **Milestone 3, edge case.** At Q, supply a waypoint, a home, an own car and four commitments whose `start` is the `GameClock` instant now plus 10, 20, 30 and 40 minutes, all 500 m due north, with the first commitment 4 m above the player's feet. Expect six role blips at one ring position with the waypoint painted on top, no fourth commitment, and `level` 1 for the first. Set the viewport to 480 × 320 touch with D = 76: every mark's corners stay within 36 px of the centre.
13. **Milestone 3, adapters.** Build a detached messaging service with `walk.messagingQA.reset`, as `tools/things/messaging-backend/plans.mjs` does, with its epoch U of 2026-09-17T21:03:00Z. Have two residents, `p0003` and `p0004`, each offer the player a plan at the same library point, key `room/43250626`, level 2. The first starts at U + 130 minutes and the second at U + 132, each 1 minute long, because messaging refuses plans that overlap. Accept both and expect both seats `booked`. Call `radarQA.messages(service, U + 11 minutes)`: the starts are 119 and 121 minutes away, so one commitment blip appears. Move the instant on by 2 minutes and expect two. Withdraw from the first plan, advance the service until the message is delivered, and expect one blip on the next draw. Call `radarQA.messages()`. Then drive a car as in check 9, brake below 0.55 m/s and press E: its blip appears on the draw after `walk.city.drive.car` clears, at the car's position. Last, with `plaza-motorcycle` added to the saved keys and no car driven since a reload, the blip is at `cycles.vehicles[1].at`.
14. **Milestone 4, normal view.** At Q, supply a drive route from Q due north to (57.8, −141.9), which is 200 m, then due east to (257.8, −141.9), 400 m in total. Hold positions 0, 50 and 150 m along the first leg. `routeMetres` is 400, 350 and 250, within 0.5. No violet pixel lies more than 3 px behind the arrow along the first leg. The line is 3.96 px wide, within 1 px.
15. **Milestone 4, layers, wide view.** At P, register one test layer that fills a 60° cone, a red rim at half opacity, a floor function that returns false and a foot leg. The cone lies under the route and the blips, the rim is 4 px wide, and the foot leg is dotted. Make the layer throw: the rest still draws and the owner is reported once. Call each remover twice and expect the capture from before registration.
16. **Milestone 4, edge case.** Supply a route that forms a figure of eight, with the player 20 m before the crossing for the first time. Move through the crossing in 5 m steps. `routeMetres` falls by 5 m at each step within 0.5, and the second loop stays drawn. Move 40 m off the route: the line does not change. Supply a new revision: the next draw shows only the new line.
17. **Milestone 5, normal view.** With `source('city')`, hold on foot at both ION stations in Coverage, at Q, and at the centre of the water record that `city-map-data` names for Victoria Park's lake in Kitchener. In each, `missing` is empty and roads, buildings and paths are drawn. At the lake the pixel 15 px right of the centre matches `#3c6c78` within 8 per channel when the script confirms from the record that this point is water.
18. **Milestone 5, whole map, wide view.** Take every square that `city-map-data` lists, hold at its centre on foot, and settle. Every square is painted or listed as empty in the data, and `missing` stays empty. Write a contact sheet of 24 places spread evenly over the sorted keys, 12 in each city. Repeat check 6 with the real records in place of the fixture. Capture the wide view once at P.
19. **Milestone 5, edge case.** Hold at P and make square `1_-1`, which contains P because 268.4/256 = 1.05 and −239.2/256 = −0.93, fail twice. It shows the ground colour, then paints after the 1 s and 4 s retries. Make it fail four times: it appears in `missing` and the arrow, N and blips still draw. Start a request, move the hold 3 km away, then release the late result: `bytes` does not grow and the present view does not change.
20. **Milestone 5, performance.** Run outside the capture harness, with the browser's own `performance.now`. With `source('city')`, move the held pose along Highway 8 at 27.78 m/s for 60 s, then around the centre of square `0_-1` at (128, −128) in a circle of 100 m radius at 13.89 m/s for 60 s, with all blips and a 5,000 point route. Over at least 1,000 draws `cost` has a median of at most 1.5 ms and a 95th percentile of at most 3 ms among draws that paint no square, and none above 9 ms. `bytes` never exceeds 26.8 MB. Frozen at Q, `walk.info()` read straight after `walk.render()` reports the same WebGL calls and triangles with the item enabled and after `enabled(false)`.

## Out of scope

- `city-map-data` owns the map records, their accuracy, the services and the playable outline.
- `waypoints-and-gps-route` owns setting a waypoint, planning and replanning a route, and the line on the road. `navigation` owns the route search.
- `wanted-display-and-search-radar` owns police blips, cones and the pulse. `transit-map-overlay` owns transit lines and live vehicles. `indoor-floor-maps` owns new floor plans and the floor selector.
- `full-map-screen` and `phone-maps-app` own their own maps, and the first retires the 4096 pixel campus picture. `area-and-street-caption` owns place and street names.
- `map-icon-set` owns the drawings and service mark placement. `touch-hud-layout` owns the radar's size and position on touch screens.
- The housing, property and vehicle ownership items own which home and vehicle belong to the player.
