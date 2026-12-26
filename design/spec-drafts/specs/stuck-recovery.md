# Detecting and fixing a stuck player

## Summary

The game notices when the player's body is caught inside something solid, wedged so that no direction works, below the ground, or shut in a space with no way out. It then puts the player on the nearest spot where a person can stand and walk away. A move of up to 0.60 m is drawn as one quick step. A longer move is covered by a short fade through black, so the player never sees the body jump. Pushing against a wall, sitting, riding, being arrested or standing behind a locked door never counts as stuck. Every rescue is written to a list on the player's own device with the place, the object and the reason, and a tool turns that list into work for whoever owns the broken geometry.

## References

I wrote this draft on 24 December 2026 on a computer that cannot run the game or play video, and without web search. I opened only pages whose address was already known, and I timed no footage. Values marked "chosen" have no outside source. Values marked "Node" come from short scripts run against the project's source and map data on this computer. The ones used in the checks were repeated with the real ground sheet loaded. None are results from the running game.

### How other games and engines do it

- [Valve, Source SDK 2013, `gamemovement.cpp`](https://raw.githubusercontent.com/ValveSoftware/source-sdk-2013/master/src/game/shared/gamemovement.cpp), read 24 December 2026. `CheckStuck` tests the standing position. When it fails, the code tries a table of 54 offsets, small ones first, and prints the name of the object to the developer. Its comment "Don't check again too quickly" goes with a limit of 0.05 s between tries. Take the order (small nudges, then larger ones), the pause between tries, and the habit of naming the object.
- [id Software, Quake, `sv_phys.c`](https://raw.githubusercontent.com/id-Software/Quake/master/WinQuake/sv_phys.c), 1996 to 1997, read 24 December 2026. `SV_CheckStuck` stores the last good position while the body is clear and returns to it when the body is stuck. `SV_TryUnstick` pushes in 8 directions and accepts a push only when the next move really gets somewhere. Take both: a trail of good places, and a test that the new place leads away.
- [Unity, `NavMesh.SamplePosition`](https://docs.unity.com/en-us/engine/current/script-reference/unityengine/ai/navmesh/sampleposition), read 24 December 2026. The nearest point "does not consider obstructions" and may be on another floor. So the nearest spot must also be checked for walls and floors between.
- [Recast and Detour, `dtNavMeshQuery`](https://recastnav.com/classdtNavMeshQuery.html), read 24 December 2026. A nearest-place search can report success and still have found nothing. Treat "nothing found" as its own result.
- [Unreal, `UCharacterMovementComponent`](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/UCharacterMovementComponent), read 24 December 2026. A corrected position is applied at once while the drawn body catches up over a set time. Beyond a set distance the drawn body does not slide at all. Take that split between the real and the drawn position.

I found no source that times how a finished game shows a rescue.

### Timing evidence recorded in this project

- [player-controller](player-controller.md) stepped a [GTA V pavement walk](https://tenor.com/view/lspd-walking-gta-v-video-game-grand-theft-auto-v-gif-17883189) (23 July 2020, 10 fps). The right shoe starts to move at frame 5 (0.500 s) and meets its shadow at frame 8 (0.800 s). One step therefore lasts 0.30 s, which is the length of the drawn step here.
- [loading-screens](loading-screens.md), a draft, covers a direct arrival with 200 ms in and 350 ms out. The fade here uses the same two times, so the game has one kind of cover.

### The present game

On 24 December 2026 I read [the movement controller](../../src/things/player-controller/controller.ts), [its safety checks](../../src/things/player-controller/safety.ts), [main.ts](../../src/main.ts), [physics.ts](../../src/physics.ts), [interiors.ts](../../src/interiors.ts), [travel.ts](../../src/travel.ts) and [the course tool notes](../../tools/things/movement-test-courses/README.md). I then ran these cases in Node with the real controller and physics service.

| Case | Result today |
| --- | --- |
| A crate overlaps the body by 0.20 m | One `repair` event with the reason `overlap`. After that, W and S do nothing, the feet never move and `readMotion().step` stays at its last value. The player is stuck for good |
| A crate overlaps the body by 0.015 m | The controller pushes the body out by itself and sends one `repair` event |
| The feet are put 1.5 m below the field at F | The feet are back at −2.1355 m after one update, with no event |
| A closed pen with 0.32 m from its centre to each wall | The body can move 0.03 m each way. No `repair` event is sent |
| The body is put inside the secure bike cage | It can walk about inside and can never leave |

Three more facts from the code shape this design:

- `transfer` commits through `p.teleport`, which clears the controller's `active` flag. In that frame `controller.pending` is false, so `main.ts` skips the presentation, the camera, the pose and the sound. Outside the isolated branch the picture is one frame old. In the isolated branch the body appears at its new place at once.
- The two test worlds use different branches of `update` in `main.ts`. Field F runs the short isolated branch, and normal play runs the long one. A hook in one does nothing in the other.
- The lab refuses a new solid that is more than 0.020 m into another solid, which includes the ground (`validate` in [service.ts](../../src/things/physics-and-ragdoll/service.ts)). Field F slopes by up to 0.079 m within 4 m, so test boxes must start above the grass.

The controller remembers one safe place only, and forgets it on every teleport. It already repairs shallow overlaps and simple falls through the ground. This item covers what it cannot repair, and records what it can.

## Player experience

I vault off a wall behind a loading dock and land where a bin and a railing meet. For a moment I can't move. Before I have worked out that something is wrong, the student shifts a foot back and stands clear, still facing the same way. I walk on.

Another time a parked van and a fence trap me so tightly that no small step would help. The picture dips to black for about half a second, the way eyes close in a blink, and comes back with the same view direction. I am a couple of metres back the way I came, clear of the van. My bag, my money and the police search are just as they were.

In a bad version the student pops across the pavement, slides through a wall, or is lifted out of a corner I was only leaning on. It is worse still to be thrown out of a locked room that I was meant to break out of. It must not open a door, cross a fence or save time.

## Behaviour and numbers

### Words used here

- The **body** is the controller's upright capsule, 0.29 m in radius and 1.74 m tall.
- An **update** is one call of this item's `update`. The numbers below assume 60 a second, and each contains 2 physics steps of 1/120 s. All timers count active game time from `frame.dt`, so they stop when the game is paused.
- A **request to move** is a walk input of at least 0.10 of full stick, or any walk key. This is chosen to ignore a resting thumb.
- A **query** is one call of the controller's `canStand` or `probeMove`. Reading `phys.height` is not a query.
- A **way out** is a door, gate, lift, stair, ladder or window that some feature can open, break or use, whether it is open, shut or locked. A drop that the body can land on also counts, and so does a ledge that jumping or climbing can reach, and water that can be swum.

### The four ways to be stuck

| Class | What it means | When it is confirmed |
| --- | --- | --- |
| `body` | The controller refuses every step because the body overlaps something, is under a ceiling that is too low, or has no valid floor | 12 refused physics steps in a row (0.10 s) over at least 2 updates |
| `wedged` | The body is valid, the player asks to move, and it goes nowhere | Less than 0.10 m of net movement in 60 updates (1.0 s) of continuous request, and then no exit in any of 16 directions |
| `below` | The feet are more than 3.0 m under `plan.floor(x, z)` with no current room, passage or stair, or the body has been in the air for more than 6.0 s | 12 physics steps (0.10 s) |
| `closed` | The player can walk about, but no route leads out | See "Closed spaces" |

Reasons for the values:

- 12 steps is chosen. It is twice the 0.05 s that Source waits between tries, and too short for most people to try a second key.
- The rule of 0.10 m in 60 updates is the stall rule of [movement-test-courses](movement-test-courses.md), used here unchanged.
- 3.0 m is chosen because it is about one storey, and an underground room or tunnel is excluded by the room and passage test.
- Outdoors the controller already lifts sunken feet to the ground in one physics step (see the table above), so `below` mostly catches a wrong room, a missing level or an endless fall.
- 6.0 s is chosen from the tallest building on the map, which is 82.35 m. At 15.8 m/s² a fall from it lasts √(2 × 82.35 / 15.8) = 3.23 s.

A passenger on a bus or train is exempt (see "When the player is not stuck"). On any other moving body, such as a driven platform, add up `readMotion().relative` over time instead of comparing world positions.

Two more cases count as `wedged` without any key held:

- The body is in the air, or sliding, and has moved less than 0.02 m in 0.50 s. A normal jump cannot do this. Even at the very top of a jump, 0.50 s covers 0.5 × 15.8 × 0.25² = 0.49 m of height.
- The exit test says there is a way, but the player has asked for at least 4 of the 8 compass directions, each for at least 0.25 s, spread over more than 180°, and has moved less than 0.10 m in 3.0 s. This catches a place where the test and the real movement disagree. All three numbers are chosen, so that a player who leans on a wall or a corner never meets them.

### The exit test

Start directly behind the body and work round to both sides in turn, 22.5° at a time, for 16 directions. In each direction:

1. Sweep the body up 0.20 m, which is the controller's step limit.
2. Sweep it 0.30 m sideways. This is chosen as one body radius.
3. Find the floor there and call `canStand`. The floor must be within 0.20 m of the old one.

The first direction that passes ends the test, and the player is not wedged. If none passes, try the existing jump and climb tests in the direction of the request, because a player who can hop out is not stuck. `Walker.grab` changes the walker it is called on, so call it on a copy with `grounded` false. It finds ledges only in `phys.outdoor` and `phys.walls`, never in `phys.furniture` or lab boxes. While crouched, use the crouched shape here.

In Node I ran this test at 1,500 random clear places outdoors within 900 m of the Arts Quad (seed 138). None had zero exits and none had fewer than 4. A body pushed against a long wall had 9 exits out of 16, and one in a square corner had 5.

### Closed spaces

There are two routes to this class.

**Inside a building that has no inside.** Today 2,142 building shapes on the map have no interior (`b.visit` is not set) and stand on the ground (`b.lifted` is not set). If no room or passage is current, `plan.at(x, z)` returns such a shape, the feet are below its roof, and no feature reports a way out there, then the player is somewhere no person can be. There is one exception. If the trail leads into the shape on foot with no break, there is a way in, so write a `suspect` record and move nobody. Confirm after 0.50 s. That time is chosen to cover the handover at a doorway. In Node, the flood test below found no route out of any of the 1,124 shapes it could finish. Another 976 were too large for its limit of 600 cells and 42 had no clear place to stand at the centre. A second run started from the average corner point. It closed 1,090 and found no route out either.

**In a pocket outdoors or in a room.** Look for one only when there is evidence:

- 3.0 s of requests to move, all inside a circle of 1.0 m radius, or
- 8.0 s of requests to move, all inside a circle of 12 m radius.

Then run a flood test. Both pairs are chosen. A wrong guess costs a little calculation and moves nobody.

The flood test works like this:

- Cells are 0.50 m apart. Two cells are joined when the body can rise 0.20 m, cross, and stand with a floor change of at most 0.20 m. That is 3 queries. An edge is tried only towards a cell that has not been reached.
- Always continue from the cell farthest from the start, so open ground is left quickly.
- The space is **open** as soon as a cell is 24 m from the start, or a way out lies within 1.0 m of a cell.
- Before calling it closed, test every refused edge again with the path moved sideways by 0.10, 0.20 and 0.25 m each way, at up to 4 queries a try. If one passes, add that place as a new cell and go on. This finds any gap at least 0.68 m wide, which is the body plus the 0.10 m between tries. The trail rule covers a narrower one.
- If the player walked in, follow their own trail backwards. When every link still passes in reverse, the space is open, whatever the flood said.
- At each cell, also try the climb test above, so a wall that can be climbed counts as a way out.
- The limit is 2,000 cells. At the limit the space counts as open, and a `suspect` record is written.

An open result holds for 30 s within 2.0 m of the same place.

In Node, open ground at the Arts Quad and at the test field F was left after 144 cells, 143 edges and 429 queries. The bike cage closed at about 122 cells and 233 edges (123 and 234 with the ground sheet loaded). A pen measuring 2.0 m by 2.0 m inside closed at 9 cells, 20 edges and 244 queries, most of them sideways tries.

### When the player is not stuck

Do nothing, and set every timer back to zero, while any of these is true.

| State | How to tell |
| --- | --- |
| Sitting, driving, cycling, riding a train or bus, led by a dog, swimming, climbing | `body`, `seat` and `support` in player-activity-state, `owner` in `readMotion()` (only `walker` is watched), and `readMotion().step` standing still while `stall` is 0 |
| Falling after a knock, lying down or getting up | `falls.player` in `ctx.physics.bodies`. Read that field every update, because the body lab replaces the service |
| Detained, cuffed or escorted | `restraint` in player-activity-state |
| Entering, leaving, travelling, or any running action | `action` in player-activity-state |
| A menu, lift panel or phone screen has the keyboard | `focus` in player-activity-state. The controller would answer `denied` here in any case. While the map or the lift panel is open, the normal frame loop does not run `update` at all |
| The ground here has not loaded | `safety.ready` is false for the body's position. The controller waits there and must not be counted as refusing |
| Another feature asked for quiet | `exempt(owner, until)` under Interfaces |

A locked door is always a way out. Someone locked in a shop, a cell or a washroom is for that feature to deal with. No present feature locks a player in. The one lock today, on the repair shop in `repairs.ts`, works only while the player is outside.

### Choosing the spot

**The trail.** While the body is standing, clear, not sliding and not on a moving floor, store a point every 0.50 m of travel. Store the first point at the first valid step. Keep the last 64, which is 32 m of walking. Each point has feet, heading, building, level, support level and support part. A teleport, a car exit, a fall or a rescue by this item adds a break mark, and points before a break are not used to judge sides. The sizes are chosen to reach back past any one obstacle.

**Tests.** A spot is good when all of these hold:

1. `canStand` accepts it, standing up, at the floor found there.
2. In group 1, the floor is within 1.0 m of the player's present height. This is chosen as a step a person could climb down.
3. In group 1, it is on the same side of walls. Trail points pass this by themselves. Take the newest trail point after the last break that is still clear and outside the trap. A sweep from it to the spot, raised by 0.20 m, must pass. If there is no such point, skip this test and record `sided: false`.
4. It is not in water, on a road with a vehicle due within 2.0 s, or nearer to a rail track than the player is now while within 4.5 m of the track. The 4.5 m is the limit already used in `travel.ts`, and the 2.0 s is chosen.
5. It is not inside a building shape without an interior, and not in the closed space. A place belongs to that space when a clear sweep joins it to a flooded cell within 0.50 m.
6. It leads away. A flood from the spot must reach 3.0 m or a way out. On open ground this takes 15 cells and 48 queries (Node). The distance is chosen to be larger than a gap between two parked cars.

**Order.** Take the first group that has a good spot.

| Group | Where | Used for |
| --- | --- | --- |
| 1 | Rings round the feet at 0.10 to 0.60 m in steps of 0.10 m, then 0.75 to 3.00 m in steps of 0.25 m, with 16 directions each, plus any trail point within that ring | `body`, `wedged`, `closed` |
| 2 | Remaining trail points, nearest first | All |
| 3 | In a room, nearest first: 0.80 m inside each of `room.l.doors` when `room.ground` is true, each joint in `room.l.joints` on this level, each portal in `phys.exits`, and 1.59 m in front of each of `room.elevators`, where the lift code puts people | All, indoors |
| 4 | Outdoors: the spiral of `landing()` in `travel.ts`, up to 110 m, with `canStand` and test 6 added | All |
| 5 | The normal start at the Arts Quad, (57.8, 58.1), through the new `recall` callback | When all else fails |

Within one ring, take the spot with the smallest angle from directly behind the body. If two are equal, take the clockwise one. This gives the same result on every run. A building without an interior goes straight to groups 2 and 4.

Group 5 cannot use the existing `go()`. That function ends a phone call, turns a police follow into a search, puts goods down, leaves a dog behind and resets the seat, and with a dog it changes the destination. `recall` does only the loading part. See Interfaces.

**If it happens again.** Count rescues whose start is within 2.0 m of an earlier start or destination in the last 60 s.

- Second time: the new spot must be at least 2.0 m from the last start and the last destination.
- Third time: the same distance rule, starting at group 3 or 4.
- Fourth time: use group 5.

These counts are chosen to end any loop in at most four rescues.

### Showing the move

The real position always changes in one commit. Only the drawing is spread over time.

The drawn position goes through the `bindPresentation` hook under Interfaces. In the commit frame it must return the old place, or the camera and the student jump for one frame.

**A step**, when the spot is at most 0.60 m away and at most 0.20 m up or down. Commit at once, so the keys work at once. Draw the body at `old + (new − old) × s`, with `u = clamp(t / T, 0, 1)`, `s = u² (3 − 2u)` and `T = max(0.30, distance / 1.93)` seconds. The 0.30 s is the measured step above and 1.93 m/s is the walking speed. At 0.60 m, T is 0.311 s. The highest drawn speed is then 1.5 × 0.60 / 0.311 = 2.9 m/s, half of a run. At t = 0 the drawn body is exactly at the old place and at t = T exactly at the new one. One leg takes one step during T, which is π added to `phase` (a full cycle of 2π is two steps, 1.62 m). The camera follows the drawn body by its normal rules. If the player walks during T, their movement adds to the drawn position.

**A blink**, for everything else.

| Part | Length | What happens |
| --- | ---: | --- |
| Down | 0.20 s | Black rises from 0 to 1, evenly. The body stays where it is |
| Commit | One update | At full black, change room if the spot needs it, test the spot again, move the body, and place the camera behind it |
| Hold | 0.10 s | Six updates for the room, the lights and the camera to settle. Chosen. How long `rooms.load` takes has never been measured. It builds the room in one go, and every level at once in some buildings, so the builder must time it here first |
| Up | 0.35 s | Black falls from 1 to 0, evenly |

The total is 0.65 s. The view keeps its yaw and pitch, and the body keeps its heading. No update with `snap` may run, because it sets the feet to `phys.height` and could undo the move. If the new ground is still loading, hold for up to 1.5 s more, then come back up at the old place and try again after 1.0 s. Both waits are chosen. The fade covers the scene only. The HUD, phone and subtitles stay visible, and sound does not change. The fade is not motion, so the reduced-motion setting leaves it alone.

**When the controller has already moved the body**, for example back from under the ground, treat a jump of more than 0.10 m sideways or 0.50 m in height as one of the two cases. Detect it by comparing `readMotion().feet` between updates with the same `generation`, both `supported`, because the lift from under the ground sends no event. The drawn body stays at its last drawn place during "Down" and changes at full black, so the player does not see the jump.

A rescue changes no health, stamina, money, item, wanted level, objective or clock. The distance moved is not counted as walking or running. An open phone has the focus, so the rescue waits until it is closed.

### Work limits

Count queries, not milliseconds, so that a replay makes the same decision at the same update.

| Work | Limit per update |
| --- | ---: |
| Nothing wrong | 0 queries. Compare a few numbers and store trail points |
| Exit test, choosing a spot | 24 |
| Flood test, first 300 edges | 8 |
| Flood test, after 300 edges without a way out | 24 |

In Node a query took 0.03 to 0.10 ms (median) on this computer, so 24 queries are usually 0.7 to 2.4 ms and 8 are 0.2 to 0.8 ms. At the bike cage the 95th percentile was 0.13 to 0.72 ms, and the first queries at a new place are slower still. These runs had no rooms, traffic or drawing. The cost in the game has not been timed. The builder must first time queries in a furnished room, beside the cage and in traffic, and lower the limits of 8 and 24 if check 19 fails.

Leaving open ground takes 429 / 8 = 54 updates, or 0.9 s, in the background. The slowest pocket the evidence rule can find, 12 m in radius, has about 1,810 cells, at most 3,600 edges, and about 192 refused edges with 6 sideways tries each. It takes 300 × 3 / 8 + 3,300 × 3 / 24 + 192 × 6 × 4 / 24 = 718 updates, or 12.0 s.

### The record

Write one record for each rescue, each controller repair of more than 0.05 m, and each `suspect`.

| Field | Content |
| --- | --- |
| `class`, `by` | One of the four classes or `suspect`; `recovery` or `controller` |
| `from`, `to` | Feet to 0.001 m, and `distance` |
| `space` | Building ID and name, level, passage, or `outdoors` |
| `limit` | Owner, ID and part of the solid, from the `contact` of `canStand` at the stuck place. The `repair` event gives only an ID. `moving: true` if the part is `door` or `vehicles`, or if the physics service reads the body as anything but `static` |
| `why` | The controller's reason, such as `overlap` or `ceiling` |
| `asked` | Requested directions and how long |
| `last` | Newest trail point and its age in seconds. Leave the field out when there is none |
| `group`, `sided`, `cells` | How the spot was found |
| `build`, `time`, `count` | Build name, game date and time, and number of times here |

Records of the same class, space and `limit.id` within 1.0 m are one entry with a higher `count`. The IDs of world solids are built from coordinates, so a changed model starts a new entry, and a vehicle gets a new ID wherever it stands. For `moving: true`, compare the part and not the ID. The game's storage refuses `undefined` and NaN, so leave out empty fields and write only finite numbers. Keep 64 entries. When full, drop the entry with the lowest count, and the oldest of those. At about 400 bytes each this is about 26 kB. All sizes are chosen. Records stay on the device. The game sends them nowhere, and they hold no name, account or real-world location.

## States and edge cases

One rescue from start to end:

1. **Watching.** Timers run. A valid step, a real movement or an exempt state clears them.
2. **Confirmed.** Write the record with no `to` yet. The player still has all controls.
3. **Choosing.** The search runs within its limits. If the body becomes free first, stop, keep the record as `self-cleared`, and move nobody.
4. **Moving.** Offer the spot to the controller through `transfer`, then `commit()`. An offer alone moves nothing.
5. **Showing.** The step or the blink plays. No new rescue can start until it ends.
6. **Settled.** Wait 0.50 s before watching again. This is chosen to let the next key press count.

- **The controller refuses.** `transfer` can answer `denied`, `stale`, `duplicate`, `nonfinite`, `blocked` or `busy`. For `blocked`, go to the next spot. For the others, try again after 0.25 s, at most 12 times (3.0 s), and then return to Watching. Every request must carry the `session`, `generation` and `step` that `readMotion()` returns at that moment, and a new token. `denied` means the player may not walk now, for example with the phone open. If the screen is already black, bring it up first.
- **Something moved onto the spot during the fade.** The test at commit fails. Take the next spot while the screen is black, at most 3 times, then come up at the old place.
- **The spot is in another room.** `canStand` judges the current room, so call `rooms.load` and `rooms.enter` for the target at full black, and test then. If it fails, enter the previous room again before anything is drawn. To go outdoors, use `arrivalY` before the fade, because it judges the outdoor place without leaving the room, and `rooms.reset()` at full black. `reset()` unloads an upper floor, so going back means `rooms.load(layout, level)` and then `rooms.enter`.
- **A vehicle, door or lift causes it.** The class rules are the same. Set `moving: true`, so the entry is not reported as bad geometry. A car that hits the player still knocks them down, and this item waits until they are up.
- **People.** The solid tests ignore residents and animals, so a crowd never traps the player here.
- **The player is lying down with no room to stand.** The get-up feature searches 2 m. If it finds nothing it can call `request('no-site')`, and this item then uses groups 2 to 5 with a blink.
- **Crouching under a table.** A place that is only valid when crouched is valid. The exit test uses the crouched shape. The chosen spot must allow standing.
- **Loading a save or arriving inside something.** There is no trail yet. Groups 1, 3 and 4 still work, and the record says `sided: false`.
- **A place that became solid after the player entered**, such as a van parked across a gap. The backwards trail fails, so the flood's answer stands.
- **Fast travel, a new game or a restart during a rescue.** The controller's `generation` changes. Drop the rescue, remove the black layer at once and clear the trail. Late search results carry the old generation and are ignored.
- **Pause during the blink.** The game clock stops and the menu covers the scene. The blink goes on afterwards. If no update arrives for 2.0 s of real time while no menu is open, a normal browser timer removes the black layer. While `recall` is loading, that limit is 15 s. Remove the layer in `onCleanup` too, because the game drops a feature whose update throws. The scene can then never stay black.
- **Low frame rate.** At 10 updates a second one update holds 12 steps. The rule of at least 2 updates stops a single slow frame from confirming anything.
- **Someone tries to use it.** The same-side test, the "behind the body" order and the rule for doors mean that a player who jams themselves against a fence comes back on their own side. When there is no trail, `sided: false` shows it in the record.
- **Damaged saved records.** The game's storage keeps the damaged text, starts this item with no records and refuses later writes for it. Rescues still work, and new records last until the page closes.
- **A hook is missing or setup fails.** Catch the error, write it once to the console and run in `observe` mode, where nothing is moved. A feature that throws during startup stops every other feature, so this one must not throw.

## Interfaces

New code goes in `src/things/stuck-recovery/` and tools in `tools/things/stuck-recovery/`. Everything called new in this section does not exist yet.

`thing.ts` requires `player-controller`, `player-activity-state`, `physics-and-ragdoll` and `capture-harness`. It uses `ctx.rooms`, `ctx.plan`, `ctx.physics`, `ctx.city.cam` (the following camera) and `ctx.controls`. Requiring `physics-and-ragdoll` makes its update run after the physics steps and before the presentation. Read the request to move from `ctx.controls.input` and turn it by `ctx.city.cam.yaw`. It stores its records with `version: 1`, `scope: 'device'`, `accepts` and `save`, and calls `ctx.checkpoint()` at most once every 10 s.

### What already exists and is used

- `readMotion()`, `onMotion()`, `probeMove()`, `canStand()`, `arrivalY()` and `transfer()` on the controller. The controller's tests already use the owner name `stuck-recovery` in [ownership.mjs](../../tools/things/player-controller/ownership.mjs).
- `landing()` in [travel.ts](../../src/travel.ts) and `plan.at()` for building shapes. `landing()` uses `phys.blocked`, which does not see lab boxes, so `canStand` must judge every spot as well.
- For ways out: street doors in `plan.entries.at(x, z)` and `room.l.doors`, openings to the next building in `room.l.joints`, `rooms.elevators`, `phys.stairs` and `phys.swimmable`. `phys.exits` holds only the portals to passages and bridges, not street doors.
- `read()` in player-activity-state. No new owner is needed there, because `transfer` asks whether `walker` may move. The name `recovery` belongs to [the hospital code](../../src/recovery.ts), so do not reuse it.

### Changes requested in existing files

| File | Change | Must stay the same |
| --- | --- | --- |
| `player-controller/controller.ts` | A read-only `stall`: refused steps in a row. It goes up only where `commit` returns after `fault()`. A direct `validateCandidate` call does not count. It is 0 after a valid step, after `reset()`, while another owner moves the player, and while the ground is loading | Order and number of all motion events, and the output of `readMotion()` |
| `player-controller/controller.ts` | `bindPresentation(owner, fn)`, called inside `presentation()` after the position is worked out and before `soles.prepare`. `fn` may change `x`, `y`, `z`, `phase`, `moving` and `speed` of the copy. In the frame of this owner's own commit it must also run, on a copy, before the early return for `!active`. One owner at a time; returns a remove function | With nothing bound, the same pose as today |
| `player-controller/controller.ts` | Two flags. `shown` is true from the bound owner's commit to the next `frame()`. `cut` can be set by `fn` for one frame | Both false by default |
| `main.ts`, long branch | Run the block after `host.update` when `controller.pending` or `controller.shown` is true. Pass `controller.cut` to `chase.tick` where it now passes `false` for `snap`. With `shown`, call `recovery.step` with the present position, so the rescue is not counted as running | The order: host update, `recovery.step`, sound, presentation, camera, pose. Nothing changes for other teleports |
| `main.ts`, isolated branch | Pass `controller.cut` to its own `chase.tick` in the same way. Field F uses this branch | The same picture when nothing is bound |
| `main.ts` | A `recall(x, z)` callback for group 5, given to this item through a `WeakMap` keyed by the player, the way `controllers` works. It awaits `session.move` and `terrain.loadStart(x, z, 410)` and returns `arrivalY(x, z)`. If that fails, it loads the old place again and returns nothing | `go()` and all its callers |
| `travel.ts` | `landing(phys, x, z, accept?)`, where `accept` can refuse a spot | All present callers, which pass no `accept` |

`recall` runs only at full black. Once the old place is unloaded, `session.supported` stops every update, so finish the rescue when the promise settles and not in an update: `rooms.reset()`, `transfer`, `commit()`, then come up.

Milestone 1 needs all of these except `recall`, which comes in Milestone 2. Until then, a search that reaches group 5 ends as `refused`.

`stall` is needed because the gap between `phys.bodies.tick` and `readMotion().step` also grows during a climb or a swim.

Other code also moves the player directly with `p.teleport`: `pet-walk.ts`, `fleet-world.ts`, `main.ts`, `cabins.ts`, `life.ts`, `cycles.ts`, `driving.ts`, `interiors.ts`, the climb out of water in `physics.ts`, `falls.ts` and `cars.ts` in physics-and-ragdoll, and several test files. Each one resets the controller. Treat a changed `generation` that this item did not cause as a break in the trail, never as a fault.

### What this item provides

```ts
type StuckClass = 'body' | 'wedged' | 'below' | 'closed' | 'suspect'
interface StuckRecovery {
  read(): { state: 'watching'|'confirmed'|'choosing'|'moving'|'showing'|'settled',
            class?: StuckClass, mode: 'fix'|'observe', entries: readonly StuckRecord[] }
  on(fn: (e: { kind: 'confirmed'|'rescued'|'self-cleared'|'refused', record: StuckRecord }) => void): () => void
  exempt(owner: string, until: () => boolean): () => void
  request(reason: 'no-site'): boolean
  wayOut(owner: string, near: (at: Vec, radius: number) => boolean): () => void
}
```

- `exempt` is for lifts, carrying people, custody scenes and cutscenes. It ends when `until()` returns true, when it is removed, or when its owner stops.
- `wayOut` lets a feature say that a way out lies near a point. This item itself reads the sources listed above. A feature that adds a breakable window, a gate or a private home adds its own answer.
- No wishlist entry depends on this item today (2,178 checked). The drafts `grapple-and-holds`, `carry-people-and-animals`, `crouch-and-sneak` and `bail-from-moving-vehicle` may call `exempt` later.

### Test controls and tools

On localhost with `?qa`, the item starts in `observe` mode. The movement courses and the existing controller checks therefore see no new transfers and keep their results.

`walk.stuckTest` offers:

- `mode('fix' | 'observe')`, `read()`, `trace()`, `clear()`
- `place({ feet, yaw, building?, level? })`, which clears the trail, moves the player with `p.teleport`, enters the room when one is named, and draws once without an update
- `advance(seconds)`, which calls `walk.update(1/60)` in a loop. Like that call, it ignores a pause
- `barriers(boxes, layer)`, which adds boxes to a copy of the `outdoor` or `furniture` grid and puts the old grid back on `clear()`, as the `slc-ledge` course does. Only `outdoor` gives ledges. A room change replaces `furniture`, so those boxes are gone after one
- `exit(at)`, which registers a test way out through `wayOut`
- `measure(now)`, for the timing check

It registers with the capture harness under `stuck-recovery`, with `prepare({ mode })`, `ready`, `observe` and `dispose`. The harness accepts features only on pages that it started, where `window.__take` exists.

Tools:

- `check.mjs --milestone N --out DIR` runs the acceptance checks, in the way of the controller's `check.mjs`.
- `list.mjs FILE...` joins exported records from several devices. It sorts by count, leaves out `moving: true`, and prints for each entry the place, the building and level, the blocking part, and the `walk.stuckTest.place(...)` line that puts a person there. With `--courses DIR` it adds the failures in the `report.json` of a course run. `readCourseFailure(id)` in [compare.mjs](../../tools/things/movement-test-courses/compare.mjs) is no use here, because it keeps failures only in the memory of the comparing process.
- `audit.mjs --part K/N --out FILE` searches the map for traps without a player. See Coverage.

## Coverage

The rules hold everywhere the player can walk, in every loaded area, room, level, passage and vehicle stop. They contain no list of places, so later areas are covered too.

| Place or situation | Rule used | Milestone |
| --- | --- | --- |
| Open ground, streets, campus paths, parks | `body`, `wedged`, `below` | 1 and 2 |
| Between parked vehicles, bins, furniture, railings | `wedged` | 2 |
| 211 enterable buildings, every loaded level | All, with groups 1 to 3 | 3 |
| 2,142 building shapes without an interior | `closed` by shape | 3 |
| Stairs, tunnels and passages between buildings | All, with `space` naming the passage | 3 |
| Pits, courts, fenced yards, roofs | `closed` by flood. A roof with a survivable drop is open | 3 |
| Station platforms, terminal, receiving docks | All, with the track and road tests | 3 |
| After car, bike and bus exits, falls and travel | A break in the trail, then all | 2 and 3 |

`audit.mjs` finishes the map in Milestone 4. It loads the same map data as `tests/world.mjs`. That file has no ground sheets, so the tool adds them for each 256 m tile, as `routes.test.mjs` does. It has no traffic, moving doors, streaming or late models, so a clean result does not prove the running game clean. In Node the 2,142 shapes took about 7 minutes with a limit of 600 cells, so expect longer without one. The starting points are:

- both sides of every entrance, on every level
- every fast-travel place, seat stand-up spot and vehicle exit spot
- 10,000 clear outdoor places from seed 138, over the whole playable area (1,300 m round (−21.24, 30.51), plus its extended edge)
- the centre of every building shape without an interior, now with no limit on cells

At each point run the exit test and the flood. List every enclosed pocket that a jump, a drop or a vehicle exit could put the player in, every zero-exit point, and every shape that turns out to have a route out. A person then marks each entry as fixed, reported to the owner of the geometry, or accepted with a reason, in `known.json`. A later run fails only on new entries.

## Art direction

This item has nothing of its own to look at except the black layer. It is one full-size element placed directly after the canvas and before the HUD, so the HUD is drawn above it. Its colour is `#000000`, it ignores the mouse and touch, and it is hidden from screen readers. No icon, text, sound or flash marks a rescue. The step uses the student's normal walking pose. Nothing here changes between full and reduced graphics detail.

## Milestones

```json
[
  {"title":"Free a body caught inside something solid and record it","goal":"A player whose steps are refused for 0.10 s, or who is below the ground, is moved to the nearest good spot with a drawn step or a blink, and one record names the place and the solid."},
  {"title":"Tell a wedged player from one who is leaning on a wall","goal":"A player who can go nowhere for 1.0 s in any direction is freed, repeats end within four rescues, and walls, corners, seats, rides, custody and the movement courses never cause a rescue."},
  {"title":"Get out of closed spaces, wrong rooms and levels","goal":"A player shut in a building without an interior, a pit or a closed pocket is moved to the right side, level and room behind a blink, while any door, locked or not, means no rescue."},
  {"title":"Check the whole map, keep the records and stay fast","goal":"The audit covers every entrance, building shape and 10,000 outdoor places, records survive a reload and become a sorted repair list, and normal play costs at most 0.05 ms per update."}
]
```

## Acceptance checks

None of these checks has been run in the game. Numbers marked Node were worked out with the project's code outside the game. `walk.stuckTest` does not exist yet, so Milestone 1 must deliver it with its hooks before any check can be set up.

**Common setup.** Build and open the page as the controller's [check.mjs](../../tools/things/player-controller/check.mjs) does. Use a fresh page for each check, `?qa`, and `prime` and `settle` from the capture harness with `when: '2026-06-16T12:00:00-04:00'`, `seed: 138`, `sky: 'Clear'`, 960 × 600, desktop and no saves. Setting `Date.now` alone does not set the game's date. For Field F use the pose `[588.2, 172.3, 0, .18]` and the fixture `'player-activity-state': { isolate: true }`. For other places use a pose near them and no fixture. Then call `walk.stuckTest.mode('fix')`. Run time with `walk.stuckTest.advance`.

**Field F.** `await walk.controllerTest.reset('F', boxes)` puts the feet at 588.2 m east, 172.3 m south, −2.1355 m high, yaw 0 (north), pitch 0.18. Only then wait for the harness gate `player-controller/ready`, which throws while no test scene is active. Add boxes later with `walk.controllerTest.scene(boxes)`. To remove one, call `walk.bodyLab.traceSteps(true)` once, then `walk.bodyLab.command(walk.bodyLab.tick / 120, { kind: 'remove', id })`, and run one update. Box positions below are east, up, south of that point, and boxes are given as centre and half size. Their undersides are 0.10 m above the feet, because the lab refuses boxes that cut into the slope. The **wide view** has its eye at (595.2, 3.8645, 177.3) and looks at (588.2, −1.1355, 170.3) with a 55° field of view. The **player view** is the normal camera behind the student. `walk.controllerTest.record(true)` and `record(false)` save these two, but only from the 3D canvas. The black layer is an HTML element, so read its computed `opacity` and take a page screenshot to see it.

1. Milestone 1, player view. At F, advance 0.50 s, then place `crate` at (0, 1.1, −0.59), half (0.5, 1, 0.5). Its near face is at −0.59 + 0.5 = −0.09 m and the front of the body is at −0.29 m, so they overlap by 0.20 m. Hold W. The class is `body` at update 6 (12 steps, 0.10 s). The search needs 17 queries for the rings, 1 for the side test and 48 to lead away (Node), which is 3 updates, so the commit comes by update 12 (0.20 s). The feet move to 0.20 m south, at 172.500 m ± 0.001 (Node). The drawn body is at 172.400 ± 0.005 m when 0.15 s of the step has passed, and arrives at 0.30 s. Release W and hold S for 1.0 s. The student walks 0.95 × 1.93 − 0.193 = 1.6405 m (Node) to 174.140 ± 0.002 m. Save a picture every 0.05 s.

2. Milestone 1, wide view. Repeat check 1 from the wide eye. No picture shows two students, a student inside the crate after the step, or a jump of more than 2.9 m/s ÷ 60 = 0.049 m between two updates. The commit update itself draws the old place, and its camera moves by no more than that. Exactly one record exists, with `by: 'recovery'`, `limit.id: 'crate'`, `why: 'overlap'` and `distance: 0.2`.

3. Milestone 1, edge case, far spot. Player view and wide view. At F place `big` at (0, 1.1, 0), half (4, 1, 4). Before the blink the player camera is inside this box, so judge that view only afterwards. No ring up to 3.00 m is clear and the trail is inside the box. The 4 m ring of `landing` is still inside, because 4 is less than 4 + 0.29. The first spot of the 5 m ring is clear. The student arrives at 593.2 m east, 172.3 m south, −2.1665 m high (Node), after a blink. Black is 0 at the start, 1 at 0.20 s, still 1 at 0.30 s and 0 at 0.65 s, each ± 1 update. The position changes only while black is 1. Yaw and pitch before and after are equal within 0.001 rad.

4. Milestone 1, edge case, repairs by the controller. Three runs at F. (a) `crate` at (0, 1.1, −0.775), half as in check 1, overlaps by 0.015 m. The controller moves the body 0.015 m by itself and sends one `repair` event (Node), with no rescue, no blink and no record. (b) `stuckTest.place` with the feet 1.5 m too low, at −3.6355 m. After one update the feet are at −2.1355 ± 0.001 m (Node). One record has `class: 'below'` and `by: 'controller'`, and the drawn body changes place only under full black. (c) Call `walk.controllerTest.signal({ candidate: [NaN, 0, 0] })`. The controller sends one `repair` event with the reason `nonfinite` and the feet stay where they are. `stall` stays 0, no record is written, and no drawn value is ever NaN. (Do not set `walk.p.x` to NaN. The map loader sees it first and stops the update.)

5. Milestone 1, edge case, refusal and pause. Four runs. (a) Repeat check 3. During the fade, at 0.10 s, place `second` at (5, 1.1, 0), half (0.5, 1, 0.5). The test at commit fails. The next spot on the 5 m ring is used, still under full black, at 592.955 m east, 173.845 m south, −2.1832 m high (Node). (b) In the cage of check 12, run the page with the harness's `__take.advance(tick)`, which obeys a pause. (`stuckTest.advance` does not.) In Milestone 1 start the blink with `stuckTest.request('no-site')`. Open the map with M at 0.10 s of the fade, wait 3 s and close it. The blink goes on from where it stopped. (c) There again, await `walk.go(57.8, 58.1, 1.438, 0.084)` at 0.10 s, then run one update. The black layer is gone and the student is at the Arts Quad with no late move. (d) On a page opened without the harness, whose timers are real, start the same blink and call `walk.freeze()` while the scene is black. The layer is gone after 2.0 to 2.5 s.

6. Milestone 2, player view, no false alarm. At F place `wall` at (0, 1.1, −1), half (3, 1, 0.1). Hold W for 5 s. The feet stop at −1 + 0.1 + 0.29 = −0.61 m, at 171.69 m south. The exit test finds 9 of 16 directions (Node) and stops at the first. From Milestone 3 on, the flood also starts after 3.0 s and reports open 54 updates later. Add `side` at (0.5, 1.1, 1.2), half (0.1, 1, 2), and hold W and D for 5 s. The feet stop at 0.11 m east with 5 exits (Node). There are no records and no transfers.

7. Milestone 2, wide view, wedged. At F build a pen with its inner faces 0.32 m from the centre. The boxes are `n` (0, 1.1, −0.37) and `s` (0, 1.1, 0.37), half (0.42, 1, 0.05), and `e` (0.37, 1.1, 0) and `w` (−0.37, 1.1, 0), half (0.05, 1, 0.3195). Hold W until the screen is black, then release it. The feet stop at 0.32 − 0.29 = 0.03 m north. The class is `wedged` after 60 updates and an exit test. The outer face is at 0.42 m, so a clear body must be at least 0.71 m from the centre. Ring 0.60 m gives 0.57 m and fails. Ring 0.75 m gives −0.03 + 0.75 = 0.72 m, directly behind. The student goes to 173.020 ± 0.001 m south (Node). The commit comes within 1.5 s of pressing W and the picture is fully clear within 2.0 s.

8. Milestone 2, edge case, repeats. After check 7, remove the pen (a new box may not touch an old one), build it again round the student and hold W as before. Do this three times within 60 s. The second start is (588.2, 172.99). The first spot at least 2.0 m from the first start and the first destination is on the 2.00 m ring, due west, at (586.2, 172.99). The third search starts at group 4 and gives (584.2, 172.96), on the 2 m ring of `landing` (all Node, ± 0.002 m). The fourth uses `recall` and ends at the Arts Quad start, (57.8, 58.1). Drain the harness's loads while `recall` runs. A held item and a wanted level set before it are unchanged after it. The records show one count for each. In a separate run, wait 61 s between pens. The second rescue then uses the nearest ring again.

9. Milestone 2, edge case, climbable box. At F use `stuckTest.barriers(boxes, 'outdoor')` to build the pen of check 7 with walls 1.20 m high. The north one is 0.70 m by 0.70 m, centred 0.67 m north, so that the game gives it a ledge. A lab box or a `furniture` box would have none. The climb limit is 1.84 m. Hold W for 3 s without jumping. No rescue happens, because the climb test on a copy of the walker succeeds. Press Space. The student climbs and stands 1.20 m up, 0.58 m north of F (Node).

10. Milestone 2, player view, legal states. In MC on level 2, stand at (−140.108052, 3.973, −201.946689), yaw 2.034950. Press E, sit for 20 s and press E again. Then replay the course cases `ion-depart`, `ion-shut`, `dock-rail` and `lake-return` with the fixture `'stuck-recovery': { mode: 'fix' }` added, because the course tool itself has no such switch. (`pac-pad` cannot serve here. Its start overlaps a 23 mm tile, and the course refuses it before any key is sent.) At F, set `walk.controls.activity.sync('custody', { restraint: 'cuffed' })` and hold W for 20 s. This works only there, because normal play resets the value on every update. Last, open a lift panel and call `walk.update(1/60)` for 20 s, because the normal loop stops while the panel is open. No records and no transfers by `stuck-recovery` appear.

11. Milestone 2, course results. Run `node tools/things/movement-test-courses/check.mjs --out DIR` and the controller's `check.mjs` for its milestones 1 to 3, once on this build and once on the commit before this item, because the item has no off switch. The course tool ends with code 2 for failures it already knows, so compare the two reports. All results are the same. The default `observe` mode writes a record for the controller's `repair` case and moves nobody.

12. Milestone 3, player view, building without an interior. In the real world, with the page started at the pose (−106.68, 160.05), call `place` with the feet at (−102.985, 1.345, 158.520), yaw π/2 (west), inside the secure bike cage (building 996674217). Hold no key. The class is `closed` after 0.50 s. The commit comes by 0.80 s and the student stands at (−106.681, 1.283, 160.051) ± 0.002 m, which is the 4 m ring of `landing` (Node). Then hold W for 1.0 s. The student walks west to 108.319 ± 0.005 m west of the origin (Node). The record names the building.

13. Milestone 3, wide view, the same case. Put the eye at (−112, 6.5, 168), looking at (−105, 2.0, 159), 55° field of view. The student is inside the cage before the fade and outside it after. No picture shows the student in the cage wall. The gate of this cage is locked and no feature opens it (`bike-cage.ts`), so it is a true closed space. If a later feature opens the gate, it must add a `wayOut`, and this check moves to another shape from the audit.

14. Milestone 3, edge case, pocket and gap. At F build a pen with inner faces 1.00 m from the centre: `n` and `s` at (0, 1.1, ∓1.05), half (1.1, 1, 0.05), and `e` and `w` at (±1.05, 1.1, 0), half (0.05, 1, 0.9995). Hold W for 1.5 s, then S for 1.6 s, then release. The student is at 1.00 − 0.29 = 0.71 m south. The flood ends with 9 cells and 244 queries, or 31 updates (Node). Nearer spots inside the pen are clear, but they belong to the closed space. The nearest good ring is 0.75 m, directly behind, at 0.71 + 0.75 = 1.46 m, which is past the outer limit of 1.10 + 0.29 = 1.39 m. The student goes to 173.760 ± 0.001 m south, −2.1574 m high (Node), within 4.5 s of the first key. Repeat with `e` replaced by two boxes that leave a gap of 0.70 m centred 0.35 m south: `e1` at (1.05, 1.1, −0.49975), half (0.05, 1, 0.49975), and `e2` at (1.05, 1.1, 0.84975), half (0.05, 1, 0.14975). The gap lies between two rows of cells. The sideways test finds it (Node), and nobody is moved.

15. Milestone 3, edge case, locked door and levels. Use both views, with the wide eye 6 m from the student and 3 m up. (a) No feature locks a player inside a room today, so build the closed pen of check 14 at F and add `stuckTest.exit` at its east wall, (1, 0, 0), as its locked door. Repeat W for 1.5 s and S for 1.6 s for 30 s. No rescue happens. (b) In MC at the place in check 10, use `stuckTest.barriers(boxes, 'furniture')` to put a box 1.0 m wide, 1.0 m deep and 2.0 m high over the student's front half. The new place is on level 2 of MC, within 3.00 m, with `rooms.active` unchanged and the feet on a floor within 1.0 m of 3.973 m. (c) At the same place, put the feet at 2.973 m. The controller or this item brings the student back to 3.973 m on level 2, never to level 1 or outdoors.

16. Milestone 4, whole map. Run all parts of `audit.mjs` twice with seed 138. Both outputs are the same, byte for byte. The report covers all entrances of 211 enterable buildings, all 2,142 building shapes without an interior and 10,000 outdoor places. The 1,124 shapes that closed in Node still close from the same starting points. Every entry is in `known.json` with its decision. Visit the five entries with the highest risk in the game, take a player view and a wide view of each, and record the rescue.

17. Milestone 4, player view and wide view, long play. Play two hours in `fix` mode through campus, plazas, a station, ten buildings and twenty car exits. Every rescue must come from a real trap, seen in its two pictures. A rescue of a player who was not trapped fails the check.

18. Milestone 4, edge case, records. Cause the traps of checks 1, 7 and 12, each twice, 61 s apart. There are three entries, each with a count of 2. Reload. The three entries are still there. Fill the list to 65 with test entries. It keeps 64 and drops the oldest entry with the lowest count. `list.mjs` prints them by count, and the printed `place` line for check 12 leads to the cage. Damage the text under `waterloo.thing.1.stuck-recovery` in local storage and reload. The game starts, the list is empty, and the damaged text is still there. A new rescue works, and its record is gone after the next reload. The browser's network log shows no request from this item.

19. Milestone 4, performance. On an idle release machine, with the harness's pristine seeded page, run `stuckTest.measure`: 20 pairs of 1,200 updates of walking at F, with and without this item, in alternating order. Normal play costs at most 0.05 ms per update at p95, chosen as one fifth of the controller's 0.25 ms per physics step. The flood from F leaves open ground in 144 cells and 54 ± 2 updates, at no more than 1.0 ms per update at p95. Choosing a spot costs at most 3.0 ms per update at p95. All three time limits are chosen, and none has been measured in the game. Also report, without a limit, the longest `rooms.load` at full black. Fifty blinks in a row leave no extra elements, listeners or textures.

## Out of scope

- Repairing the broken geometry. This item only reports it, and the owner of each model or collision shape fixes it.
- Stuck residents, animals, cars, bicycles and dropped items.
- Getting up after a fall, which belongs to [player-ragdoll-and-get-up](player-ragdoll-and-get-up.md), except when that feature asks for help.
- Hospital recovery, death and arrest.
- Opening, breaking or picking doors, and any help with a room that is locked on purpose.
- An "unstuck" button or menu entry. The game should notice by itself.
- Sending reports over the network, or showing the list to a player.
- Traps in a story sense, such as an objective that cannot be finished.
