# Davis lecture hall plates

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

The first inventory preserves the legacy caller lists. The second joins by block or wing, includes BSC even without its layout code, and retains every registered sheet and its gaps. A label may invoke a plate and a divider may invoke both. Only captioned dividers are candidates. Never add those counts together. Unmatched layouts and unsurveyed floors are unresolved. Only the four reviewed mounts are eligible. Production keeps the original batch while no complete revision is available. Only the first, isolated loopback QA browser context intercepts registry files. The second reads the unmodified release pointer and verifies that no batch was split.

The host calls the rendered-room hook after construction. Only one generation may attach at a boundary. On the first failure, the old assembly stays visible. A failed refresh keeps the last complete assembly. The room owns disposal and movement collision. The damage fixture remembers removed support IDs across a room reconstruction within the session. No sign writes a save or changes access. Catalogue rows remain available after eviction with resident set to false.

The game runner uses the capture harness clock, condition fixture, actor replay and zero-update camera poses. It records full-resolution PNGs, camera matrices, masks, events and paired counters under OUT. All scheduled failures use the private clock. Walks use 90 real input updates each. The timing samples include a synchronous GPU readback and describe whole frames on a shared machine. They cannot certify the separate device budgets.

## Regenerating the plate

Only regeneration needs Python 3 with fonttools 4.56 and Blender 5.3.1. Run outline.py and atlas.mjs in this directory from the source root using their full relative paths. Update the recipe's input digests if either relief input changed. Use the asset pipeline build command with model room-plates/plate and its normal publish switch to rebuild the six exports. The 512 square single-channel R8 glyph field costs 349,525 GPU bytes with mips. It retains 262,144 bytes of CPU texels per live generation. This is a lossless coverage field in place of the spec's block-compressed encoding. The printed insert combines the coverage in its own material. The game supplies the text, so bare GLBs have empty printed faces.

After changing geometry, rerun the game on the forced levels first. Inspect full images and the masks before running `node tools/things/room-plates/qualify.mjs "$OUT/game"`. That command regenerates the printed-only per-mount measurements. Rerun the game and inspect the reverse sweep. There is no general approval for reduced levels. Only the measured fine-pointer profile, export digests, angular samples and projected size limits can enable the first reduction. The second reduction failed the image comparison and stays disabled. Missing approved Ontario stop art also remains an ordinary reference review failure.
