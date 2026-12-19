# Can the walk resolve a warning at Platform 3 west?

The footage cannot settle whether the bend has a warning. A dark strip can survive the camera angle even when the detail that distinguishes a patterned surface disappears. Across ten held-out frames, the fine pattern never cleared the local variation test, even on a level panel turned to follow the curb. The stop number at this end is unreadable. Keep the ground evidence request open.

## Which crossing is visible?

In the [recorded walk at 2:03:20.292](https://www.youtube.com/watch?v=9-C4h0HFZg0&t=7400s), the inset at (1020, 555) is beside the **east end of the Platform 4 canopy**, near stop 1223 on the approach to the central crossing between the two pairs of bus platforms. The [GRT stop diagram](https://www.grt.ca/media/z1vbothz/uw-station.pdf) and [platform map](https://www.grt.ca/media/kprjkvbu/connect-to-go-validator-map_uw.jpg) put this stop on the parking side of Transit Plaza Road, west of the turn towards Platforms 5 and 6. The route 201 sign, lamp and end pier are visible. At [2:03:47.786](https://www.youtube.com/watch?v=9-C4h0HFZg0&t=7427s) the facing shelter reads Platform 3.

Intersecting the first ray with the surveyed Platform 4 top gives (u, v) = (61.81, 19.25) m, about 6.6 m short of its east end at 68.4. The lamp and pier project within 5 px of their visible bases. Half a second later the inset centre projects within 4 px. It has a dark opening in the curb below it and a central oval like the western grate. Its function and relief are unverified. I used its repeating pattern as a resolution sample. [See the three source patches](controls.png).

## Where the bend projects

I aligned the 91 original cameras using the project survey. Pixels start at top left. Clip zero is 7341 s. The 20 frames from [2:03:55.794](https://www.youtube.com/watch?v=9-C4h0HFZg0&t=7435s) through 2:04:05.287 put the target (−25, 2.36) at (1003, 385) through (1248, 393). At [2:04:00.799](https://www.youtube.com/watch?v=9-C4h0HFZg0&t=7440s) I get (1150.03, 389.13). The model puts stop 1260 at (1250, 387) and the first pier outside the image to the right.

In frame 94794, I picked the first Platform 3 pier at (1110, 386) against (1113, 384) projected. Five independent pier picks differ by at most 3.7 px. The near Platform 4 pier in 99799 gives a separate 3.4 px check. I triangulated the dark curb opening from eight alternate frames. Its centre near (−19.61, 3.82) projects within 2.6 px on the other eight before it leaves view. This is a check on tracking, not a surveyed curb height.

The pale signpost by the pier falls 12 to 39 px right of the projected stop in five views. The black post moves from near coincidence to 24 px left. Their rays put them near (−18.40, 1.09) and (−25.19, −0.78) respectively. Neither reliably identifies the model pole at (−21.484, 0.618). I kept the camera fit independent of these two candidates and tested offsets out to ±40 px horizontally and ±6 px vertically. These are sensitivity ranges, not confidence intervals. [See marked frames and masks](registration.png).

## What survives the viewing angle?

I sampled each source quadrilateral on a 64 by 64 grid and used a common 0.75 m square based on the inset's projected corners. The inset, adjacent joint and grate have mean 8-bit luma of 68.6, 85.4 and 88.9 with standard deviations of 19.3, 25.6 and 19.8. At the bend in 99799 the 211 retained pixels average 108.1 with a standard deviation of 10.9. The horizontal second difference divided by √6 gives a local RMS variation of 0.91. The masks exclude the tower, curb mouth, road reflections and bin by position, then reject values outside 75 to 125. Wet reflections within that band may remain. This mask could also discard a dark object, so it cannot test absence.

At 99799, the two projected sides are (9.84, −0.22) and (−18.69, 0.50) px using the estimated game surface. The perpendicular separation across the second side is only 0.042 px. A level square at the same centre gives 0.664 px. The real slope is unknown. Even the last level view gives 1.05 px across that side, or 1.64 px with a 24° rotation along the bend. [Compare the original pixels and simulated patches](transfer.png).

I measured the 10–90% edge width across the curb opening on alternate frames. The upper median gives Gaussian σ = 0.695 px. The 118-level edge step compared with 98.9 at the near opening gives a 1.19 contrast multiplier. I applied this same approximate blur and gain to every patch. The other ten frames test transfer, independent of this calibration. Some frames also informed the original camera survey.

I compared each mean-subtracted pair after projection, first with the game grade, then level, then level and rotated. Each held frame has nine horizontal offsets, seven vertical offsets and four quarter-pixel vertical phases. I discarded placements with less than half the projected weight visible. I required two pixels to differ by more than three times local RMS variation. These placements overlap and the counts measure sensitivity, not independent probabilities.

On the game grade the inset differed from the joint in 44 of 676 usable placements and from the grate in zero. Level, those counts rose to 663 and 160 of 678. Rotated, they were 681 and 158 of 681. With mean tone retained, even the level grate and inset differed in all 678 placements. Thus outline and colour can give a strong response.

To isolate fine detail, I also compared the inset to itself smoothed at σ = 2 grid samples. It cleared the same test in **zero of 2,035** usable placements across all three geometries. Peak differences were 0.30, 1.02 and 0.58 luma levels respectively. A second, more favourable test gave the decoder the exact location and added the actual local second-difference residual to each of the two templates. Nearest-template matching recovered both versions in only 69, 298 and 215 placements respectively. This cannot establish a tactile surface from the walk.

## Next view and reproduction

In the near inset, rows 550–554 at x = 987–1013 show horizontal correlation peaks at 5 and 10 px (0.55 and 0.59). Five pixels along this ray correspond to about 44 mm on the assumed plane. This is an apparent image repeat, not a measured dome pitch. At the best axis-aligned level view, two samples across the compressed direction would require about 1.42 m per repeat. For a 44 mm repeat, aim for at least four pixels per repeat in both directions, about 70 pixels across the short dimension of a 0.75 m patch. Walk continuously from a readable 1260 sign past the first pier to the bend, then film downward with a scale in the same plane. A low side view or measured profile is still needed to verify relief.

From the synchronized game root, run the following with the original images and adjacent tracks-0.json. The output directory is outside the game. [Measurements](measurements.json) include source seconds, quadrilaterals, edge profiles, pixel residuals and all frame results. Control indices 0 through 3 refer to the inset, joint, grate and smoothed inset.

```sh
frames=/Users/ralph/.t3/scratch/402b9e1c-7c6c-49f6-acd5-38d48b198088/multi/shopBusUW/images
node tools/world/findings/platform3-west-warning-control/measure.mjs "$frames" ../replay
node --test tests/terminal.test.mjs tests/photos.test.mjs
```
