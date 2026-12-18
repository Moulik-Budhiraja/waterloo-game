# Garage approaches in the 1,300 m band

Run from the source root with Node 24.

    node tools/world/findings/release-expanded-city-approaches/inventory.mjs
    node tools/world/findings/fix-release-expanded-city-approaches-1/apply.mjs
    node --test --test-concurrency=1 tests/garage-links.test.mjs tests/expanded-approaches.test.mjs tests/city.test.mjs tests/area.test.mjs

The incremental generator expects the original 27 restored openings and aprons. It appends missing polylines and fills the existing masks underneath the street and sidewalk surfaces. It leaves heights, buildings, doors, traffic and boundary data alone. To replay from the prior map use the same files before the incremental pass. Running again on the submitted map adds nothing.

## Survey and uncertainty

[Waterloo archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) layers 44 (spring 2026) and 43 (summer 2025). Project the centres below with the project function in tools/streets-source.mjs and export 90 m squares in EPSG 26917. The wider McDougall crop at (-36,1269) spans 160 m. Compare the roof corners, vehicle tracks and public paths to the game footprints. North is up.

- Erb (710,1058), Roslin (856,964), Beverley (747,1058). A linear strip with cars runs southeast from the Erb sidewalk between two houses. The 3 m width and asphalt are estimates. The Roslin pair needs only a short lateral join to the existing walk. On Beverley the drive runs past the north side of the house.
- Albert (483,-1159), Cardill (557,-1114). The service drive and Cardill parking strip are visible. The game puts one opening on the reverse face. A narrow return skirts the wall.
- McDougall (-13,1312), (76,1310). Follow the private lane and southern vehicle strip. The woodland mask at several rear buildings is surface 2 and cannot be treated as paved. Rear paths to the retained openings are inferred, especially across the garden and lawn.
- Old Post (-1312,169), (-1294,209), Pommel Gate (-1299,89). Trees obscure back gardens. Narrow links model walking access to the game openings. The westernmost 9 m of the Old Post north link extend beyond the playable radius. Check that section for collision and mask continuity and walk from the edge.
- Karen Walk (-381,1242), (-363,1279) and Coleridge (-707,1108). Keep the existing paved strips, add the short return behind the paired garage and follow the gaps between houses.

Some small rear structures look like sheds. The photos do not establish their use, door faces, finishes, rights of access or continuous hardscape under trees. The narrow links are simulation choices for existing doors, not surveyed vehicle routes.
