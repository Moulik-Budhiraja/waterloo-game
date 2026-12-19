# Porter self-check reach

The existing test establishes a distance from an assumed seated shoulder. The game offers no seated or checkout action here. Keep the 206 mm example as a geometry check. To test playability, require a reachable base, a pose the game can enter and a hand that makes contact.

The [library FAQ](https://libanswers.uwaterloo.ca/UsetheLibraryandServices/faq/40281) places the machines at the elevator end of the circulation desk. The game matches that location. The FAQ gives no dimensions. I used the same asset as the earlier sector-0_0-model-placement report and measured the installed mesh, room and collision barriers independently.

## Replay

From the synchronized source root, run this standalone probe outside the release suite. Omit TRACE to skip saving the measurements. ASPECT defaults to 1. I also tested 1.77778 and 0.5625.

```sh
TRACE=../reach.json node --test tools/world/findings/porter-self-check-reach/replay.mjs
```

**Trigger.** Start 1.2 m beyond the moving stop in the entry hall. Walk forward for 48 frames at 60 Hz with two physics steps per frame. Release for 62 frames. Use camera pitch 0.145 radians and face the machine. Press the action key and tap the projected Start centre at frames 48 and 110. Neither input gives an offer or changes the display.

**Alternative.** Start 0.610 m to either side and turn inward by 0.47 radians. The avatar blocks the straight chase view of the button. Both angled views clear it. The taps still do nothing. The adjacent flat comparison moves the fixture 3.75 degrees around the desk in memory only.

**Aftermath.** Walk through room points (-3.55, 5.5) and (-3.55, 1.2) to the lift call point (-4.601, 0.654) in metres. The lift becomes available. Reverse the route to the approach start and the lift offer clears. All six walks stay on floor 2.

## What the distances mean

All lengths below are game millimetres. The slab top is 1154 above the floor. All three button faces share the same centre and lower midpoint. Only the first face is visible. With the shoulder 1040 high and centred laterally, I measured the following straight distances.

| Shoulder position | Centre | Lower midpoint |
|---|---:|---:|
| 206 outside the joint lip | 644.675 | 625.604 |
| Over the 290 radius static stop, 227.129 out | 657.583 | 638.803 |
| Over the 300 radius moving stop, 237.134 out | 663.842 | 645.200 |
| Moving stop with the unit 10.656 closer | 657.179 | 638.390 |
| Adjacent flat moving stop, 238 out | 657.307 | 638.521 |

Both lower corners measure 648.567 at the joint moving stop. The centre crosses 650 at 214.803 out. The probe accepts 214.7 and rejects 214.9 for shoulder distance. It rejects a capsule centred 206 out even though that distance test passes. A shoulder directly above the moving stop needs 22.331 forward displacement. The sampled end positions require 22.6 to 26.2 when their lateral offsets are retained. These are geometric bounds. They assume no lateral lean and say nothing about knee space or joint limits.

The joint projects 11.315 farther than the flat. The pad, printer and stand touch the slab with at least 10.656, 162.040 and 292.730 of forward support respectively. Moving the whole unit by the pad margin still leaves the centre beyond 650. The scanner window has a clear ray to the pad. From the assumed shoulder, the counter intercepts the ray to the pad and the printer intercepts the ray to the receipt centre.

| Joint approach | Settled shoulder offsets from lip, L / R | Shoulder distances to centre, L / R | Closest hand vertex to centre during walk |
|---|---:|---:|---:|
| Straight | 215 / 215 | 443 / 458 | 741 |
| From left | 129 / 303 | 334 / 559 | 704 |
| From right | 298 / 125 | 550 / 333 | 630 |

The standing shoulders settle at 1461 high and the wrists at 903. Head and shoulder rays clear the desk and hardware at both sampled frames. Straight shoulder paths at those frames clear the printer and scanner bounding boxes by at least 292 and 40 respectively. I sampled every 2 mm or less and subtracted 1 mm. These rays have zero thickness. The head bone approximates eye position. The hand samples use skinned vertices with the hand as the first bone influence. They measure the animation at frame boundaries, without a simulated reach.

The trace records right, height above floor and outward displacement from the axial lip in that order. Each distance array alternates centre and lower midpoint for states 0, 1 and 2. The run starts and route ends use room coordinates in mm. Route goals use metres and yaw uses world radians. Values rounded to 0.001 mm help reproduce the cutoff. Mesh precision, frame timing, camera and body pose limit their interpretation.

Follow-up: At the lift end of the Porter desk, approach from the right as above. On frames 47 through 51 the right hand crosses the recessed front. At frame 50 the leading vertex is 42.3 mm inside at height 818. It also clips the flat by 41.2 mm. Limit arm swing against nearby furniture and replay both sides before changing the machine placement.
