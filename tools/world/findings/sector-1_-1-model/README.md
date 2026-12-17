# Patio rail end post at Phở Anh Vũ

Built 17 December 2026 from the survey in ../sector-1_-1. Two of these posts stand where the patio rails meet the entrance walk. The model is tools/patio-post.py and public/assets/patio-post.glb. Placement and collision are in src/patio-posts.ts. The rails and slab are in patio() in src/vietnam.ts.

## What the photographs show

* The [oblique view](https://s10.localdatacdn.com/on/waterloo/9449408/original/ZyWJWcfP5N.jpg) has the painted column, a fine winding ridge about every 0.2 m from the form, small air holes and pipe rails plated to the concrete. The file was last modified on 13 October 2025. Its capture date is unknown.
* The [opening view](https://s10.localdatacdn.com/on/waterloo/9449408/original/PVC7Mdja4J.jpg) from August 2024 looks down on the right post. The pale box is an outdoor outlet enclosure with two draw latches facing the lot, an overhanging lid and green residue at its base. The survey's 0.08 m box height came from the oblique view, where the rim of the column hides the bottom of the box. From above it reads closer to 0.11 m.
* City [archive layers 44, 43 and 8](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) put the two ends 2.25, 2.27 and 2.35 m apart in 2026, 2025 and 2023.

## Built dimensions

| Item | Metres | Basis |
| --- | --- | --- |
| Column | 0.36 diameter, 1.46 high | Estimated from photographs, ±0.08 and ±0.2 |
| Outlet box with lid | 0.15 × 0.13 × 0.112 | Estimated from the opening view |
| Form ridge | 0.205 pitch, 0.002 relief | Pitch estimated, relief inferred |
| Centre spacing | 2.504 | Survey fit. 0.25 wider than the 2026 image so the straight walk to the door stays clear |
| Clear gap | 2.144 | From the two above |

Near model 2,781 triangles in 3 parts, far model 64. The game draws both posts in one call at either distance and switches at 26 m. Column, Outlet and Lid are separate nodes. The lid's origin is its back edge, so it can turn open. Painted concrete and resin are separate materials. Neither is treated as combustible.

## Inferred or different

* The box on the left post repeats the right one, as the 2023 image suggests. The underside, wiring and fixings are not visible in any source.
* Rails are still the game's square section with X braces. The photographs show round pipe with a lower brace pattern, and more capped columns along the right-hand patio run. Only the two posts at the entrance were in this task.
* The kerb line around the two bases is fitted to the posts. No drawing was found.

## Checks

tests/patio-posts.test.mjs covers size, footing on the drawn slab, rail contact, the removed uprights, the clear gap, both directions through the door, the parking junction and Banh Mi Saigon, and draw counts. shops.test.mjs carries a meal to the patio and reaches all 36 seats.
