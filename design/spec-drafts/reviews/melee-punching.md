**Checker:** passes ("Spec ready: 6 milestones"). **Words:** 9,979. All 20 checks, 6 milestones and every hook remain. Only `design\specs\melee-punching.md` was edited. Everything was traced in code, not run.

**Serious**
- Shipped arm pose is overwritten before drawing on foot; one pose now serves contact and drawing (`src/main.ts`, `character-animation/base.ts`).
- Changing a saved machine's material throws and stops startup; machines get new keys (`damage-model/catalogue.ts`).
- One feature's setup error stops everything; separate fallbacks removed (`feature-modules/index.ts`).
- Object hits cannot use `strike`; added `strikeObject` and `charge` (`perception/senses.ts`).
- Checks needed a `punchQA` control that does not exist; milestones now deliver it.

**Medium**
- Nothing makes a held punch walk; added a movement filter (`src/main.ts`).
- Nobody moves before 0.26 s after impact; stagger needs a new branch (`src/encounters.ts`).
- Falls below 30 DP leave no counter or run afterwards; `residentDown` has no direction (`physics-and-ragdoll/falls.ts`).
- Heavy punches missed the glass cut (`damage-model/model.ts`).
- Only `population.json` people have a build; others use stamina.
- A changing `target` would cancel a held press (`interaction-arbitration/index.ts`).
- Second and third punches start extending before the hold point (`src/connections.ts`).
- Layers cannot move hips or plant feet; art rows changed (`character-animation`).

**Low**
- Four shipped styles and the chase reset were missed (`src/connections.ts`).
- Throwing shares the punch pose and lock (`physics-and-ragdoll/throws.ts`).
- Caller and test lists completed.
- Harness date, seed, 56° camera and input timing corrected (capture harness).
- Timing comparisons need a 10⁻⁶ s tolerance (arithmetic).

**NEEDS A RUNNING GAME**
- Whether today's punching arm is visible on foot.
- First contact times, especially for the second and third punches.
- Whether the 4.5 m run-up at L is clear, and the lunge's contact time.
- Whether the machine standing point is clear and its front reachable.
- Q's view at 56°.
- Who identifies the player's face at F.
- Whether two nearby residents are separated by the crosshair as check 4 expects.
- Impulse size and fall direction.
- Foot sliding.
- All performance limits, starting with the shipped contact tests.
- A loaded Kitchener location, plus a suitable room and stair.
- Feel: chain, charge, lunge, hit-stop and sound.
