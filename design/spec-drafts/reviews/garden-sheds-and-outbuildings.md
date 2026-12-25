The checker passed ("Spec ready: 6 milestones"). The spec is 9,987 words, just under the 10,000 limit. Everything was traced in code and map data; nothing was run.

**Serious**
- Pose P stood in a backyard pool, so it is now 3 m from the door, on dry ground (`campus.json`).
- The door family has no shed doors, sizes or owner-controlled lock. The new parts are listed by milestone (`exterior-door-family/fit.ts`, `mechanism.ts`).
- The second leaf cannot open before the first (`mechanism.ts`).
- Registering every shed's contents would fill the save. Units are now issued on first need, with the correct `take` fields and carry limits (`inventory-and-ownership`, `container-contents.md`).
- Date checks need the harness `when` (`capture-harness/browser.mjs`).
- Check 17's view missed one shed and trees blocked others. It is now overhead (`campus.json`).
- A setup error stops every feature, and a failed stage fails the whole area ticket (`feature-modules/index.ts`, `world-streaming/index.ts`).
- Hiding one old building needs a new hook (`src/buildings.ts`, `world-streaming/local.ts`).

**Medium**
- An unlocked leaf releases at 0.30 s and is open at 0.78 s (`contact.ts`).
- The padlock takes nine tool blows, not eight (`damage-model`).
- The hasp needs its own failure rule (`exterior-door-family/damage.ts`).
- Floors must be physics bodies because the height hooks are already taken (`interiors.ts`, `vietnam.ts`).
- Draw counters include shadow and post passes (`lens.ts`).
- Mixed detail levels fall back to level 0 (`level-of-detail/index.ts`).
- `traced` and `recorded` are not valid confidence values (`placement-data/index.ts`).
- `fits` and `get` belong to the lots handle (`residential-lot-layout.md`).
- The low-door height also needs changing in other places (`physics.ts`).
- Sheds get no indoor light value (`main.ts`).

**Low**
- Sheds have no skyline entry (`city-skyline.ts`).
- Two shed IDs were wrong (`city-landmarks.mjs`).
- The reason for ignoring `city.front` was wrong (`city-map.mjs`).
- West Lawn doors need overrides (`west-lawn-yard.ts`).
- The far level has 323 sheds, making 414,900 triangles.
- Check 8's dot products are now ±0.65.

**NEEDS A RUNNING GAME**
- Whether tree crowns hide any shed in the overhead view, and whether W is clear.
- Whether `walk.go` accepts P and F.
- Camera behaviour, light and rain inside a small shed.
- How the duck feels, and whether movement stays smooth at the header.
- Whether level changes are invisible.
- Frame time, shadow cost and Inventory cost.
