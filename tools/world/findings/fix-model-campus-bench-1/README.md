# Supports of the Pride path benches and tables

The first model thickened each leg casting toward the inside of the loop. That left the base 25.5 mm above its pads and the mounting strip 10.9 mm under the boards, and pushed the rear strut into the backrest.

## What the photographs show

[Maker's photographs of this court](https://www.landscapeforms.com/ideas/univsersity-of-waterloo) and the [data sheet](https://landscape-forms.files.svdcdn.com/production/uploads/products/multiplicity-collection/resources/LF_MultipliCITY_Collection_ProductData.pdf), page 1 and 2 photographs:

* The outer face of each leg is flat and flush with the edge board. It covers about half the board's thickness.
* Leg width is 0.178 m, scaled from the 95 in seat in the straight-on photograph.
* The base bows up about 20 mm across its width and stands on its two long edges. No black pads are visible.
* The rear strut ends in a rounded head with six bolts, in front of which the back boards sit.

## Ground contact

The ground grid is in whole centimetres every 2 m, so the slab is slightly twisted under some pieces. Each piece is levelled on the best-fit plane and may press in by up to 4 mm. Two thin pads under each foot fill the rest. They average 2.3 mm and reach 13 mm under one end of the table at 20.66, 71.87. They stand in for the hidden mounting and are not a photographed part.

## Court surface and posts

The court is broomed concrete up to the beds, with pavers only outside it. The 3.05 m joint spacing is an estimate. The two black power posts were placed from their shadows in layers 42 (spring 2025) and 44 (spring 2026) of the [city aerials](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), at u, v of -2.99, 9.97 and 3.29, 9.02, good to about 0.15 m. Height 1.07 m and width 0.205 m are scaled from the table beside them.

## Face order

The game culls back faces. The castings were wound inside out, so from behind the boards showed through both rear uprights and the centre plate vanished. `campus-bench.py` now turns every closed solid outward by its signed volume. The tests follow lines from behind, so a later change to the outline cannot bring the fault back.

The centre plate is 0.05 m wide and 0.24 m long with round ends and three bolts, scaled from the maker's rear photograph against the .314 m backrest. The distant model has a plain version. The backed bench is 0.609 m deep near and 0.610 m far.

## Hedge and young trees

Read off the summer 2025 aerial (layer 43), which shows them in leaf, and checked against spring 2025 and 2026 (42 and 44). A clipped hedge runs the length of the west bed and four trees stand in each long bed, about 5.5 m apart. Positions are crown centres, good to about 0.5 m. The southeast tree is moved 0.9 m north to stay in the game's bed, which ends short of the real one. Tree height of 4.0 to 4.6 m and hedge height of 1 m are estimates from their shadows and the university photograph. The species is not identified.

The trees are in `campus.json`. If a merge replaces that file, run `plant.mjs --write` again. A full map build adds them through `tools/arts-quad.mjs`.

## Seeing the player through the trees

The crowns hang to about 1.2 m, so from behind a bench they covered the sitter. Tilting up by 4 degrees, sitting at an outer place, or standing up with the lens in a crown each hid the head completely. On a phone screen a side branch did the same, since the camera only avoids the main stem.

`Woods.reveal` opens the leaves in front of the player's head, shoulders and backpack, and fades leaves and wood within 1.5 to 1.9 m of the lens. It works on every campus tree whenever the player is on foot outdoors. Tree positions, shapes and shadows are unchanged.

`tests/leaf-view.mjs` sits at nine places, tilts from 0.18 to 0.25 and back, turns back and forth through 1.3 radians in steps of 0.02, stands up and turns again. Every frame must first show a whole head and torso in the middle of the screen with the trees hidden and with them drawn. Only then does it compare the two counts. Comparing the counts alone passes when both are empty.

## Turning past a stem

The stem in the bed is 1.1 m behind the north end of the first silver bench. The camera arm stopped in front of it, so it fell from 4.85 m to 0.8 m over about 0.45 radians of turn and the game then hid the player. A 0.02 turn moved the lens by 3.87 m. Nothing else blocks the arm there.

The arm now passes stems of young trees, those no wider than 0.3 of the ten metre model (`young` in `canopy.ts`). The lens stays at full length and never comes to rest within 0.15 m of the bark. Their wood opens in front of the head and shoulders, over a narrower outline than the leaves so the boughs stay. The player still bumps into every stem, and wider trunks, posts, lamps, walls and hedges stop the arm as before. `tests/camera-stem.test.mjs` covers all of this without a browser.

Two kinds of seat can still lose camera length. The lamp post at 20.05, 65.70 brings the arm in to about 1.9 m from the bench at 20.97, 67.71 when looking from the front. A few benches away from the quad have a grown trunk right behind them, for example near 674.9, 611.9 and 945.6, 394.8. Those would need the camera to go around the tree.

## Still different

Leg lean and base width are read by eye from angled photographs. The [university photograph](https://uwaterloo.ca/news/10-waterloo-landmarks-shape-student-experience) shows wet boards, so its darker wood is not a colour reference.

The young crowns are narrow versions of the shared trees, so their leaves look drawn out vertically up close. The real crowns are rounder and more open, and some have red bark.
