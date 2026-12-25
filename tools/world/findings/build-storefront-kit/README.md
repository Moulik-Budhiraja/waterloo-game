# Storefront coverage and comparison

Use Node 24 from the game root with dependencies and Chrome for Testing installed. Supply an empty sibling directory for each capture. Keep the raw frames and per-sample logs there.

```sh
node tools/things/storefront-kit/census.mjs > ../edges.json
node tools/world/findings/spec-storefront-kit/audit.mjs
node tools/world/findings/spec-business-signage-family/audit.mjs
node --test tools/things/storefront-kit/*.test.mjs
node tools/things/storefront-kit/check.mjs 3 ../take
node tools/world/findings/build-storefront-kit/report.mjs ../take
```

The December 13 Plan has 126 Waterloo shops. The renderer emits glass on 152 of 577 edges, including 22 returns. The remaining 407 walls and 18 edges of three doorless shells have no assigned display. Near and far have the same 391 display quads with the same damage ordinals. The larger audio census includes backed faces outside these ranges. The three entrance families account for 68/130 street, 61/130 plaza and 1/130 big box. Seven shops have two entries. Kitchener has no supplied shop layout. The separate contract tests use synthetic hosts, never an inferred address. The scans retain existing callers, authored construction, names, screens, upper doors, roofs, art and route reservations.

The census removes and restores each quad using its recorded index range and checks every position before masking. The live adapter leaves the solver face, persistent state and occupied repair check with DamageModel. Legacy shell faces have no independent rigid parent to exchange with BreakageService. No loose pane is spawned. Existing templates supply the one-shot hood transfer. Existing notices remain with their bank. The 16 downstream contract checks are fixtures. Display bounds clip horizontal room intervals against supplied exclusions. Unknown depth and shelter are not surveyed fields.

Compare the [Lester photo](https://ddfcdn.realtor.ca/listings/TS639263200544000000/reb82/highres/2/x13842052_1.jpg) and the [dated evidence](../lester-112-fascia-evidence/README.md). Unit 112 has a right-side door, food images and a broad silver divider. The game preserves its differing sign and food artwork. The green projection stops at the adjacent unit. The listing date is September 29, 2026. Capture date unknown. The separate fascia heights on King West, breaks in the Weber grocery canopies and the [Bridgeport recess](../bridgeport-store-approach-evidence/README.md) are construction controls from the spec, with no new metric inference or live placement.

The comparison changes only the display index encoding. It uses unsigned bytes when no index reaches 255. All attributes, triangle order, materials and depth remain unchanged. Coverage is measured by hiding that glass for a diagnostic readback and comparing the changed pixels in each mode. Roof-occluded views cannot establish visible coverage. Timings compare full and packed buffers in one build. The overlap benchmark submits 80 instances per scene with full triangles in every distance group, then a separate depth pass. It does not measure every live shadow cascade. The stress triangle ceiling is exceeded.

## Lazeez ordinary input

The initial 1.02 m E approach and the stop at 0.318 m produced no winner. On the expanded daylight run, 5 of 10 additional stances returned Pull. At u = −0.16 m and v = 0.40 m, E began a left-hand reach. The provider reported clear sight and blocked hand contact with 0.06079 m error, then a miss and recovery. The right hand also missed at u = −0.35 m and v = 0.46 m. W did not cross. The supplied grip-out point differs from the visible pull centre by 0.13979 m. This is a measured discrepancy, not proof of causation. The commercial legacy adapter still computes its own socket. The kit does not override reach acceptance, door commands or motion.
