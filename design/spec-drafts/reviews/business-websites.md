The spec is corrected, and the checker passes: "Spec ready: 6 milestones". It is 9,970 words and still has all 25 checks and six milestones. Everything was traced in code only; nothing was run. The OpenStreetMap and civic address counts were not re-derived.

**Serious**
- **Optional owners:** they were to be read "only when present", but `ctx.get` throws for undeclared IDs and an unknown ID stops every feature (feature host code).
- **Order hand-over:** closing the web page would have closed the ordering screen, because the phone has one shared panel (`src/connections.ts`). Rewritten, with checks 19 and 21.
- **Price order:** the economy came before the till, but `CityState.purchase` charges `prices` (`src/city-state.ts`). Check 17 rewritten.
- **Pickup:** it relied on an order screen nobody provides (`food-service-orders.md`).
- **Shop renames:** later builds keep stored names, so moving the trade renamed nothing (`in-game-web.md`).
- **Closed-business page:** its 90 days would have been lost on reload; they now come from tenancy history. Check 22 no longer uses the phone, whose battery lasts 48 hours (`carrier.ts`).
- **Unbuilt services:** `in-game-web` and its probe were described as existing.

**Medium**
- **Test clock:** setup now answers `/conditions` (phone `check.mjs`).
- **Laptop width:** the panel is about 334 px, so always one column. Checks 8 and 9 corrected (`handset.css`, `connections.ts`).
- **Layout mounting:** added rules for digit keys, CSS and language changes (`ui-framework/thing.ts`, `localized-text-system/city.ts`).
- **Food pictures:** models are filed by shape, and a "meal" is a wrap (`food-and-drink-items/catalogue.ts`).
- **Cars:** stock states, paint source and duplicate labels are defined (`car-dealerships.md`, `vehicle-catalogue.md`).
- **Tenancy:** no call lists every branch (`commercial-unit-tenancy.md`).
- **Probe and services:** added missing test controls, refusal of unknown kinds and listener isolation. Fixtures vanish on restart (check 24).

**Low**
- Bramble is sixth in Near you, not next (`in-game-web.md`).
- Hazelnut Kitchen's menu is exactly three dishes (`directory.ts`).
- To stay under the limit, I cut three reference links (Trillium Dental, Pilot Coffee, GTA V internet) and some repeated prose.

**NEEDS A RUNNING GAME**
- Whether the first button fits on the handset, and French text fits.
- Mount times and decoded picture memory; the limits are chosen, not measured.
- Whether templates are distinguishable at 100 px.
- Views at poses D and L.
- Focus, digit keys and scrolling after buttons move into the layout.
- How long the 90-day time advance takes.

Spec: `design\specs\business-websites.md`
