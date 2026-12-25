The spec checker passes ("Spec ready: 6 milestones"). `design/specs/park-sports-fixtures.md` is 9,993 words, with all 25 checks, 6 milestones and every edge case kept. I ran no project tests and never ran the game.

**Serious**
- Goal, bleacher, tennis and dugout barriers would stop balls at invisible walls. Balls and crashes now have separate shells (`physics-and-ragdoll/world.ts`, `park-sports.ts`).
- Rebound takes the lower of two materials, and car and goal speeds were wrong (`impulses.ts`).
- Balls pass through people (`targets.ts`, `falls.ts`).
- The hoop net let balls drift outside the ring, and goal net results varied with step timing (computed). I retuned both.
- Bleachers could not be climbed, so they now have end steps (`park-kit.ts`, `player-controller/support.ts`).
- Pose B stood on the wrong side of the backstop (Node trace, `tests/world.mjs`).
- The damage formula was wrong (`damage-model/parts.ts`).
- Session players were missing from the crowd, which is capped at 43, or 26 on phones (`crowd.ts`).
- A missing `requires` ID or a setup error stops every feature (`feature-modules/index.ts`).

**Medium**
- Seat spacing, reach and claims (`life.ts`, `actions.ts`).
- Rosters and the lack of child bodies (`population.json`).
- Lightning distance does not exist, only a storm flag (`environment-state/index.ts`).
- `readFamily` and `members` were misdescribed (`placement-data/cli.mjs`, `resident-model/index.ts`).
- Booking disputes do not spread as gossip (`reputation-and-gossip/news.ts`).
- Shared builders affect other sites (`park-gym.ts`, `park-tennis.ts`, `west-site.ts`).
- Fixed cameras take yaw and pitch (`capture-harness/schema.mjs`).
- Check 4 start positions are corrected (Node trace).
- Seasonal barrier removal follows `arts-furniture.ts`.

**Low** (`park-sports.ts`, `park-kit.ts`, `west-site.ts`)
- Windscreen height, bleacher count, ball sizes, hoop reach and west campus hoops.
- Free-throw miss distance (computed).

**NEEDS A RUNNING GAME**
- Look of nets, wear and signs, and the match between detail levels.
- Framing and blocked views at every pose, especially B's shortened camera and D through the fence.
- Climbing the plank steps with the real controller.
- Feel of net, rebound and wicket values.
- Cost of extra static shells, updates and draws.
- Whether a league game reads well with 43 or 26 people.

**Other notes**
- `chain-link-fences`, `sports-equipment-physics`, `breakable-street-props` and `daily-routine-planner` have no code yet, so the parts that use them could not be traced.
- I accidentally overwrote another agent's scratch file, `poses.mjs`. I restored it from that agent's transcript, and it runs.
