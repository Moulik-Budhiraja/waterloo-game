The checker passes ("Spec ready: 6 milestones"). `design\specs\kicks.md` is now 9,996 words, with all 24 checks and 6 milestones kept. Everything was traced in code only; nothing was run. Paths below are under `src/`; `things/` means `src/things/`.

**Serious**
- Every kick would have been denied, because `kicks` was never registered as a `fight` owner: `things/player-activity-state/live.ts`.
- `anchored` movement blocks every `requestMove`, and blocked moves are refused whole: `things/player-controller/thing.ts`, `controller.ts`.
- The offer lacked its held item, and a late-recovery press had no route in: `things/interaction-arbitration/index.ts`.
- The foot sweep would have hit the player and missed dogs: `things/damage-model/animals.ts`.
- Only `crowd.selected` people can be kicked today; milestone 6 now widens that: `things/physics-and-ragdoll/falls.ts`.
- The 1.0 s push and onlooker reactions need new `Encounters.step` behaviour: `encounters.ts`.
- Witnessing a ground kick used a point 1.38 m up, in empty air: `things/perception/`.
- Test setup now uses harness `when` and `seed`. `walk.kicks` is marked as unbuilt: `main.ts`.

**Medium**
- The existing exterior-door kick path was missed: `things/exterior-door-family/damage.ts`.
- A denied V-click would have become a punch: `main.ts`.
- A later `life.pose` call can erase the kick pose: `main.ts`.
- Resident falls are never `protected` (check 16): `things/physics-and-ragdoll/falls.ts`.
- Ordinary glass breaks on the first kick (check 12); critical people return no damage result: `things/damage-model/`.
- Punches cannot hit dogs today: `connections.ts`.
- Kiran stood at the limit for identifying a face in shade, so he is now 4 m away (checks 18 and 19): `things/perception/`.
- Check 8's ledge is now a raised platform, and check 12 has a dog control.
- The 0.15 ms limit is marked chosen, with a measurement first.

**Low**
- Three places clear `swing`, not four: `satchels.ts` only reads it.
- The existing sport `kick` motion is now noted: `actions.ts`.
- `knockDown` takes the body binding: `things/physics-and-ragdoll/falls.ts`.
- The list of punch tests is corrected: `tests/damage-model.test.mjs`.

**NEEDS A RUNNING GAME**
- Foot contact gap, pose quality and standing-foot slip
- Slide and fall distances from the 45 and 150 N·s impulses
- Actual sweep time
- Whether `requestMove` stays smooth at 5.8 m/s
- Clear camera views and standing room at Place F, the 60 m recorder and the check 24 places
- Light at Kiran's position
- Footage comparison (check 5)
- Touch face layout and reduced-detail comparison
