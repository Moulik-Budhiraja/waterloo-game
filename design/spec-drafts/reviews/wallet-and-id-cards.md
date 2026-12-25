Checker **passed** ("Spec ready: 6 milestones"). The draft is **9,993 words**. I corrected `design\specs\wallet-and-id-cards.md` by tracing code and running small Node trials; no acceptance check has been run.

Proving files are under `src\things\` unless noted.

**Serious**
- Returning a stolen wallet takes two commits by two producers, and `recover` needs a theft or loss case: `inventory-and-ownership\index.ts`, `rights.ts`, `providers.ts`.
- The 4 ms wallet-opening limit was unmeasured. Node trial: 42 ms median, 84 ms at the 95th percentile. The limit is now a chosen 16 ms, and showing a card opens nothing: `save-state\store.ts`.
- Most street bodies are generated people, not the 2,493 residents: `resident-model\index.ts`, `inventory-and-ownership\live.ts`.
- The cash-debit exception was too broad: `economy\thing.ts`, `ledger.ts`.
- One failed `setup` stops every feature and the map, so this item catches its own errors: `feature-modules\index.ts`.
- Checks now set `when` and `seed`; freezing `Date.now` does not set the date: `tools\things\capture-harness\schema.mjs` (repo root).

**Medium**
- Belongings is unbuilt, so "Take out wallet" moves to the phone: `src\connections.ts` (repo root).
- Nothing lets the player put a wallet down, and wallets have no `use`: `inventory-and-ownership\live.ts`, `graph.ts`.
- Offers must share Talk's target and not be UI prompts: `interaction-arbitration\live.ts`, `ui-framework\index.ts`.
- Trust uses the built `relationships` feature, and gossip carries only the shove story: `relationships\index.ts`, `resident-model\index.ts`.
- Identities load asynchronously, so `open` can return `loading`: `resident-model\thing.ts`.
- `economy.wallet()` invents a zero balance for unopened accounts, and the saves are separate, so repair compares all three: `economy\thing.ts`.
- There is no wallet or card grip profile: `held-props-and-grips`.
- Rewrote checks 1, 4, 6, 9, 10(d), 11, 13, 15 and 17–20, and added the test controls they need.

**Low**
- Signed the Dana Porter coordinates and removed a nonexistent item ID.
- Corrected test and caller file names.
- A second found wallet is refused `capacity`: `inventory-and-ownership\index.ts`.
- Unknown types now throw, and slow listeners are isolated.
- Added missing save fields.

**NEEDS A RUNNING GAME**
- Wallet-opening, per-frame and portrait times on Ralph
- Whether views at LOT and PORTER are unobstructed
- Whether the birth date reaches 14 pixels and is readable
- Hand contact, finger depth and gesture poses
- Leather compared with the satchel
- Whether the 4 m detail change is visible
- Whether the chosen timings feel right
