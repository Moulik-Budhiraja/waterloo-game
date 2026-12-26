**Checker:** passed ("Spec ready: 6 milestones"). **Word count:** 9,682 by `wc -w`, or 9,939 counting words joined by table pipes. All 23 checks and 6 milestones remain. I traced everything in code only and ran nothing in the game.

File: `design/specs/grapple-and-holds.md`

**Serious**
- `knockDown` needs `bindRig` with the mass first, plus different arguments. It also refuses bench sitters (`physics-and-ragdoll/falls.ts`).
- A thrown person walks home rather than fighting on, and could jump there after 24 s (`falls.ts`, `encounters.ts`).
- Held bodies would freeze indoors, because the shipped step test refuses building interiors (`encounters.ts`).
- Space never reached a hold (`input.ts`), and P did nothing (`player-activity-state/index.ts`, `connections.ts`).
- E during a punch gets no offer unless it uses the punch's token (`interaction-arbitration`, `main.ts`).
- Bystanders are kept 0.69 m away, outside the 0.66 m catch (`crowd.ts`).
- One unreachable hand target stops both animation layers at once (`character-animation/layers.ts`).
- A throw drops no satchel by itself (`connections.ts`, `held-props-and-grips/impact.ts`).
- A setup error stops every feature (`feature-modules/index.ts`).

**Medium**
- "Fight on" must ignore thrown objects and non-combat damage (`connections.ts`, `damage-model/thing.ts`).
- Resident punches always do 20 DP, so the 10 DP punch needs a dose argument (`encounters.ts`).
- Running must be cleared separately (`player-activity-state/index.ts`).
- Drawing order and the satchel `snatch` change were incomplete (`main.ts`, `inventory-and-ownership/live.ts`).
- Unseen grabs are still recorded and cost trust (`city-state.ts`). Health, incidents and satchels do survive a reload.
- Several checks could not be set up:
  - They now use added `stage`, `wall` and `body` test controls.
  - Stamina numbers wait for a stamina pool.
  - The walking crowd has no builds and is aged 18 to 65 (`resident-model/index.ts`).

**Low**
- The Talk and crowd-selection code changes were unnecessary (`life.ts`, `crowd.ts`).
- The elbow opens from 104°, not 105° (recomputed).
- The caller list named wrong functions (`falls.test.mjs`, `grips.test.mjs`, `city-life.test.mjs`).
- The "Throw" label and the existing camera shift were missing (`camera.ts`).

**NEEDS A RUNNING GAME**
- Whether the 20° placement shows the face and hands, outdoors with the camera shift and indoors without it.
- Whether the poses, hand contact, bench rise and struggle read clearly.
- Whether Place B, the plaza and the east side are unobstructed.
- Real fall distance, landing contact and rise at the chosen throw speeds.
- Whether pairs pass doorways, kerbs and stairs smoothly.
- Frame cost on Ralph.
- Footage comparison (check 22).
