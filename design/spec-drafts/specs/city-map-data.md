# One map dataset for Waterloo and Kitchener

## Summary

When this item is finished, the game has one versioned vector map of Waterloo and Kitchener. It holds roads, paths, building footprints, parks, woods, water, rail, the ION line and its 19 stations, the city line, neighbourhood names and address points, all in game metres and all with stable IDs. Each address and each street belongs to a named city, so King Street North in Waterloo and King Street West or East in Kitchener are different streets everywhere. It is built offline from OpenStreetMap and both cities' open data, then published as small pages at three levels of detail. One runtime service, `city-map-data`, gives those pages, the addresses and the place lookups to the minimap, the full map, the phone maps, route finding and the area captions. The item draws nothing for the player and does not change where the player can walk.

## References

All counts below were read from the live services on 24 December 2026 unless another date is given. "Edited" is the data edit date the service reports. W stands for `https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services` and K for `https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services`.

| Source | Date | What it shows and what to take |
|---|---|---|
| [OpenStreetMap](https://www.openstreetmap.org/copyright), relations [2062154 Waterloo](https://www.openstreetmap.org/relation/2062154) and [2062153 Kitchener](https://www.openstreetmap.org/relation/2062153) | Read 24 Dec 2026, base times 18:00 to 18:16 UTC | Geometry of roads, paths, rail, water, woods, buildings outside the municipal match, ION stations and named services. ODbL |
| [Overpass mirror A](https://overpass.openstreetmap.fr/api/interpreter) and [mirror B](https://maps.mail.ru/osm/tools/overpass/api/interpreter) | 24 Dec 2026 | Both answered. Mirror A also returned status 429 and timeouts, and mirror B returned 504 twice, so the importer needs retries and a second address |
| [Waterloo Addresses](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Addresses/FeatureServer/0) | Edited 2 Dec 2026 | 55,873 rows. Take `CIVIC_ADDR`, `STREET_NM`, `SEGMENT_ID` and the point |
| [Kitchener Addresses](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Addresses/FeatureServer/0) | Edited 8 Dec 2026 | 132,675 rows. Take `CIVIC_NO`, `STREET`, `UNIT`, `STATUS`, `PROPERTY_UNIT_ID`, `ROADSEGMENTID` and the point |
| [Kitchener Municipal_Boundary](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Municipal_Boundary/FeatureServer/0) | Edited 9 Dec 2026, source Region of Waterloo Planning | Rings for Waterloo (`MUNICIPALITYID` 100) and Kitchener (105). They share one line. Take both for the city line |
| [Waterloo CityBoundary](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/CityBoundary/FeatureServer/0) | Edited 29 Nov 2016 | Compared only. Its vertices lie 0.47 m from the regional ring at the median and 75.1 m at the worst |
| [Waterloo NeighbourhoodAssociations](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/NeighbourhoodAssociations/FeatureServer/0) | Edited 7 Mar 2024 | 45 polygons, 43 active. Take names and polygons |
| [Kitchener Neighbourhood_Association](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Neighbourhood_Association/FeatureServer/0) | Edited 14 Dec 2026 | 23 active polygons. Take names and polygons |
| [Waterloo base map, layer 3](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3) and [Kitchener Building_Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0) | Counts of 19 Dec 2026, quoted from `building-classification` | Municipal building outlines: 38,276 built in Waterloo, and 112,215 active of 112,742 in Kitchener. The Waterloo layer is a MapServer on the city's own host, not under W |
| [Kitchener neighbourhood associations page](https://www.kitchener.ca/neighbourhoodassociations) | Read 24 Dec 2026, no date shown | 25 names. Breithaupt Park, King East and Midtown are marked "new 2026". It gives no boundaries |
| W `/DistrictPlans` and K `/Planning_Communities` | Edited 22 Oct 2015 and 9 Dec 2026 | 26 and 55 planning polygons, used where no neighbourhood polygon covers a point |
| W `/Parks`, K `/Parks` | Edited 6 Mar 2024 and 7 Apr 2026 | 310 and 541 park polygons, all named |
| W `/Trails_and_Pathways`, K `/Trails` | Edited 15 Jun 2024 and 12 Dec 2024 | 1,576 and 4,325 trail lines with names and surfaces |
| W `/WaterFeatures_WaterBodies`, W `/WaterFeatures_Creeks`, K `/River_Creeks_Ponds_and_Lakes` | Edited 27 Sep 2017, 27 Sep 2017 and 14 Dec 2026 | 187, 318 and 125 features. K record 270 is the Grand River and 548 is Victoria Park Lake |
| K `/Railway_Lines`, W `/Railways` | Edited 14 Dec 2026 and 24 Jan 2018 | 174 and 45 lines, used to check OpenStreetMap's rail |
| K `/ION_Station` | Edited 13 Jan 2020 | Only 13 points, so it cannot supply all 19 stations |
| [OpenStreetMap attribution guideline](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) | Adopted 25 Jun 2021 | A game may give credit in a menu or on a credits page. The map screen's present credit line already does this |
| [Waterloo open data licence](https://data.waterloo.ca/pages/open-data-licence) and [Kitchener open data](https://open-kitchenergis.opendata.arcgis.com/) | Read 24 Dec 2026 | The credit lines under Behaviour and numbers |
| [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/) | Read 24 Dec 2026 | Bulk download of picture tiles is forbidden. Import vector data only |

Project sources are the specs [placement-data](placement-data.md), [world-streaming](world-streaming.md), [navigation](navigation.md), [road-network-geometry](road-network-geometry.md), [building-classification](building-classification.md), [full-map-screen](full-map-screen.md), [minimap-radar](minimap-radar.md), [map-search-and-layers](map-search-and-layers.md) and [phone-maps-app](phone-maps-app.md). `maps-app-backend` has only a wishlist entry. The pinned downloads in `tools/things/street-furniture-survey/` hold the road tables of both cities, the boundary and 58,828 different OpenStreetMap highway ways with base time 2026-12-19T23:02:12Z.

Those files are not enough for this item. Their ways have no `service`, `width`, `lanes` or `surface` tag and stop at the two city areas, without the margin. The address, neighbourhood, park, water and building sources are not pinned in the project at all. Each milestone first downloads and locks the sources it needs.

## Player experience

The player sees this item only through other items. It decides these moments.

- I open the full map and zoom from both cities to one building. Roads stay joined across page edges, a street name appears once, and nothing moves when the detail changes.
- I look at the corner minimap in downtown Kitchener. It shows real streets, buildings and paths, with no blank circle.
- I search for "220 King Street". I am offered 220 King Street North in Waterloo and 220 King Street West and East in Kitchener, each with its city.
- I walk from Uptown to Kitchener along King Street. The street under the minimap changes from King Street South to King Street West at the city line.
- I stand beside Victoria Park Lake and the caption says Victoria Park, although the much larger downtown association also covers that point.

In a good dataset the minimap, phone and full map give the same name, shape and city for the same place. A bad one has two copies of a building where OpenStreetMap and the city both drew it, sends the player to the wrong King Street, leaves gaps at page edges, invents a neighbourhood boundary without saying so, or publishes a householder's name from a city table.

There are no controls, waits or grades to define.

## Behaviour and numbers

### Coordinates, coverage and pages

Use game metres, x east and z south, through `project` in `tools/things/placement-data/geometry.mjs`: x = (longitude + 80.542) × 80,920 and z = (43.47 − latitude) × 111,110. For longitude and latitude input `project(point, 'EPSG:4326')` returns whole centimetres, so divide its result by 100 once, when a source is read. `point` in `tools/elevation.mjs` gives the same place in metres rounded to 0.01. Never use a second projection.

The regional rings give these limits in metres:

| Area | West | North | East | South |
|---|---:|---:|---:|---:|
| Waterloo | −6,802.99 | −6,800.82 | 6,038.78 | 4,194.16 |
| Kitchener | −2,550.28 | −4,092.42 | 13,237.18 | 12,902.11 |
| Published map | −7,781.99 | −7,948.32 | 14,216.18 | 14,049.61 |

The published map adds the margin `full-map-screen` asks for, 979 m at the sides and 1,147.5 m above and below. For example, −6,802.99 − 979 = −7,781.99 and 12,902.11 + 1,147.5 = 14,049.61.

There are three details. All use half-open squares aligned to the origin, and a page key is `x_z` in units of that detail's own side.

| Detail | Side | Keys, both axes | Squares in the rectangle | Simplification | Use for a visible span of |
|---|---:|---|---:|---:|---|
| `near` | 256 m | x −31 to 55, z −32 to 54 | 87 × 87 = 7,569 | None | Up to 1,536 m, and always for the minimap |
| `mid` | 2,048 m | −4 to 6 | 11 × 11 = 121 | 0.3 m | Over 1,536 m to 12,288 m |
| `far` | 4,096 m | −2 to 3 | 6 × 6 = 36 | 2.4 m | Over 12,288 m |

The sides are powers of two times 256 m, as `world-streaming` requires. A span of n sides touches at most n + 1 squares per axis, rounded up. At 1,536 m that is 7, at 12,288 m it is 7, and at the full map's 22,000 m limit it is 7 far squares. Each is within the limit of 8 by 8 pages.

The simplification distances are chosen so that a line moves less than a quarter of a CSS pixel on the largest chart, 1,238 px. For `mid`, 0.3 ÷ (1,536 ÷ 1,238) = 0.24 px. For `far`, 2.4 ÷ (12,288 ÷ 1,238) = 0.24 px.

What each detail contains:

- `near` holds every record.
- `mid` leaves out barriers, driveways and steps, which the full map draws only below 2 m per pixel. It keeps every building.
- `far` holds motorways to residential roads, rail, ION, stations, water, parks and woods of at least 140 m², the city line and neighbourhood points.
- `far` has a second payload per square, called fine. It holds service roads, paths, streams and buildings of at least 140 m². A reader asks for it only when its map is finer than 14 m per pixel, because the full map hides buildings above that. This needs a chart wider than 12,288 ÷ 14 = 878 px. At 9.93 m per pixel the full map begins to draw a shape at 1.5 × 9.93² = 148 m², so 140 m² is below what is visible.

### Record shape

Every page record has these fields. Leave out a field that does not apply. Never publish an empty string or a guessed value without its basis.

| Field | Meaning |
|---|---|
| `id` | Stable ID, for example `osm/way/43250630` or `station/ion/mill` |
| `parent` | The street or whole-feature ID when one real thing has several records |
| `kind` | One of `road`, `path`, `building`, `park`, `green`, `wood`, `water`, `stream`, `parking`, `rail`, `ion`, `station`, `barrier`, `neighbourhood`, `cityline` |
| `class` | A subtype from the lists below |
| `name`, `ref`, `shields`, `code`, `formerCodes` | Printed name, route text, highway shields, campus code and earlier codes |
| `city` | `Waterloo`, `Kitchener`, `both`, or `outside` for the margin |
| `level`, `bridge`, `tunnel` | Integer layer, default 0, and flags |
| `width`, `widthBasis` | Metres and one of `surveyed`, `lanes`, `class` |
| `height` | Building height in metres when a source gives it |
| `area` | Area of the whole feature in square metres, not of the clipped piece |
| `points` | Lines, or rings with holes, in game metres |
| `cuts` | The indices of ends and ring edges made by clipping |
| `basis` | `observed`, `interpreted` or `inferred` |

Clip long features at page edges. Matching pieces share the exact cut point, the same `id` and the same `area`. A renderer must draw no end cap or outline on anything listed in `cuts`.

The source order for each kind is fixed:

| Kind | Geometry | Names and facts |
|---|---|---|
| `road`, `path` | OpenStreetMap way | Class from OpenStreetMap, because neither city's pinned road table has a class field. Municipal segment name and ID when matched, else the OpenStreetMap name |
| `building` | `building-classification` record when one has the way as an alias, else the OpenStreetMap outline, else an unmatched municipal outline | Campus code and name from `campus-building-registry`, then the OpenStreetMap name |
| `park` | Municipal polygon, else OpenStreetMap | Municipal name in title case |
| `water` | K layer in Kitchener. In Waterloo OpenStreetMap, whose data is newer than the 2017 layer | OpenStreetMap name, else the municipal name |
| `stream`, `wood`, `green`, `parking`, `barrier`, `rail`, `ion`, `station` | OpenStreetMap | OpenStreetMap |

Match a municipal building to an OpenStreetMap building when the overlap is at least 50 percent of the smaller outline. This is chosen, because neighbouring houses do not overlap that much. A matched pair gives one record with both IDs as aliases. Publish only Kitchener buildings with active status and Waterloo buildings with status `BUILT`, which were 112,215 and 38,276 rows on 19 December 2026.

### Roads and paths

Road classes are `motorway`, `trunk`, `primary`, `secondary`, `tertiary`, `residential`, `unclassified`, `service`, `parking-aisle`, `driveway`, `living-street`, `busway`, and the same names with `-link` for ramps. Path classes are `footway`, `path`, `cycleway`, `pedestrian`, `track` and `steps`. Do not publish the OpenStreetMap values `proposed`, `corridor`, `platform`, `raceway`, `bus_stop` or `traffic_calming` as roads. In the pinned extract these are 5, 228, 225, 2, 1 and 1 ways. The 75 `construction` ways are published with class `construction`, so a map can show them but no reader can treat them as open. The 7 `busway` ways are published in the same details as service roads, and `street` ignores them.

`parking-aisle` and `driveway` come from the OpenStreetMap `service` tag. Milestone 1 downloads the ways again and keeps `service`, `width`, `lanes`, `surface` and `footway` too. A way without a `service` tag stays `service`.

Set the width from the `width` tag when it is present, then from lanes × 3.5 m, then from this table. The table is chosen from common urban lane widths. When `road-network-geometry` is built, its widths replace all three.

| Class | Width |
|---|---:|
| Motorway roadway, ramp | 11.0 m, 5.5 m |
| Primary, secondary, tertiary | 14.0 m, 14.0 m, 10.0 m |
| Residential, unclassified, living street | 8.0 m, 8.0 m, 6.0 m |
| Service, parking aisle, driveway, busway | 5.0 m, 5.5 m, 3.0 m, 7.0 m |
| Cycleway, pedestrian, track | 3.0 m, 4.0 m, 3.0 m |
| Footway, path, steps | 1.8 m, 1.5 m, 2.0 m |

These freeway names are published exactly, with their shields. The way counts are from the pinned extract of 19 December 2026.

| Published name | Source ways | Shields |
|---|---|---|
| Conestoga Parkway | "Conestoga Parkway" 134 ways, with refs `7;8`, `7` and `85` | 7/8 where the ref is `7;8`, 7 where it is `7`, 85 where it is `85` |
| Highway 85 and Highway 7/8 | Ways with those names beyond the parkway | 85, 7/8 |
| Highway 8 | 45 ways, with refs `8` and `ON 8` | 8 for both |
| Highway 401 | 21 ways | 401 |

### Streets and cities

A `street` groups the road records that share one city and one name. Its ID is `street/CITY/NAME`, for example `street/waterloo/king-street-north`. Two cities never share a street ID, even for the same name.

1. Cut each road at the regional city line. The piece inside each ring gets that city.
2. When at least 80 percent of a road lies within 12 m of the line, do not cut it. Publish it once with city `both` and list it under a street in each city. Both limits are chosen. They keep a road that runs along the line from being split into slivers.
3. Outside both rings the city is `outside`.
4. Expand municipal abbreviations from one table: ST, DR, CRES, PL, AVE, CRT, RD, BLVD, CIR, TERR, PKY and the final N, S, E and W. Keep WAY, TRAIL, LANE, WALK, GATE, RIDGE, CLOSE, CROSS, LINE, MEWS, HOLLOW, PATH, RUN, BOARDWALK, CRESTWAY, KIRKSWAY and CROSSING as words. An ending in neither list stays as printed and goes into the build report.
5. Take capital letters from an OpenStreetMap name that is equal when case is ignored. Otherwise use title case. This keeps "McDougall Road" correct.

This gives the wanted result for King Street. In the pinned extract, King Street South runs 1,662.1 m and North 11,600.8 m inside Waterloo, and West runs 3,770.2 m and East 12,637.9 m inside Kitchener. None of the four runs any distance in the other city.

### Addresses

The publisher's list decides the city of an address. A street name or the nearest road never decides it. The rules run in this order.

1. Keep only these fields: number, suffix, street, city, point, segment ID, the number of unit rows and the Kitchener property ID. Never request or store owner, mailing, ward, poll, parcel or tax roll fields. Never use W `/Address_Points`, because it exposes owner names. Always send a named `outFields` list and never `*`, because both address tables also carry some of these fields. K `/Neighbourhood_Association` carries `CONTACTNAME`, `CONTACTADDRESS` and `CONTACTPHONE`. Never request those either.
2. Drop Kitchener rows that are not `ACTIVE`. That leaves 132,675 − 4,424 = 128,251 rows.
3. Drop Kitchener rows with no civic number. That removes 1,896 active rows.
4. Fold units into one point per city, number, suffix and street. Use the row with no unit, or else the lowest unit in natural order. Store only the count of units.
5. The game never shows a unit number. An address row with units says so through `units`.
6. When both cities list the same number and street within 200 m, compare the points with the rings. If both points are in one city, keep that city's row and drop the other. If each point is in its own city, keep both and set `alsoListed` on each.
7. Drop civic number 0, which marks land without an address.
8. A row outside its publisher's ring with no partner keeps the publisher's city and gets `outsideRing: true`.

The 200 m limit is chosen from the data. The 54 near pairs are 0 to 134 m apart and the next pair is 392 m apart.

I ran these rules on the two downloads and got:

| Step | Waterloo | Kitchener |
|---|---:|---:|
| Civic points after folding units | 32,296 | 69,515 |
| Dropped in favour of the other city | 40 | 1 |
| Dropped as number 0 | 109 | 1 |
| Published | 32,147 | 69,513 |

The total is 32,147 + 69,513 = 101,660 points. The one Kitchener row dropped for Waterloo is 976 King Street West. The 40 dropped the other way are mostly Woolwich Street in Bridgeport. Thirteen pairs on John Street West, Mary Street and Esson Street are kept in both. After this, 13 + 29 = 42 number and street pairs still exist in both cities, and the 29 are far apart on Waterloo Street and Park Street. Twenty-two Waterloo rows, 20 of them on Country Squire Road and 2 on Erb Street West, lie outside both rings. Two Waterloo rows, 156 Ellis Crescent South and 77 Bridge Street West, lie in Kitchener without a partner, and one published Kitchener row lies in Waterloo without a partner. Rule 8 covers all 25.

| Street | City | Points | Lowest | Highest |
|---|---|---:|---:|---:|
| King Street North | Waterloo | 202 | 1 | 665 |
| King Street South | Waterloo | 96 | 2 | 244 |
| King Street West | Waterloo | 2 | 976 | 980 |
| King Street West | Kitchener | 191 | 1 | 972 |
| King Street East | Kitchener | 363 | 1 | 4,611 |

Where `map-search-and-layers` quotes other counts, from its OpenStreetMap trial, these win.

An address ID is `address/CITY/STREET/NUMBER`, because 40,020 of Waterloo's 55,873 rows have no address ID of their own. Read a number as digits, then an optional letter, then an optional fraction such as `1/2`, or as a printed range such as `345-347`. A range is one point that answers to its first number, its last number and the whole text. The municipal lists contain letters and four ranges but no fractions today.

`addresses(signal)` returns one file grouped by street. Coordinates are whole decimetres, stored as differences. A trial of 101,811 points made 1,369,172 bytes of JSON and 489,747 bytes with gzip. The limit is 1,000,000 bytes, as the search spec needs.

### Buildings and campus codes

OpenStreetMap had 121,894 building ways on 24 December 2026, of which 1,770 buildings, counting relations, had names. Campus codes come only from `campus-building-registry`. Its `places` family has 356 places, 207 buildings and 149 outdoor places. Of these, 175 have a code and all codes differ: 173 buildings and the two outdoor places TEN and WFF. Publish the two outdoor codes on `green` or `park` records, not on buildings. Three of the coded buildings are under construction (RES-NRB, M4 and WFE) and keep that status. Three are in Kitchener: IA, IHB and PHR.

Join by the aliases in the registry, never by name. The registry writes them as `campus/N`, `waterloo/N` and `kitchener/N`, plus one `works` ID. `campus/N` is the OpenStreetMap way N, so map it to `osm/way/N`. `waterloo/N` and `kitchener/N` are municipal building IDs, so join those through the municipal outlines. A place may list several footprints in `attributes.footprints`, and all of them become one `parent` with the same code.

Engineering 7 is now the Pearl Sullivan Engineering Building. Publish code `PSE` with `formerCodes: ["E7"]`, so that `E7` still finds it. The registry's only other former code is `HLTH`, which must find `EXP`.

### Water, rail, stations and the city line

- **Grand River:** K record 270 inside Kitchener and OpenStreetMap relation 11082244 above it, joined under parent `water/grand-river`. Remove the overlap, so that no area is drawn twice.
- **Victoria Park's lake:** K record 548, about 2.85 ha with its islands cut out as holes, ID `water/victoria-park-lake` and name "Victoria Park Lake". Its alias is OpenStreetMap relation 224952.
- **Rail:** publish `rail` with class `main`, `branch`, `spur`, `yard`, `siding` or `crossover`. Do not publish abandoned or disused lines.
- **ION track:** publish `ion` for `light_rail` ways and also for the 12 `rail` ways named "Ion;Waterloo Spur" or "ION;Waterloo Spur", where trams and freight trains share track. Such a way is one record, kind `ion`, with `shared: true`, so it is drawn once. Publish both tracks where the pair separates. Yard and crossover ways have their own classes.
- **City line:** publish the regional rings in two classes. `between` is the part shared by the two cities and `outer` is the rest. The two city rings agree within 0.06 m along the shared part, so use Waterloo's vertices there for both.

The 19 stations, from north to south, are below. Positions are the station nodes in OpenStreetMap. The two other stations it lists, Kitchener GO and Waterloo Central Railway, are published as class `railway`, never `ion`.

| # | Station | Served | Node | East | South | City |
|---:|---|---|---:|---:|---:|---|
| 1 | Conestoga | Both | 6538730078 | 1,008.13 | −3,148.66 | Waterloo |
| 2 | Northfield | Both | 11961617825 | −98.16 | −3,023.94 | Waterloo |
| 3 | Research and Technology | Both | 4211598215 | −254.19 | −1,270.85 | Waterloo |
| 4 | University of Waterloo | Both | 4211159080 | 58.41 | −373.55 | Waterloo |
| 5 | Laurier–Waterloo Park | Both | 4211146895 | 593.17 | 109.97 | Waterloo |
| 6 | Waterloo Public Square | Northbound | 6538626461 | 1,553.39 | 645.96 | Waterloo |
| 7 | Willis Way | Southbound | 6538626463 | 1,499.64 | 862.54 | Waterloo |
| 8 | Allen | Both | 11961617803 | 1,899.88 | 1,118.49 | Waterloo |
| 9 | Grand River Hospital | Both | 11961617802 | 2,439.53 | 1,419.12 | Kitchener |
| 10 | Central Station | Both | 6538855846 | 3,482.87 | 1,873.56 | Kitchener |
| 11 | Kitchener City Hall | Northbound | 6538855848 | 4,120.79 | 1,997.15 | Kitchener |
| 12 | Victoria Park | Southbound | 6538855858 | 3,924.68 | 2,206.74 | Kitchener |
| 13 | Frederick | Northbound | 6538855868 | 4,416.86 | 2,271.13 | Kitchener |
| 14 | Queen | Southbound | 6538855865 | 4,245.27 | 2,368.92 | Kitchener |
| 15 | Kitchener Market | Both | 6538855869 | 4,714.53 | 2,626.85 | Kitchener |
| 16 | Borden | Both | 6538855873 | 5,416.19 | 3,072.78 | Kitchener |
| 17 | Mill | Both | 5030624400 | 5,174.78 | 4,028.78 | Kitchener |
| 18 | Block Line | Both | 5030618311 | 6,393.92 | 5,251.88 | Kitchener |
| 19 | Fairway | Both | 5030621624 | 8,103.05 | 5,298.37 | Kitchener |

### Neighbourhoods

The map shows 40 label points. "Polygon" means the city's own neighbourhood polygon, and the point is the place inside it farthest from its edge. "District" means a planning polygon with that name. The points were found on a 60 by 60 grid over each polygon, so the builder's exact method may move a point, but it must stay inside the polygon.

| Waterloo | East | South | Basis |
|---|---:|---:|---|
| Beechwood | −660.0 | 1,015.8 | District, interpreted |
| Clair Hills | −3,005.4 | 2,376.1 | Polygon |
| Eastbridge | 2,776.1 | −4,675.2 | Polygon |
| Lakeshore North | −1,653.5 | −2,981.1 | Polygon |
| Lakeshore South | −904.1 | −2,036.8 | Polygon |
| Laurelwood | −4,136.7 | −1,079.6 | Polygon |
| Lincoln Heights | 2,900.1 | −998.8 | Polygon |
| MacGregor Albert | 1,219.4 | −189.5 | Polygon |
| Mary Allen | 2,449.4 | 718.2 | Polygon |
| Northdale | 657.0 | −672.3 | Polygon |
| Rummelhardt | −2,268.2 | 2,352.3 | Polygon |
| University Downs | 4,294.8 | −2,151.3 | Polygon |
| Uptown | 1,592.5 | 669.9 | OpenStreetMap node 1557479424, observed |
| Vista Hills | −4,425.3 | 1,340.9 | Polygon |
| Westvale | −1,202.6 | 2,802.9 | Polygon |

| Kitchener | East | South | Basis |
|---|---:|---:|---|
| Alpine | 5,131.5 | 5,505.5 | Polygon |
| Auditorium | 5,842.2 | 2,285.7 | Polygon |
| Breithaupt Park | 3,826.4 | 340.1 | Centre of city park 2496, inferred |
| Bridgeport | 5,296.6 | −1,222.9 | Polygon |
| Cedar Hill | 4,464.5 | 2,686.1 | Polygon |
| Central Frederick | 5,317.8 | 1,568.4 | Polygon |
| Centreville-Chicopee | 9,627.6 | 4,114.1 | Polygon |
| Cherry Park | 2,700.0 | 2,145.4 | Polygon |
| Country Hills | 5,396.3 | 6,442.9 | Polygon |
| Doon Pioneer Park | 9,049.1 | 9,292.6 | Polygon |
| Downtown | 4,386.5 | 1,929.6 | Polygon |
| Eastwood | 6,502.9 | 3,100.5 | Polygon |
| Green Belt | 353.3 | 2,925.9 | Polygon |
| Highland-Stirling | 4,299.5 | 4,088.4 | Polygon |
| Huron | 5,001.7 | 9,638.0 | Polygon |
| King East | 5,667.4 | 2,880.2 | Polygon |
| Midtown | 2,700.9 | 1,519.7 | District "KW Hospital", inferred |
| Mill-Courtland | 4,917.6 | 3,319.7 | Polygon |
| North Six | 3,763.4 | 5,447.5 | Polygon |
| Olde Berlin Towne | 4,500.8 | 1,723.8 | Polygon |
| Stanley Park | 8,283.2 | 1,485.4 | Polygon |
| Victoria Hills | 1,611.0 | 3,315.7 | Polygon |
| Victoria Park | 3,409.2 | 2,754.6 | Polygon |
| Westmount | 1,526.8 | 2,055.7 | Polygon |
| Williamsburg | 2,071.7 | 7,566.7 | Polygon |

`area(x, z)` names the neighbourhood at a point by these rules:

1. Take the active neighbourhood polygons of that point's city. That is 43 in Waterloo, leaving out the inactive Village on Clair Creek and Chippendale, and 23 in Kitchener.
2. Polygons overlap, so the one with the smallest area wins. Equal areas are settled by ID. Downtown is 7.65 km² and overlaps at least eight smaller ones, so it wins only where nothing smaller applies.
3. If none contains the point, return the planning district with `planning: true`.
4. If neither does, return `undefined`. One in twenty addresses was tested. Eight of 2,794 in Waterloo and one of 6,634 in Kitchener had neither.

Each result has `name` and `group`. Group `Lakeshore` holds Lakeshore North and South. Group `Uptown` holds Uptown West and Uptown North. Group `Beechwood` holds the nine Waterloo polygons whose names contain "Beechwood". For all others the group equals the name. Captions show the group, and labels show the name. Remove the words "Neighbourhood Association", "Community Association", "Recreation Association", "Community Group", "Neighbourhood Alliance", "Community Neighbourhood Association" and "In The Civic Centre" from display names. Keep the full name as an alias.

Breithaupt Park and Midtown have label points but no published polygon, so `area` never returns them. When the city publishes their polygons, the importer replaces both inferred rows.

### Services

`services(signal)` gives point records for shops, food places and public services, because the minimap and search need a door to point at. A record has `id`, `key`, `name`, `city`, `x`, `z`, `doorBasis`, `building` and `permitted`. On 24 December 2026 OpenStreetMap had 4,329 named candidates, including 1,520 shops, 392 fast food places, 382 restaurants, 169 cafes, 72 banks and 60 fuel stations.

- `key` is a key in the `map-icon-set` catalogue, read with `lookup` from `src/things/map-icon-set/catalogue.ts`. The tool holds one table from OpenStreetMap tags to keys, because the words differ: `amenity=fuel` is `gas` and `amenity=restaurant` is `meal`. A candidate with no matching key is left out and counted in the build report.
- The game already has about 105 campus service records with checked doors, from `entrances(blocks)` in `src/things/map-icon-set/campus.ts`, keyed by OpenStreetMap way. Import those rows first with their key, name, door and `permitted` value. Drop an OpenStreetMap candidate with the same key inside the same building, so that no campus service appears twice.
- The door is the building's mapped entrance within 30 m, `doorBasis: "mapped"`. Otherwise it is the nearest point on the building wall, or the mapped point itself when there is no building, `doorBasis: "inferred"`. Thirty metres is chosen to stay within one shopfront row.
- Inside the playable outline, the door in those campus records wins over both, then a door in `campus.json`.
- `permitted` is `true` unless the source says `access=private` or `access=no`, or the kind is a workplace without public service. Readers show only rows that are exactly `true`.

Hours, ratings, photos, phone numbers and room numbers are never in this file. `maps-app-backend` owns them and joins by `id`.

### Credits

`manifest().credits` returns these three lines, and the tool writes them into the manifest: "© OpenStreetMap contributors", "Contains information provided by the City of Waterloo under licence" and "Contains information licensed under the Open Government Licence – The Corporation of the City of Kitchener". The map screen's present link in `index.html` stays. The items that draw the map show all three lines in their credit place.

### Budgets

| Item | Measured in trials, gzip | Limit |
|---|---:|---:|
| Largest near page | 7,526 bytes for key `6_24`, buildings, roads and green areas | 24,000 bytes |
| Largest mid page | 67,092 for roads and paths, plus about 5,281 buildings × 30 = 158,430 | 320,000 bytes |
| Largest far page | 31,133 for roads | 90,000 bytes |
| Largest far fine payload | 131,907, plus at most 16,854 buildings × 30 = 505,620 | 700,000 bytes |
| Addresses | 489,747 | 1,000,000 bytes |
| Manifest | Not measured | 250,000 bytes |
| Everything published | Not measured | 40 MB |

The value of 30 bytes per building is 7,526 ÷ 249 records in the densest near page. The limits are chosen with room for names, IDs and the records the trials left out.

At runtime hold at most 48 MiB of decoded data, counted as 8 bytes per coordinate and 2 bytes per text character. Run at most four requests and one decode at once. Decode in a worker. Accepting a page on the main thread may take at most 2 ms. These limits are chosen, because nothing of this item runs yet.

## States and edge cases

- **Before first use:** the service exists and has fetched nothing. The manifest loads on the first call. Setup must not throw, because one feature that throws in setup stops every feature and the game does not start. It fetches nothing, starts no worker and computes no outline. The worker starts on the first page request, inside a guard that falls back to main-thread decoding.
- **Loading:** two readers of the same page share one request. A reader that aborts leaves the other unharmed. The request itself is aborted only when no reader is left.
- **Failure:** after a network error or a wrong digest, retry after 0.5 s and 2 s, then reject with an error naming the page. A later call starts again. A failed page never returns an empty result, because an empty page means that nothing is there.
- **Empty squares:** the manifest lists each empty square of the rectangle. `page` returns zero records for it without a request. A key outside the rectangle rejects with `RangeError`.
- **New version published during play:** a missing page file makes the service read the manifest once more. If the revision changed, it clears its cache, emits `revision` and rejects with `Superseded`. Readers ask again. If it did not change, the ordinary failure applies.
- **Late result:** a result from an earlier generation is thrown away. It never enters the new cache.
- **Stop and restart:** `ctx.onCleanup` aborts all requests, ends the worker, clears the cache and removes the listeners. A restart begins with a new generation and no old data.
- **No worker or no `DecompressionStream`:** decode on the main thread with one page per frame, or reject with `Unsupported` when decompression is missing. The readers then use their own fallback.
- **Memory limit:** discard the least recently used page that no reader holds. Never discard a held page. If held pages alone pass 48 MiB, finish the request and record a warning in `stats()`.
- **Exact edges:** a point on a square's west or north edge belongs to that square, and one on its east or south edge belongs to the next. A point exactly on the city line belongs to Waterloo (chosen).
- **Broken shapes:** the importer rejects lines with fewer than two different points, rings that are open or have no area, and rings that cross themselves and cannot be split cleanly. It names each in the report. Real errors are fixed in `corrections.json` with a source, a date and a reason.
- **Interrupted build:** the tool writes into a temporary folder, checks everything and then switches the manifest last. A stopped or failed build leaves the old release working. Files that no manifest names are deleted only by the next successful build.
- **Shrinking source:** if a refreshed source loses more than 2 percent of its rows, the build stops and asks for an entry in `decisions.json`. The limit is chosen.
- **Time, weather and season** change nothing. Closures, snow, detours and destroyed buildings belong to live items that refer to these IDs.
- **Save data:** nothing is saved. Other items may save an ID. `resolve(id)` follows `retired.json` from an old ID to its replacement, or returns `undefined`.
- **Coverage is not permission.** A record does not say that the player knows a place, may enter it or can walk there.

## Interfaces

### Files

- Runtime: `src/things/city-map-data/` with `index.ts` for types, `thing.ts`, `service.ts` and `worker.ts`.
- Tools: `tools/things/city-map-data/` with `acquire.mjs`, `build.mjs`, `check.mjs`, `read.mjs`, `view.mjs`, tests, `corrections.json`, `decisions.json`, `retired.json`, `sources.lock.json` and packed source files in `sources/`.
- Release: `public/assets/things/city-map-data/` with `manifest.json`, the folders `near`, `mid`, `far` and `fine`, and `addresses`, `areas`, `services` and `streets` files.

Store each payload as gzip data in a file ending `.bin`, named with its key and the first 20 characters of its SHA-256 digest. The `.bin` ending is needed because some servers unpack `.gz` files by themselves, which would then fail in `DecompressionStream`. `tools/server.mjs` also answers 404 for a path ending in `.gz`.

`tools/build.mjs` writes a `.gz` and a `.br` copy of every `.bin` file, and the server sends one of them. The browser removes only that outer layer, so decoding still works, but `dist` holds about three copies of each page. Milestone 1 makes `compress` there skip `assets/things/city-map-data`, so the size on disk is also the download size. The build time was not timed, so measure it with and without the pages.

### Service

The Thing ID is `city-map-data` and `requires` is empty. A reader must name `city-map-data` in its own `requires` to be sure that the service has started first.

```ts
type Detail = 'near' | 'mid' | 'far'
interface CityMap {
  manifest(signal?): Promise<Manifest>   // format, revision, built, bounds, cities, pages, empty, playable, sources, credits
  page(key, detail, signal, fine?): Promise<MapPage>  // key, detail, revision, bounds, records, release()
  addresses(signal): Promise<AddressBook>
  streets(signal): Promise<Street[]>     // id, name, type, direction, city, road IDs, municipal segment IDs
  services(signal): Promise<ServicePoint[]>
  areas(signal): Promise<Areas>          // then synchronous: area(x,z), city(x,z)
  street(x, z, signal, max?): Promise<{id,name,city,distance} | undefined>
  resolve(id, signal): Promise<MapRef | undefined>
  on('revision', fn): () => void
  stats(): Stats
}
```

- `page(key, signal)` with no detail is accepted and means `near`. This is the form the minimap spec uses.
- `fine` is read only for `far`.
- `playable` is an outline that `build.mjs` computes from `edgeRadius(x, z)` in `src/geo.ts`. That function takes a point and returns the radius in its direction from `CENTER`, (−21.24, 30.51). Sample every 0.1 degrees, or 3,600 points, which keeps the outline within 0.21 m of the true edge. With 720 points the error was 3.10 m. The function in `src/geo.ts` stays the authority. This item reports the limit and never moves it. `map-edge-and-beyond` and the streaming items extend it.
- `street` finds the nearest named road within `max`, 60 m by default, which is chosen to reach from the middle of a wide block front to its street. With no named road that near, as in the Arts Quad, the answer is `undefined`. It ignores paths, service roads and construction. It ignores motorways unless the caller passes `{motorways: true}`. A tie is settled by ID. It reads the near pages that the search circle touches.

`tools/things/city-map-data/read.mjs` exports `readCityMap({root})` for other build tools. It offers `records(kind)`, `get(id)`, `byAlias(source, id)`, `addresses()`, `streets()` and `query([west, north, east, south])` from the same release. Aliases use `osm/way/ID`, `waterloo-segment/SEGMENT_ID`, `kitchener-segment/ROADSEGMENTID`, `campus/ID`, and `waterloo/ID` and `kitchener/ID` for municipal buildings. The last two forms already mean buildings in `building-classification` and `campus-building-registry`, so road segments must not use them.

### What it uses

| Dependency | Use | Until it exists or when it falls short |
|---|---|---|
| `placement-data` | `project`, `hash` and `json` | Exists. Its OpenStreetMap and ArcGIS readers are private to `adapters.mjs` and read local files only. For downloads reuse `request`, `cacheFile` and `download` in `tools/things/street-furniture-survey/acquire.mjs`, which try three times with waits of 10 s and 20 s and stop a request after 150 s. `extract` in its `osm.mjs` removes tags, so write a separate tag list. The placement families are for objects, not map pages |
| `world-streaming` | The 256 m grid and the rule of 8 by 8 pages | Exists. `WorldStreaming.vectors(k, 'map', signal)` stays for the campus sheets and for `ground.ts` |
| `road-network-geometry` | `readFamily('road-network-geometry','roads')` for centre lines, widths, names and levels | Not built. Use the OpenStreetMap ways and the municipal road tables. Keep OpenStreetMap way IDs as aliases so that the later change keeps every street ID |
| `building-classification` | `readBuildings(root, audit)` in `tools/things/building-classification/survey.mjs` for merged outlines and heights. The published family is named `footprints` | Exists with campus coverage, 2,392 rows. Everywhere else use the source order above |
| `campus-building-registry` | Names, codes, former codes and footprint aliases | Exists |
| `map-icon-set` | `lookup` for service keys and `entrances(blocks)` for the campus service records | Exists |
| `navigation` | Nothing at runtime | It owns graphs, turn rules and routes |
| `maps-app-backend` | Nothing | Not built, and nothing here waits for it |

### What readers get

| Reader | Hook |
|---|---|
| `full-map-screen`, `phone-maps-app` | `manifest`, `page` with all three details and `credits` |
| `minimap-radar` | `page(key, signal)`, `manifest().revision`, `services`, `playable`, class `motorway` |
| `map-search-and-layers` | `addresses`, `streets`, `services` |
| `waypoints-and-gps-route`, `navigation` | `addresses`, `services` and `readCityMap()` with way and segment aliases. Lanes, restrictions and one-way rules come from `road-network-geometry` and `navigation`, which decide every route |
| `area-and-street-caption` | `area(x, z)`, `street(x, z)`, `city(x, z)` and building codes. It owns timing, hysteresis and wording |
| `street-name-signs` | `streets` with city, and road records meeting at a corner |
| `park-and-trail-signs` | Park and trail names, length and surface, with IDs. It finds entrances itself |
| `neighbourhood-entry-signs` | Neighbourhood polygons from `areas` |
| `city-and-regional-boundaries` | The two rings with their source and date. When that item publishes legal limits, it decides bylaws and police areas. This item keeps deciding map labels and address cities |
| `room-and-building-finder`, `indoor-floor-maps` | Building IDs, codes and former codes. Rooms stay with `campus-room-registry` |
| `maps-app-backend` | Stable IDs, points and service records to attach hours and ratings to |

The caption wishlist's example "Columbia St W · Lakeshore" does not follow from the published polygons. The 75 parts of that street lie in Vista Hills, Clair Hills or no neighbourhood polygon, where the map answers with the planning district. "Courtland Ave E · Mill-Courtland" does follow.

### Existing code

This item removes nothing and changes two shared files. `src/main.ts` gets a `cityMap` getter in the `walk` object, which exists only on localhost with `?qa` in the address. `tools/build.mjs` gets a second worker entry, `assets/things/city-map-data/worker`, and the compression skip described above. Without that entry the worker file is never built. Start it with `new Worker('/assets/things/city-map-data/worker.js', {type: 'module'})`.

`drawMap` in `src/hud.ts`, `Districts.title()` in `src/districts.ts`, `tools/map.mjs`, `public/assets/campus.json` and the streamed sheets all keep working unchanged. `full-map-screen`, `minimap-radar` and `area-and-street-caption` replace their own parts and own those removals. No saved value or cache of the present game refers to this item.

## Coverage

The map covers both municipal areas completely, and the margin as context. Sampling every 32 m, 1,099 near squares touch Waterloo and 2,260 touch Kitchener. Together they are 3,288, since 71 touch both. The pinned road and path extract has points in 3,124 near, 81 mid and 24 far squares, and the margin will add more.

| Content | Waterloo | Kitchener | Source count |
|---|---:|---:|---|
| Address points | 32,147 | 69,513 | Result of the rules above |
| Streets with addresses | 888 | 1,730 | Same run |
| OpenStreetMap highway ways | 24,024 | 34,972 | 168 are in both lists, so 58,828 different |
| Parks | 310 | 541 | Municipal rows before merging |
| ION stations | 8 | 11 | 19 in total |
| Neighbourhood labels | 15 | 25 | 40 in total |
| Coded campus buildings | 170 | 3 | 173 in total, without the outdoor codes TEN and WFF |

There are no random variants. The cities differ only as their data differs.

A build runs `acquire.mjs --refresh` only when someone asks for new data. It writes the retrieval time, source edit date, row count and digest to `sources.lock.json`. Ordinary builds are offline and give identical bytes. Ask Overpass for one theme at a time over the published rectangle, wait 20 s between themes, retry three times and then use the second mirror. The packed sources may total at most 40 MB, which is chosen.

## Art direction

Nothing of this item is visible in normal play. It adds no triangles, draw calls or texture memory, 0 MB in any compressed format, and needs no reference asset. Colours, line styles and label design belong to the readers.

The checks need a neutral drawing. `view.mjs` and the localhost overlay use the colours in the minimap spec: ground `#273737`, streets `#818880`, freeways `#c2a878`, water `#3c6c78`, parks `#31443a` and buildings `#657672`. Draw at the true width with a minimum of 1 px.

## Milestones

```json
[
  {
    "title": "Publish and read the campus squares",
    "goal": "Build the locked importer, the page format, the offline reader, the runtime service and the localhost overlay, and show the campus roads, paths and buildings lying on the real game walls and walks."
  },
  {
    "title": "Give every road and address its city",
    "goal": "Publish near pages with the roads, paths, streets and city line of Waterloo and Kitchener, the freeways and all 101,660 address points, with King Street separated correctly at the line."
  },
  {
    "title": "Add buildings, parks, water, rail and names",
    "goal": "Publish merged buildings with campus codes, parks, woods, water, rail, the ION track, all 19 stations, services, 40 neighbourhood labels and the area, city and street lookups."
  },
  {
    "title": "Finish all details and the whole map",
    "goal": "Publish the mid and far pages and the margin, prove that reduced pages match full detail, meet the size, memory and time limits, and survive failures, new versions and restarts across both cities."
  }
]
```

## Acceptance checks

### Shared setup

Milestone 1 delivers `node tools/things/city-map-data/check.mjs --through N --out DIR`. N is the last milestone to check and DIR is a new folder outside the source. It exits with an error on a failed check, an unplanned console error, an unhandled rejection or a missing picture. It uses two drivers.

- **Game pictures** (checks 1, 2, 3, 5 and 9) use the capture harness, which exists today: `node tools/things/capture-harness/run.mjs record SPEC --case ID --out DIR`. The case fields are `device` "desktop", `viewport` [960, 540], `when` "2026-12-19T12:00:00-05:00", `sky` "Clear", `seed` 12345 and `ticks` 2 with a still at 0. From these the harness sets the game's date, clock, sky and random numbers, and it freezes the game. Replacing `Date` alone would not set the sky.
- **Timing, failure and restart checks** (13, 16 and 17) use a plain Playwright driver with its own server and a fresh Chrome on Ralph, at 960 × 540 pixels, pixel ratio 1, with empty storage and `?qa` in the address. The harness cannot run them, because its clock and timers are simulated and a failed request ends the recording. Wait for `body.ready`, for `#loading` to reach opacity zero and for `walk`, then call `waterloo.set({sky: 'Clear', minute: 720})` on `walk.waterloo`.

The harness does not wait for a worker by itself. Milestone 1 therefore registers a capture adapter with `registerCapture('city-map-data', …)` from `src/things/capture-harness/thing.ts`. Its `prepare` takes `overlay`, true or false, and an optional `panel` with a page key. Its `ready('settled')` resolves when no request or decode is pending, and the case lists `city-map-data/settled` in `wait` after the four gates the harness always requires, `game`, `fonts`, `terrain` and `pose`. Its `observe` returns the service answers that a check asks for. No check depends on a resident, and nothing in this item is random.

Milestone 1 also adds these controls under `walk.cityMap`, which does not exist today: `overlay(on)`, which draws page lines in the world 0.05 m above the ground within 80 m, `panel(key, detail, fine)`, which draws one page in a 512 px test panel, `hold(match)`, `fail(match, times)`, `release()`, `stats()`, `limit(bytes)` and `service`, the runtime service itself.

- **View A, player camera:** `walk.go(57.8, 58.1, 1.438, 0.084)`, the Arts Quad. This is also where the game starts.
- **View B, wide:** a `fixed` harness camera with the player at view A. `at` is [62.8, 15.207, 64.1] in metres east, up and south, and `angles` is [0.695, 0.856] in radians, which looks at (57.8, 6.207, 58.1). The yaw is atan2(5, 6) and the downward pitch atan2(9, √61). The harness fixes the vertical view at 56 degrees.
- **View C, player camera:** `walk.go(24.5, −24.2, −0.28, 0.21)`, the walk beside Physics.

In the plain driver, require that `await walk.go(...)` returns `true`, since it returns `false` when travel is refused. Await `walk.cityMap.stats().pending === 0` before a measurement. `walk.info()` reports the last drawn frame. `view.mjs` makes map pictures without the game, at a stated centre, span and pixel size, with north up.

### Cases

1. **Milestone 1, normal player camera.** At view A turn the overlay on. Require the page `0_0`, because 57.8 ÷ 256 and 58.1 ÷ 256 both round down to 0. The drawn walks must lie on the paving. `streets` in `campus.json` have no IDs, so compare each path vertex with the nearest `foot` segment there. Take the 11 vertices within 60 m of ways 440992502 (six, from (24.72, 46.07) to (33.08, 86.14)) and 418578066 (five, from (33.08, 86.14) to (43.54, 108.07)). In the pinned extract all of them agree within 0.01 m, and the check allows 0.2 m. Report other vertices that differ by more, without failing. Some do, by up to 2.02 m, because `tools/map.mjs` simplifies and moves walks. If the new download has edited one of the two ways, list it and compare the pinned extract for that way. The outlines of AL (43250619) and LIB (43250626) must equal their `building-classification` geometry within 0.01 m.
2. **Milestone 1, wide view.** From view B take one picture with the overlay and one without. In the first, building lines must follow the visible wall bases. For the second, record the same case from a separate checkout of the commit before this item, without its fixture and wait entry. The picture and the `calls` and `triangles` that the harness records must be equal, with an expected difference of 0. Record the older commit twice first, and allow no more difference than those two show.
3. **Milestone 1, edge case.** Find MC in page `-1_-1`, since −157.58 ÷ 256 = −0.62 and −230.57 ÷ 256 = −0.90. Require one building with code `MC`, alias `osm/way/43250630` and city Waterloo. Its outline is the surveyed one, so do not compare it with OpenStreetMap. For each record that crosses an edge of this page, require the same `id` and an equal cut point in the neighbour, with a difference of 0. Points (255.9, 0) and (256, 0) must give keys `0_0` and `1_0`.
4. **Milestone 1, build.** Build twice, the second time with the input rows in reverse order. All bytes must be equal. Stop a build before the switch of the manifest and require that the old release still reads correctly. Feed a page with a wrong digest and require a named error and no records.
5. **Milestone 2, normal player camera.** At view C turn the overlay on. Only footways cross the edge at z = 0 near this view. Require that ways 836255150, 187709355 and 572462124 continue from `0_-1` to `0_0` with no gap, at x = 3.64, 16.81 and 18.81 within 0.05 m. For roads, require an equal cut point in the neighbour for every `road` cut in `readCityMap()` that is not on the map's outer edge. Then call `street(57.8, 58.1)` and require `undefined`, because the nearest named road is beyond 60 m. Call it again with `max` 150 and require Ring Road, city Waterloo, at 126.80 m within 0.05 m. A direct search over all named roads in `readCityMap()` must give the same ID and distance.
6. **Milestone 2, wide map view.** Draw both cities with `view.mjs` at centre (3,217.1, 3,050.6), span 22,000 m, 1,024 × 1,024 px. The centre is the middle of the two rings' limits. The city line must be closed, and the Conestoga Parkway, Highway 8 and Highway 401 must be continuous. Colour roads by city. In the data, the middle of every road segment longer than 1 m must lie inside its own city's ring, or outside both rings when its city is `outside`, except records marked `both`.
7. **Milestone 2, King Street.** This milestone downloads the address tables and records them in `sources.lock.json`. From those files, require exactly the five rows of the King Street table: 202, 96, 2, 191 and 363 points. Require one record for 976 King Street West, city Waterloo, at (2,218.27, 1,290.13), and one for 972, city Kitchener, at (2,228.15, 1,295.26). They are √(9.88² + 5.13²) = 11.1 m apart. Looking up 220 on any King Street must give North in Waterloo and West and East in Kitchener, three in total. No King Street North or South road piece may have city Kitchener, and no West or East piece may have city Waterloo.
8. **Milestone 2, address totals and privacy, edge case.** Require 32,296 − 40 − 109 = 32,147 Waterloo points, 69,515 − 1 − 1 = 69,513 Kitchener points and 101,660 together. Require 42 number and street pairs in both cities. Parse the locked sources and the release as JSON and collect every object key. Require that no key contains `OWNER`, `MAIL`, `POLL`, `ROLL_REFERENCE`, `PARCELID` or `CONTACT`, and that no key is `WARD`, ignoring case. Do not test values, which include real streets such as Howard. The address file must be at most 1,000,000 bytes. If the locked data is newer than 24 December 2026, recompute these totals with the independent counter in `check.mjs` and require equality with that instead.
9. **Milestone 3, normal player camera.** At view A require that `city(57.8, 58.1)` is Waterloo and that `area(57.8, 58.1)` is `undefined`, because no neighbourhood or planning polygon covers that point. With the overlay on, the outlines of coded buildings within 80 m must follow their walls. These are RCH, AL, LIB, SCH, TC, GH and DWE, where visible. Then show page `14_10` in the test panel. It holds (3,749.1, 2,606.3), as 3,749.1 ÷ 256 = 14.6 and 2,606.3 ÷ 256 = 10.2. That point must be inside `water/victoria-park-lake`.
10. **Milestone 3, wide map view.** Draw the ION line with `view.mjs` at centre (4,002.4, 1,074.9), span 9,500 m, 1,024 px. Require exactly 19 stations of class `ion`, in the order and at the positions of the table within 0.02 m, 8 in Waterloo and 11 in Kitchener. Each must lie within 25 m of an `ion` track. Both tracks must appear between Allen and Waterloo Public Square and through downtown Kitchener. The Grand River must be one continuous water body, and (10,176.4, 6,169.0) must be inside it.
11. **Milestone 3, names, edge case.** Require 15 + 25 = 40 label points, each inside its polygon where the basis is a polygon, and the basis `inferred` on Breithaupt Park and Midtown only. Require these answers from `area`:

    | Point | Expected name | Group | Reason |
    |---|---|---|---|
    | (4,005.69, 2,038.34) | Downtown | Downtown | Only polygon |
    | (3,749.1, 2,606.3) | Victoria Park | Victoria Park | 0.81 km² is smaller than 7.65 km² |
    | (5,416.19, 3,072.78) | Mill-Courtland | Mill-Courtland | Only polygon |
    | (4,341.87, 2,940.83) | Cedar Hill | Cedar Hill | 0.30 is smaller than 2.06 and 7.65 |
    | (1,553.39, 645.96) | Uptown West | Uptown | Group rule |
    | (1,237.06, −1,302.03) | Columbia | Columbia | Planning district, `planning: true` |

12. **Milestone 3, buildings.** Require 173 different campus codes on `building` records, 170 in Waterloo and 3 in Kitchener, and the codes TEN and WFF on outdoor records only. Pieces of one building share one `parent` and count once. `MC`, `DC`, `SLC` and `PSE` must each resolve to one building, `E7` must resolve to `PSE` and `HLTH` to `EXP` through `formerCodes`. Every record from `entrances(blocks)` must appear once in the services file with its key and door unchanged. No two published buildings on the same level may overlap by 50 percent or more of the smaller one. List any registry building that has no footprint, by code. Every service key must exist in the icon catalogue, and the names beginning "Tim Hortons" must number 50 in the data of 24 December 2026.
13. **Milestone 4, normal player camera.** Use the plain driver with the game running, not frozen. At view C, with an empty cache, hold page `0_0`, call for it, turn the overlay on and call `walk.go` back to view A before releasing. The game must keep drawing and accept movement, and `page` must settle once. Repeat with `fail` set to three failures. Expect requests at 0, 0.5 and 2.5 s, since 0.5 + 2 = 2.5, then a rejection naming the page, and a success on the next call.
14. **Milestone 4, reduced against full, wide map view.** With `view.mjs` draw the same pose from near pages and from the reduced pages at 1,238 × 1,238 px. Use mid at spans of 1,537 and 12,288 m and far with fine at 12,289 m, each centred on the Arts Quad (57.8, 58.1), on (4,005.69, 2,038.34) and on Fairway (8,103.05, 5,298.37). Leave out of both pictures what the detail table excludes. At most 0.1 percent of pixels may differ by more than 40 of 255 in any channel. An edge moves by at most 0.24 px, and the strongest contrast is 0xc2 − 0x27 = 155 for a freeway on ground, so one edge changes a pixel by at most 0.24 × 155 = 37. Water, roads and rail must show no break at any page edge.
15. **Milestone 4, coverage, edge case.** Read all 7,569 near, 121 mid and 36 far squares. Each must be a valid page or be listed as empty, and never both. The union of record IDs must equal the offline list. Each `far` ID must exist in `near`. A square with an address point may not be empty. A request for `56_0` must reject with `RangeError`. Make a contact sheet of 24 squares spread evenly over the sorted keys, 12 for each city, and require no blank square that the data does not call empty.
16. **Milestone 4, new version and restart.** Publish a second release with a changed name while a page is held. Expect one `revision` event, one `Superseded` rejection and the new name on the next call, with no old record afterwards. Then call `walk.things.stop()` during a load and `await walk.things.restart()`. These stop and start every feature of the game, not only this one, so read `walk.cityMap` again afterwards. Expect no late page and an empty cache, then exactly one worker after the first new request. Set `limit` to 1 MiB and read 100 near pages without holding them. The cache must stay at or below 1 MiB.
17. **Milestone 4, performance.** Check every file against the budget table. Then, with the game unfrozen at view A and no input, read near pages along King Street from (1,424.87, −577.78) to (4,587.83, 2,398.72) at 40 m/s of simulated travel. The straight distance is √(3,162.96² + 2,976.5²) = 4,343 m, or 108.6 s. Record the time of each main-thread task of this item through `stats()`, measured with `performance.now()` around it. The 95th percentile must be at most 2 ms, the cache at most 48 MiB, requests at most four at once and decodes at most one. With the item idle, repeat the second recording of check 2 with the same limit. Then load every mid page for the opening view, centre (95.76, 58.1) and span 2,949 m, and record bytes and time as the first baseline.

Run `npm run check` and `node --test tools/things/city-map-data/*.test.mjs` for every milestone. `npm test` does not include these. The tests cover the address rules, the name table, clipping with holes, simplification, the smallest-polygon rule and an aborted shared read, in temporary folders.

## Out of scope

- Drawing any map, label, colour or credit belongs to `minimap-radar`, `full-map-screen`, `phone-maps-app` and `map-icon-set`.
- Lanes, turn rules, kerbs and road surfaces belong to `road-network-geometry`, and routes to `navigation` and `waypoints-and-gps-route`.
- Hours, ratings, photos, live transit times and closures belong to `maps-app-backend` and the live items behind it.
- Search ranking and filters belong to `map-search-and-layers`. Captions belong to `area-and-street-caption`.
- Legal boundaries, bylaws and police areas belong to `city-and-regional-boundaries`.
- Building facts, floors, rooms and entrances belong to `building-classification`, `campus-building-registry` and `campus-room-registry`.
- Making more land playable belongs to `map-edge-and-beyond`, `world-streaming` and `city-terrain-elevation`.
- Cambridge, its planned ION extension and the townships beyond the margin are not included.
