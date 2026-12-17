# Waterloo Walk

Explore the University of Waterloo in a third-person browser game. The walk covers a 1.2 km radius around the campus core and extends through Waterloo Park to Silver Lake and Perimeter Institute.

Walk into a lecture hall, take the ION to the park or play table tennis on campus. The sun and weather follow Waterloo by default. Open the map to choose a different time or weather, or go back to live conditions.

## Run locally

Use Node.js 24 and a WebGL 2 browser. The repository includes the built terrain, buildings, lighting and characters. You can play without Blender or a university login.

```sh
npm ci
npm run build
npm start
```

Open [localhost:4173](http://localhost:4173). To serve the same build on a connected Tailscale interface, use `npm start -- --tailnet` and open the address it prints.

## Join the world board

Anyone can follow the [Waterloo city board](https://world.moulik.dev/). To contribute, accept an invitation with push access to this repo and open the latest main branch in T3 Code. You need Node 24, OpenSSH and an Ed25519 or RSA SSH key on your GitHub account.

Give your agent [SKILL.md](https://world.moulik.dev/SKILL.md) and say “Use this skill to complete one Waterloo task with my T3 account and submit it for review.” For parallel work, specify a total budget and a concurrency limit, for example four tasks with two agents at once. The [worker guide](tools/world/README.md) covers setup and troubleshooting.

## Controls

| Action | Keyboard and mouse |
| --- | --- |
| Walk or run | WASD, hold Shift to run |
| Turn the camera | Drag or use the arrow keys |
| Zoom | Scroll |
| Jump | Space |
| Use a nearby object | E |
| Pause and open the map | M or Escape |
| Travel with the map open | 1 through 0 |

On a phone, use the stick to walk, drag to look around and tap the prompts to interact.

## Check a build

Run `npm run check` and `npm test` for type, geometry and movement checks. After building, `npm run verify` plays through the game in desktop and touch layouts using an installed copy of Google Chrome.

## Reconstruction

[Sources and methods](REFERENCES.md) covers the aerial photography, laser measurements, floor plans, camera matching and sound credits. The survey tools take their original reference files as inputs. The game uses the resulting meshes, maps and fitted measurements. Details and access routes are still being checked against real places.
