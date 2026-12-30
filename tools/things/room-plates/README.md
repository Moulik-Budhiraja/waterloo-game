# Davis floor 1 signs

## What the four mounts mean

The [Davis level 1 drawing](https://www2.cms.math.ca/Events/winter17/DC-floor1.pdf) dated April 2016 distinguishes 1350 from 1350A and 1351. On 20 December 2026 I compared the drawing, the registry and the model. The two verified corridor approaches to room-000044 are 1842E (node 2882855664) and 1842F (node 2882855737). Each passes through two successive frames. Each frame carries one sign on the fixed return on the approach from circulation. The four raw points near the hall cannot be paired with these frames by array order. The resolver checks the physical parent, room, floor, survey anchor, facing and corridor before using the registry number.

The [Facilities policy](https://uwaterloo.ca/facilities/policies-guidelines/interior-signage) endorsed 9 January 2008 calls for a consistent building standard and restricts exterior-facing signs. The [floor index](https://uwaterloo.ca/facilities/floor-plans) confirms the building and floor range. Neither establishes colour, mounting height, substrate or tactile status here. The plan shows the entrances but supplies no wall elevation. I used the repeated dark blue trim in the hall and the grey backing from Room.plate, plus the spec's chosen warm print and dimensions. The small rim and separate fasteners surround the printed insert. The old wide overhead number panels disappear together while the closer and structural frame stay in place. Mount and finish are modelling choices.

Raised print and braille are independently unknown on the real doors. The private headerless fixture follows the [2024 Canadian guidelines](https://www.brailleliteracycanada.ca/storage/standards/BLC%20Accessible%20Signage%20Guidelines%202024.pdf) and the spec's chosen dimensions. Its relief uses the bundled Inter Bold curves, a 1 mm rise and a 0.25 mm shoulder. Read the five UEB cells as numeric indicator, 1, 3, 5 and 0. The test decodes the exported mesh to check all twelve tips, profiles, dot pitches and cell spacing. Only full detail is allowed for this fixture.

## Reproduce from the source root

Use Node 24, installed game dependencies and Chrome with Metal. Point OUT at a fresh absolute directory outside source. Keep the incomplete draft there. No command below installs a release.

```sh
node tools/world/findings/spec-room-plates/audit.mjs --detail > "$OUT/calls.json"
node tools/things/campus-room-registry/release.mjs "$OUT/draft"
node tools/things/room-plates/inventory.mjs "$OUT/draft" > "$OUT/join.json"
PLATE_DRAFT="$OUT/draft" node --test tools/things/room-plates/plate.test.mjs
node tools/things/asset-pipeline/asset.mjs check room-plates/plate --out "$OUT/check"
npm run check
node tools/things/room-plates/game.mjs "$OUT/game" "$OUT/draft" --production
```

The first inventory preserves the legacy caller lists. The second joins by block or wing, includes BSC even without its layout code, and retains every registered sheet and its gaps. A label may invoke a plate and a divider may invoke both. Only captioned dividers are candidates. Never add those counts together. Unmatched layouts and unsurveyed floors are unresolved. The original reviewed release subset remains the four 1350 mounts. The expanded floor is available only on a QA page with the private registry. Production keeps the original batch while no complete revision is available. Only the first, isolated loopback QA browser context intercepts registry files. The second reads the unmodified release pointer and verifies that no batch was split.

The host calls the rendered-room hook after construction. Only one generation may attach at a boundary. On the first failure, the old assembly stays visible. A failed refresh keeps the last complete assembly. The room owns disposal and movement collision. The damage fixture remembers removed support IDs across a room reconstruction within the session. No sign writes a save or changes access. Catalogue rows remain available after eviction with resident set to false.

The game runner uses the capture harness clock, condition fixture, actor replay and zero-update camera poses. It records full-resolution PNGs, camera matrices, masks, events and paired counters under OUT. All scheduled failures use the private clock. The Hall walk uses 90 input updates in clear daylight, 21:00 rain and fallback. The Concourse walk uses 300 and two relative mouse turns in clear daylight, 21:00 overcast and fallback. The timing samples include a synchronous GPU readback and describe whole frames on a shared machine. They cannot certify the separate device budgets.

## Regenerating the plate

Only regeneration needs Python 3 with fonttools 4.56 and Blender 5.3.1. Run outline.py and atlas.mjs in this directory from the source root using their full relative paths. Update the recipe's input digests if either relief input changed. Use the asset pipeline build command with model room-plates/plate and its normal publish switch to rebuild the six exports. The 512 square single-channel R8 glyph field costs 349,525 GPU bytes with mips. It retains 262,144 bytes of CPU texels per live generation. This is a lossless coverage field in place of the spec's block-compressed encoding. The printed insert combines the coverage in its own material. The game supplies the text, so bare GLBs have empty printed faces.

After changing geometry, rerun the game on the forced levels first. Inspect full images and the masks before running `node tools/things/room-plates/qualify.mjs "$OUT/game"`. That command regenerates the printed-only per-mount measurements. Rerun the game and inspect the reverse sweep. There is no general approval for reduced levels. Only the measured fine-pointer profile, export digests, angular samples and projected size limits can enable the first reduction. The second reduction failed the image comparison and stays disabled. Missing approved Ontario stop art also remains an ordinary reference review failure.

## Floor 1 preview

The Davis builder reports the actual gaps cut by surveyedRooms, including overlaps, shared walls and repeated visits. In the private QA run, 161 records yield 67 named or numbered approaches after removing duplicates and excluding the open 1330 area. The two 1350 and two 1351 vestibules have two successive frames each. In addition there are two library doors, seven sheet matches, two lift identifiers, six stair identifiers, three lobby exits, three lobby directories and eight plans. That gives 106 mounted faces. A clamp or carrier is hardware, never an extra destination.

Opening locations and approach sides are modelling decisions. The [April 2016 drawing](https://www2.cms.math.ca/Events/winter17/DC-floor1.pdf), the game geometry and the owner data were checked on 20 December 2026. The drawing supplies 1818 at the concourse and 1819 at the library. The [library accessibility description](https://uwaterloo.ca/lib-accessibility/spaces) and [library map](https://clickable-floor-plans.lib.uwaterloo.ca/maps/davis-centre/dc-main) distinguish Main and Lower. The concourse panel faces the corridor on the positive side of its bank. The library panel uses the opposite side to keep the reading point clear. The reader stands 900 mm off each mount. The printed marker never follows the player.

The six inter-storey flights have distinct landing points. The library stair tags use the nearby 1805 and 1806 cores. Gallery tags use the adjacent approach identifiers 1841A/B and 1842A/B. These are inferred local wayfinding references. The drawing does not document signs on the exact built flights. The other six flight records are within the lecture halls. The two south stair enclosures marked 1809 and 1810 have frames but no playable inter-storey flight. The west library stair has no suitable wall within reach. A fitted carrier on its steel rail shares the plan and stair plate. It stays outside the stair width. Its two feet bear on the existing crossbar and a single box travels through publication, damage and removal with the pair.

The [washroom list](https://uwaterloo.ca/equity-diversity-inclusion-anti-racism/initiatives/menstrual-equity-waterloo/washroom-locations) and [all-gender list](https://uwaterloo.ca/equity-diversity-inclusion-anti-racism/initiatives/all-gender-washrooms-project/washrooms-list) take precedence over older designations. Use 1934 and 1921 for men, 1935 and 1920 for women, and 1925 and 1926 for the two single-stall all-gender washrooms. The 1921 designation follows the drawing. The stack pairs and adjoining 1927 are matched by order, side and neighbouring rooms. Their door IDs are unverified, as are the builder-created gaps at 1301B and 1336. Silent Study is a function only. Do not resolve a unique visitor destination by a shared name. The direct auditorium exits retain their powered faces. The three public lobbies have separate inward-facing directories.

The [closure history](https://uwaterloo.ca/math/news/closer-look-waterloos-tunnels-and-bridges) confirms the old MC route is gone. The game's links to other buildings leave from another level. No departmental reception or paper route was verified on this floor. Mathematics and DC are short-lived substitutions on the concourse return. Their controlled data exercises the building cap, turn boundaries, route validity and closure. The neutral directories show selected destinations and first turns for arrivals through each entrance. The base floor silhouettes, rooms, holes and landing markers are redrawn from game geometry. Closed and restricted areas get no suggested path. Leader lines avoid the label boxes.

The preview deliberately retains gaps where the evidence cannot assign an identity. The remaining anonymous geometry includes repeated contacts at the public washroom vestibules, amalgamated office polygons at the northeast end, and a toilet polygon by the lettered study rooms without a defensible room join. Keep the registry incomplete until the owner reconciles them. No authenticated drawing, invented tactile installation, synthetic live route or new access grant is used.

## Reproducing the preview

Use the draft command above. The second game context tests the ordinary release pointer with no draft interception. The local game runner closes its muted Chrome session and server even when an assertion fails.

```sh
PLATE_DRAFT="$OUT/draft" node --test --test-concurrency=1 tools/things/room-plates/{plate,wayfinding}.test.mjs
for model in panel strip paper shoe rail; do
  node tools/things/asset-pipeline/asset.mjs check "room-plates/$model" --out "$OUT/check-$model"
done
node tools/things/room-plates/game.mjs "$OUT/measure" "$OUT/draft" --measure
node tools/things/room-plates/game.mjs "$OUT/game" "$OUT/draft" --production
```

Inspect the forced comparisons before updating the four Hall measurements with qualify.mjs. The four identical 1350 faces share a batch in the expanded preview. Only those printed forms select medium detail, and all four must qualify for a common level. The other models stay at full detail. Keep the lowest export disabled. The seven paired views hold actors fixed per streaming region and visit automatic detail in reverse order. The separate visibility mask uses scene depth. The overhead rays can pass through the open strip beside the roof. The runner records each front hit to distinguish that view from a sign drawn through an opaque slab.

Regenerate the Inter Bold drawing outlines with `python3 tools/things/room-plates/glyphs.py --panels` and save stdout to the item's inter.json. The source font and its licence are bundled with @fontsource/inter. The panels share two RGBA8 1024-square mipmapped fields (11,184,808 GPU bytes plus 8,388,608 CPU bytes). Each channel holds a plan orientation or a directory. The marker and leader are drawn per instance. Small signs share the plate atlas. Mutable data lives in compact per-batch float tables. A healthy refresh retains the shared page pair for the same revision. The conservative cost estimate counts both generations during replacement. Test-only swaps of the fourth channel can allocate a second pair. The decoded fallback exceeds the compressed target, and the phone memory and timing budgets remain unqualified.

## Campus preview, 20 December 2026

Rebuild against a local, unpublished room draft. Use an output directory outside the checkout. The census writes a private report and a smaller schedule of game captions, model positions and sign finishes. Inspect both and compare the smaller file with the published model schedule. Do not copy the registry, census or its room records into public assets.

```sh
node --max-old-space-size=1250 tools/things/room-plates/census.mjs "$OUT/draft" "$OUT"
cmp "$OUT/sites.json" public/assets/things/room-plates/sites.json
node --max-old-space-size=1100 tools/things/room-plates/replay.mjs "$OUT/draft" "$OUT/census.json"
PLATE_DRAFT="$OUT/draft" node --test --test-concurrency=1 tools/things/room-plates/{plate,wayfinding,campus}.test.mjs
```

The sheet pass includes every parent and floor in the draft. The model pass separately records CAD frames, captioned dividers, library cores, narrow office doors, lecture entrances, exterior openings, links and landings. It groups touching paired CAD leaves, then joins printed candidates on the approach. The Davis first-floor survey keeps its explicit vestibule frames. Each model row lists expected, placed, missing and unexpected keys. Sheet rows also retain unjoined rooms and circulation records. The census cannot identify the function of every cutout, tell every closet from a room or supply a drawing for an unbuilt floor. A successful replay verifies the fitted subset only. The coverage gaps remain failures.

The [Facilities policy](https://uwaterloo.ca/facilities/policies-guidelines/interior-signage) sets building limits. The dominant existing permanent game palette supplies the selected colours for each parent, with the surveyed Davis finish taking precedence. The substrate, dimensions and placement are inferred. Raised lettering and braille remain unknown. No new department reception has a verified allocation. Existing standalone signs and kiosks keep their owners and barriers. Neutral directories list selected reachable destinations and initial branches on the same floor. Plans use the actual model footprint and wall marks. Unverified circulation remains incomplete.

The February 2024 [Iron Warrior guide](https://iwarrior.uwaterloo.ca/media/2024/02/w24i1.pdf#page=5) places a Davis decision after the ECE offices on EIT 2 from Physics. The precise paper location and arrow are inferred from the game. Use the north lift to 3 for the route via CIM 2 to DC 2. Check the reciprocal Physics joint, lift service and both link endpoints, then sample each floor's connected walking space. The [December 2025 closure account](https://uwaterloo.ca/math/news/closer-look-waterloos-tunnels-and-bridges) rules out the old MC bridge.

The feature host reads the schedule only for a matching incomplete registry on loopback QA. Unmatched floors keep their old sign ranges. To ask about a room before first entry, await `lookup(parentId, roomId, signal)` after resolving the room. It validates the registry revision, number, floor and parent, and releases its handle. Once a floor publishes, its catalogue supersedes the survey even after eviction. A nonresident result never authorizes entry. The synchronous queries return published records. Temporary closures suppress the affected printed route and its query together.

Run these game checks separately, with a single muted browser at a time. The device flag uses a touch viewport on the local GPU. The performance log includes frozen readbacks and a separate uncullable diagnostic population. Do not use these runs to certify other hardware. Linework pages use one, two or four channels according to the number of layouts. The CPU upload arrays are discarded after upload and context restoration rebuilds from the checked inputs. Peak counters include shared resident pages and overlapping kits, excluding JavaScript heap and driver staging.

```sh
node tools/things/room-plates/game.mjs "$OUT/pairs" "$OUT/draft" --pairs
node tools/things/room-plates/game.mjs "$OUT/tour" "$OUT/draft" --campus --tour
node tools/things/room-plates/game.mjs "$OUT/revisions" "$OUT/draft" --campus --revision
node tools/things/room-plates/game.mjs "$OUT/recovery" "$OUT/draft" --campus --restore --production
node tools/things/room-plates/game.mjs "$OUT/desktop" "$OUT/draft" --campus --cost
node tools/things/room-plates/game.mjs "$OUT/phone" "$OUT/draft" --campus --cost --phone
```
