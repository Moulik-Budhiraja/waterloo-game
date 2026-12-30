# Connecting the 204 materials to crafting

Measured on 24 December 2026 against the built crafting-system and inventory-and-ownership. Milestone 2 has to settle these.

- `registerMaterials` refuses all 204 definitions as they stand. It takes 11 property names and derives mass and sides itself. Everything else here, such as species, polymer, socket and usable length, is an unknown property to it.
- Cut down to `form`, `material` and `sound`, all 204 register. Only 9 of the 600 built-in routes then have a slot that any of them fits, all through PETG filament. Built-in routes ask for a form that is one stock ID, such as `walnut-board`, while the form here is the family, such as `lumber`.
- Crafting measures voltage in whole volts (`voltage_v`). Cells here are 1500 and 1200 mV, so this catalogue uses `voltage_mv`.
- Crafting's own 117 stock kinds stay registered. No ID is shared, so both sets can be present, but the same real thing (PETG filament, a walnut board, a 12 V or 48 V drive motor) then has two descriptions.
- Crafting picks stock by right, rarity, where it lies and then ID. This allocator picks by rare count, uncommon count, price, mass and then ID. The two can choose different pieces for one recipe.
- Crafting slots hold one unit each, with one property set. Slots here may also have a count, alternatives and a quarter turn for sheets. A crafting slot works here unchanged when it only names properties both sides have.
- Crafting previews return a slot name and source line for a shortage. They have no field for measured deficits or matching definitions.
- Inventory hands take at most 1200 mm. Flat cloth at sizes 3 and 4 is 1500 and 2000 mm long, so 8 definitions cannot be picked up until folding exists. The other 196 can.
- The inventory definition has no field for charge, freshness, contamination or catalogue revision. The allocator needs those facts stated for each unit and refuses stock without them.
