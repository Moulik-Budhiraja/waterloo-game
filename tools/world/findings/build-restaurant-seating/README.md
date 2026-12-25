# Restaurant seating, milestone 3

## Reproduction

Use Node 24 in the prepared source. Set OUT to a fresh absolute directory outside the source and CHROME_PATH to Chrome for Testing. Run the first audit in the unmodified source and the remaining commands in the adopted source.

```sh
node tools/world/findings/spec-restaurant-seating/audit.mjs --routes > "$OUT/before.json"
node tools/world/findings/spec-restaurant-seating/audit.mjs --routes > "$OUT/after.json"
node tools/things/restaurant-seating/reconcile.mjs "$OUT/before.json" "$OUT/after.json" > "$OUT/callers.json"
node tools/things/restaurant-seating/check.mjs --case 9 --out "$OUT/frames"
```

Cases 7 through 9 share the same seeded run. The standalone census.mjs --out DIR writes coverage.json without a browser. The model cost maxima are per definition, before batching. The comparison reads raw pixels from the default framebuffer twice. Both passes select full detail because no cheaper level is certified. The nonempty check covers the framebuffer. It cannot certify a reduced subject. The old measure.mjs one-frame E assertion predates timed seating. Keep its initial images and samples as the control.

## Coverage as of 25 December 2026

The 13 December campus pack supplies Waterloo floors. The separate Kitchener deficit is open. Neither the policy tests nor a wishlist entry supplies a physical Kitchener room.

Of 126 shop records, 123 have visitable floors. Sole, CIBC and loop have no visitable floor. The 84 seated order floors contain 2,790 seats including seven waiting chairs at Shinwa and twelve salon and dental seats upstairs at Linden. The remaining 2,771 have table or counter bindings. The 155 places on 17 other seated floors stay with their owners, including the 34 uses of dinerTable for nails and board games. The census preserves the original shop-wide 2,479 free and 466 occupied places. It checks new group keys and the counts again in reverse floor order.

The campus adapters cover REN, V1, DLR, PI, HLTH, REV, UTD, CGR, SLC and MC. Unclassified campus seats stay with the existing room, including study and event uses. Empty MC cabaret stools without an activity point remain decoration. The exterior adapters join the first site publication at six operators. The 24 pizza places on four hexagonal tables retain their paired 478 mm pitch, below the 500 mm review threshold.

Group spans are construction offsets, including adjacent details. They are unsuitable for wholesale deletion. The Food owner's embedded display spans and available table patches are separate. Room bodies, parasols, collision, cookers, dish art, lightmaps and menus stay in their original batches. The Williams adjustment resizes the existing rear frame and its blocker. No extra mesh, independent stock or second input provider is installed. Table events index the active room or exterior. The offline floor census includes unloaded rooms.

## Visual evidence and gaps

[Baywood end view](https://baywoodinteriors.com/wp-content/uploads/2015/10/Baywood-Pics-from-Morgan-004.jpg) has a glossier wooden top and narrower dark chair backs than the game. [Nuri listing](https://lh.rdcpix.com/62e58c9e66fc5f32e5318850c320f685l-f280403882r.jpg) shows the red buttoned seat, mixed tub colours and grill inserts. The game has a brighter wall and less metal reflection. Exposure dates unknown. The Williams rear setback is inferred from the seated student vertices at contact and the row end. It is not a surveyed dimension or a swept clearance test. The campus bench calibration URL returned HTTP 403, with response digest starting 3fb86916 instead of e6d0d85a. No approval.

Service stock, the eight consumer evidence records, permissions, checkpoint failure and delivery races are test inputs. No operator stock or autonomous reset driver was found. Existing illustrated meals stay with their original owner, and no legacy group is declared roll-under accessible from dimensions alone.
