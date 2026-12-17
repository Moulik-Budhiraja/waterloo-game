# Shoes sink into the Phở Anh Vũ entrance walk

On 17 December 2026 the player walked 61 mm below the stone for over five metres between the posts and the door. At the curb the difference reached 68 mm. The paving itself covers the whole route. Both shoes disappear up to the heels in the view toward the door.

From the game root run

    node tools/world/findings/sector-1_-1-edges/check.mjs

The output includes the full boundary inventory and the measurements below. Add `--verify-fit` to check a repair. The proposed tolerance is 10 mm to allow for the 6.5 mm lip. All 129 stations at 50 mm spacing from local v 0 through 6.4 fail that check today. The ordinary run reports defects without requiring them to remain.

## Measurements

World coordinates and heights are game metres. Positive differences put the player below the top face. The Node check casts down onto the actual patio batch. A second cast against visible static meshes in the running game confirmed these heights before and after synchronization.

| x, z | Surface | Top | Walk | Difference |
| --- | --- | ---: | ---: | ---: |
| 238.073, −234.811 | Lot | 7.1385 | 7.1385 | 0 mm |
| 238.027, −234.830 | Curb | 7.2075 | 7.1395 | 68 mm |
| 237.887, −234.885 | Stone | 7.2010 | 7.1400 | 61 mm |
| 235.474, −235.852 | Stone | 7.2010 | 7.1400 | 61 mm |
| 233.013, −236.836 | Stone | 7.2010 | 7.1400 | 61 mm |
| 232.085, −237.208 | Stone | 7.2010 | 7.1692 | 32 mm |
| 231.500, −237.442 | Stone | 7.2010 | 7.1918 | 9 mm |
| 230.878, −237.691 | Stone | 7.2010 | 7.2160 | −15 mm |

At local v −1.6 the full scene includes metal above the stone. The patio check excludes that metal and stops its repair assertion before the sill. Two offset lines at local u 6.31 and 6.85 measured 61 to 65 mm below the slab over v 1 to 6.15. Each post rim had stone under all 72 samples. The curb restarts the texture at its own corner. Both axes measure about one UV unit per metre there and on the walk, within 0.2% after rounding. The primary stone texture repeats every 2.5 m. No missing patch, stretched strip or stray world label appeared in the close and junction views.

The renderer sets the slab 29 mm below the shop base. Outdoor walking follows terrain and then blends toward the door over 2.5 m. Share the entrance polygon and top height between the patio and floor calculation. Use the slab height inside that outline, allow the curb step at its edge and keep the sill and indoor floor in control at the door. Keep the parking surface, side gates, post collisions and adjacent tenant unchanged.

## Free roam and references

In local QA freeze updates, use the storefront corner transform and hold W at 24 updates per second. At yaw 1.19 from (5.61, 9), 153 updates entered Phở Anh Vũ. At yaw 1.19 minus π from (5.61, −2.7), 165 returned to the lot. From (5.06, 8) the left post held the player at world (238.082, −234.215) from update 20 through 55. Banh Mi Saigon also admitted and released the player at u 11.05. The focused route test covered both directions through the parking junction to (255, −221.34). This checks static clearance.

The [spring 2026 city aerial, layer 44](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44) shows pale continuous paving to the lot. In the 24 m crop centred on (236, −236), the surveyed ends are about 2.25 m apart. The game has 2.504 m between centres and 2.144 m clear. The survey moved the left end for passage. The [oblique photograph](https://s10.localdatacdn.com/on/waterloo/9449408/original/ZyWJWcfP5N.jpg) supports dark round ends, pale caps and crossed rails. Its date is unknown. Neither source establishes a real step height or a texture repeat. The differences above compare game geometry and walking physics.

## Shared edges

The JSON boundary rows give each crossing, its segment, terrain height and material at the cut and 0.5 m on either side. Negative then positive offsets follow x on west and east, z on north and south. Grades here describe terrain. Actual curb tops and buried utilities are unknown.

* North has 17 cuts including both ION tracks, E5 stairs, E5 and PSE walls and the plaza service drive. East has 26 including four concrete paths, parking aisles, Hakka Nation walls, both tracks and Laurel Trail.
* South has 24 including E2 and CPH walls and Ring Road curbs at x 276.015 and 285.934. West has 18 including the curb at z −276.102, Path 2 East and E3 walls. Compared with the earlier survey, the only changed sample row is the 3.45 m path at (100, −258.775). Pavers on the west now meet concrete at the cut and east sample. Both flank heights are 4.065 m. This records a cover change without inferring a broken path.
* No mapped water, retaining wall or street cable crosses these cuts. The JSON includes nearby fixtures, ION supports and nominal wire heights. Both tracks enter at y 5.600 and leave east at 3.736 and 3.801 with grades −0.8533% and −0.4717% along increasing chainage. The nearest track centre is 45.531 m from a post. No track or overhead change is needed.
