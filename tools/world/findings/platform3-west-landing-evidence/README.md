# Platform 3 west landing, University of Waterloo Station

I could not verify the real grade or the presence or absence of a detectable warning at the bend. The game has a continuous incline here. A dark rectangle visible in two aerials is about 5.6 m away beside the striped parking aisle. Moving that rectangle onto the bend would put it in the wrong place.

## Where to look

[GRT's stop diagram, PDF dated 4 May 2026, page 1](https://www.grt.ca/media/z1vbothz/uw-station.pdf#page=1) and [platform map](https://www.grt.ca/media/kprjkvbu/connect-to-go-validator-map_uw.jpg) place stop 1260 (31 to Columbia/Sundew and 201 to Conestoga College) at the rail end of Platform 3. Walk from the ION crossing towards Phillip Street with the buses on your right. In game metres, u increases along the busway towards Phillip and v increases towards Platform 4. The middle sample (−25, 2.36) lies 3.516 m west and 1.742 m towards the road from the model's 1260 pole (−21.484, 0.618). The first canopy starts at u = −20.211 and its first pier centre is at (−17.409, 0.841). Approximate search point 43.473824° N, 80.541454° W. Use the landmarks for final placement.

## Ground evidence

The [22 April 2024 upload, 2:03:59.298 to 2:04:05.287](https://www.youtube.com/watch?v=9-C4h0HFZg0&t=7439s) follows Platform 4 westwards in rain. I checked the video previews at 2:04:00 and 2:04:10 and used the project's 1280 × 720 camera observations for the pixel measurements. At 2:04:00.799 (clip zero 7341 s, frame offset 99799 ms), the observed west road corner of the Platform 3 canopy is at (1193,262) and the near Platform 4 west pier foot at (443,563). The reconstruction puts them at (1194,266) and (442,566). Pixels start at top left. The roof point helped fit the camera. The pier foot is a separate check.

The middle sample projects to (1150,389), the base of stop 1260 to (1250,387) and the first Platform 3 pier beyond the right edge. These are predictions. I could not read 1260 in the footage. The three sample lines span about 25 pixels. Raising the middle point 8 mm shifts its projection 0.19 px, and even 128 mm moves it only 3.09 px. The landmark discrepancies are already 3 to 5 px. This sensitivity check cannot give a real elevation bound. By 2:04:05.287 the target is at x = 1248 and both the pole and roof corner project outside the frame. No close view resolves the texture of the bend.

The [9 May 2021 construction photo](https://commons.wikimedia.org/wiki/File:University_of_Waterloo_station_bus_platforms_under_construction_May_2021.jpg) looks east across the rails. The left crossing signal and unfinished canopy locate the curve. Fencing and barrels obscure part of the pavement and the visible brown panels at the tracks belong to a different crossing. The [22 October 2022 photo](https://commons.wikimedia.org/wiki/File:University_of_Waterloo_station_bus_platforms.jpg) looks east between Platforms 3 and 4, already past the bend. The [27 April 2025 bench photo](https://unsplash.com/photos/a-modern-bus-stop-with-shade-and-benches-S1IE4JfODFw) faces the central crossing. The [southbound ION cab view, 9:40 to 10:00](https://www.youtube.com/watch?v=CoCTtQ1TIlY&t=580s) shows the rail crossing and island in the previews. The recording date is given as 8/11/2025, uploaded 14 January 2026. The previews give no close view of the landing to the left. The [Region's 2019 construction tender](https://regionofwaterloo.bidsandtenders.ca/Module/Tenders/en/Tender/Detail/a70cdff6-8e93-4b77-a2ed-e8aba71859e3) was cancelled. I found no as-built section with spot heights or a warning detail here.

## Plan check

I compared the City's [spring 2026](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537068,4813520,537108,4813552&bboxSR=26917&imageSR=26917&size=1000,800&layers=show:44&format=jpg&f=image) and [summer 2025](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537068,4813520,537108,4813552&bboxSR=26917&imageSR=26917&size=1000,800&layers=show:43&format=jpg&f=image) flights. Both have 10 cm source pixels. The 1000 × 800 exports resample them to 4 cm. The 2026 west roof corners near (529,246) and (584,351) give u = −20.28 and −20.33. Allow at least several tenths of a metre for picking, registration and roof displacement.

The target near (472,390) is on pale paving. The reddish rectangle near (468,250) in both flights maps to (−22.50, −2.65). A light transverse mark near (443,492) in spring 2026 maps to (−27.97, 5.40). Neither sits on the requested section. Colour alone cannot distinguish paint, a joint or raised dots. The flights provide no measured slope.

## Reproduce the game section

Run `node tools/world/findings/platform3-west-landing-evidence/measure.mjs` from the game root. At u = −25, player heights for v = 1.86, 2.36 and 2.86 are 6.349114, 6.343029 and 6.336944 m respectively. The drop towards the road is 12.17 mm per metre. From u = −25.10 to −24.90 each line rises 8.091 mm eastbound and drops 8.091 mm westbound, a 4.045% average grade. Over 100, 20 and 2 mm centred runs the differences shrink to 4.045, 0.809 and 0.081 mm. There is no fixed lip at −25.

I intersected the indexed pavement triangles before GPU rounding every millimetre from −26 to −21.5. The walking floor agreed within 0.001 mm on all three lines and at v = 3.36. All 16 walks between −26 and −20 stayed grounded. The tick crossing −25 rose about 1.30 mm at 60 Hz and 2.60 mm at 30 Hz, with corresponding drops on return. A separate static walk from u = −64 across the rails through the central intersection to +112 and back also passed. This checks fixed geometry only.

In fresh views towards 1260, back towards the rails and across the road, the west bend has grey jointed concrete and a narrow curb. No warning panel appears on the approach mesh. The same check finds the red dotted panel at the east crossing (67.189, 2.36). Neither end establishes what was installed at the real bend.

## Missing measurement

Obtain a dated low side view along the curb and a scaled downward view spanning the bend, with a continuous lead-in from 1260 and the first pier. Record the ends, width, setback and surface relief of any warning. Take level readings at u = −26, −25.10, −25, −24.90 and −24 on each of the three lines, plus any slope breaks. With ±1 mm vertical error per reading, the worst-case difference error is ±2 mm, or ±1 percentage point over 0.20 m assuming exact horizontal spacing. A dated as-built grading and tactile detail tied to the same landmarks would also resolve this.
