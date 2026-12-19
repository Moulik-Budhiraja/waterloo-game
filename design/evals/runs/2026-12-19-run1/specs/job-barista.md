# Barista

## Summary

The player can work paid shifts behind the bar of a real café, first at Williams Fresh Cafe in University Shops Plaza and the Starbucks in the Health Expansion, then at every café in Waterloo and Kitchener with an espresso station. On shift the player makes each drink in physical steps at a working machine: grind and dose, tamp, lock in, pull and stop the shot, steam milk to a temperature and foam level, pour, lid and call the customer's name. Customers queue in a rush before the 09:30 and 11:30 class changes on term weekdays, wait with limited patience and remember whether their drink was right. Regulars tip according to past drinks, and a messy bar earns a comment from the manager at close. Quality, speed, walkouts, tips and mess are reported to the shared shifts-and-pay system.

## References

- [Williams Fresh Café listing, 170 University Ave W](https://mainmenus.com/waterloo-on-restaurants/cafe-cuisine/williams-fresh-cafe-23), retrieved 2026-12-19: 07:00 to 23:00 Monday to Saturday, 07:30 to 23:00 Sunday. Fallback hours when the tenancy record has none.
- [Williams Fresh Cafe in University Shops Plaza](https://www.shopping-canada.com/shopping-malls-centers/ontario/waterloo/university-shops-plaza/williams-fresh-cafe), retrieved 2026-12-19: confirms the unit the game models as building 39606059 in `public/assets/campus.json`.
- The game at commit b09910e, captured 2026-12-19 in Chrome at 1440×900 with `?qa`. Williams (`williams()` in `src/foodrow.ts`) has a back bar with two generic `espresso` props, two registers, two pastry cases, a front counter, two aproned staff patrons using `barista.glb` and a menu board listing Americano, Café latte, Cappuccino, Mocha and Chai latte. The Health Expansion Starbucks (`healthCafe()` in `src/health-cafe.ts`) has two espresso props and two staff. A barrier seals Williams' whole serving line, so staff access must be added.
- [illy Espresso Preparation Guide](https://www.illy.com/content/dam/channels/website/professional/usa/professional-standtogether/Espresso-Preparation-Guide-Beans_5-2020.pdf), May 2020: 7 g per single, 25 to 30 s extraction. Take the shot window. The 18 g double is chosen to match current café practice.
- [La Marzocco Home guide](https://home.lamarzoccousa.com/?p=333331), retrieved 2026-12-19, puts milk texture near 54 °C, and [Whole Latte Love's barista cheat sheet](https://www.wholelattelove.com/blogs/support-articles/barista-cheat-sheet), retrieved 2026-12-19, targets 60 °C. Together they set the good band of 55 to 65 °C.
- [Seattle Coffee Gear, Drinks per hour](https://www.seattlecoffeegear.com/blogs/scg-blog/drinks-per-hour), retrieved 2026-12-19: one barista on two groups makes about 60 drinks an hour. This caps the arrival rates.
- [UW course scheduling rules](https://uwaterloo.ca/applied-health-sciences/faculty-staff/undergraduate-and-graduate-course-scheduling) and [Understanding the Schedule of Classes](https://uwaterloo.ca/registrar/registering-courses/understanding-schedule-classes), both retrieved 2026-12-19: teaching blocks 08:30 to 11:20 and 11:30 to 14:20, 1.5 h classes starting 08:30, 10:00 and 11:30. Take the class-change minutes that shape the rush.
- [Where to study, UW Missing Manual](https://uwaterloo.ca/future-students/missing-manual/student-life/where-study), retrieved 2026-12-19: cafés are study spots, hence busier exam-period evenings.
- [Pilot Coffee Roasters, Uptown Waterloo](https://www.pilotcoffeeroasters.com/locations/uptown-waterloo) and [Brew-tiful: Coffee in Waterloo Region](https://explorewaterloo.ca/?p=4571), both retrieved 2026-12-19: the first Uptown sites (Pilot, Death Valley's Little Brother at 84 King St N, Coffee Culture at 31 King St N, Princess Café at 46 King St N).
- [Ontario minimum wage](https://www.ontario.ca/document/your-guide-employment-standards-act-0/minimum-wage): $17.60 per hour from 2025-10-01, the fallback wage.

No timing comes from a reference game, since none of the direction's games has a step-based drink mechanic.

## Player experience

At 08:40 on a Tuesday in October the player, hired as a barista, walks into Williams. A co-worker in an apron is at the till and the queue is four deep. At the left end of the counter, E lifts a hinged flap and the player steps behind. E at the time clock on the wall inside clocks them in, and an apron appears.

The back bar fills the third-person view: a stainless two-group machine with an amber shot timer above each group, a grinder with a digital scale, a knock box, a tamping mat and the milk fridge under the counter. Paper cups wait on the cup rail with names and drink codes in marker, written by the co-worker at payment. The first reads "PRIYA M OAT L".

The player takes the cup, sets it on the drip tray under group 1, takes the portafilter, holds E at the grinder and lets go at 18.2 g. A click on the mat tamps with a thunk. E at the group locks in with a clank and the timer starts. While the shot runs, the player pours oat milk to the medium line and presses E at the steam wand. Holding the left mouse button keeps the tip at the surface with a tearing hiss as foam builds. Releasing it gives a smooth roll while the clip-on thermometer climbs. At 27 s, E stops the shot. At 61 °C the player closes the wand, wipes and purges it, pours, lids the cup and calls "Priya, medium oat latte!" at the hand-off. A student walks up, takes it and leaves for her 09:30 class.

In the 09:00 rush only overlapping steps keep up: two shots running while milk steams. Falling behind, customers check their phones and some ask for refunds. A wrong drink comes back: "I asked for oat." A week later the same student says "Oat this time, right?". Regulars who have had good drinks tip at the till and drop coins in the jar. At 12:00 the manager looks at grounds on the grinder and a crusted wand and says "Wipe down the grinder before you go."

Good is tactile with no HUD: dose, shot seconds and milk temperature are on the equipment, each step has its own sound, and overlapping work makes the player fast. Bad has "Make latte" buttons, self-filling progress bars, drinks that skip the machine, identical customers, floating labels, or a rush that skill cannot change.

## Behaviour and numbers

**Coordinates.** World positions are metres east (x) and south (z), as `walk.go` uses them. Williams' room frame has origin (270.32, −270.76) and yaw 0.50 rad. A room-local point (u, v) is at world (270.32 + 0.877u + 0.479v, −270.76 − 0.479u + 0.877v). The floor is at y 7.755. All positions below were measured in the current game.

**Williams station layout (fallback when the interior has no sockets).**

| Element | Local (u, v) | World (x, z) |
| --- | --- | --- |
| Two-group machine, on the back bar at y 1.06 | (−3.35, −5.03) | (264.97, −273.57) |
| Grinder | (−2.60, −5.03) | (265.63, −273.93) |
| Cup rail, 1.2 m, 8 cups | (−1.40, −5.00) | (266.70, −274.47) |
| Bar stance | (−3.35, −4.20) | (265.37, −272.84) |
| Hand-off spot on the front counter | (−3.60, −2.07) | (266.17, −270.86) |
| Hand-off stance | (−3.60, −2.90) | (265.77, −271.58) |
| Customer pickup spot | (−3.60, −1.20) | (266.59, −270.09) |
| Order point at register 1 (existing "Order coffee" prompt) | (0.69, −1.30) | (270.30, −272.24) |
| Till stance behind register 1 | (0.69, −3.40) | (269.30, −274.08) |
| Staff flap, 0.90 m wide, in the barrier line | (−5.81, −2.12) | (264.21, −269.84) |
| Pocket inside the flap | (−5.75, −3.00) | (263.84, −270.64) |
| Time clock on the left wall at y 1.4 | (−6.20, −3.60) | (263.16, −270.95) |

Remove the `espresso` props at local (−2.884, −5.033) and (−3.811, −5.021). Shorten the left side counter in `williams()` from 2.865 m to 1.90 m, keeping its back end at v −5.29, which opens a 0.95 m passage from the pocket to the bar between v −3.39 and −2.44. The flap swings up 85° in 0.45 s (chosen) and passes only people clocked in at this café. The order queue runs from the order point in 0.9 m steps (chosen: shoulder-to-back spacing) to (0.69, 1.40), then west along v 1.40 to u −2.90: eight places, all measured walkable. A ninth customer waits outside at (272.4, −257.6) and leaves after 90 s without a place (chosen). The till takes 25 s per order (chosen). Paid customers wait in 10 standing places on a 0.8 m grid in local u −5.5 to −1.5, v −1.3 to 0.0, then at free seats.

**Staffing.** While the player is clocked in, hide the staff patron at local (−3.167, −3.171) and keep the one at (0.911, −3.135) as the till co-worker. In hours whose arrival rate is under 20 per hour the café has one person on, and the player also works the till (solo mode).

**Controls.** E interacts with the station or item under the crosshair within 1.3 m (chosen: arm's reach at a counter). Holding E runs continuous actions (grind, pour from the carton, steam, wipe). Left click uses the held item (tamp, aerate, pour the pitcher). The player holds one item at a time. E on a free counter spot puts it down.

**Drinks.** Cups are small 12 oz, medium 16 oz and large 20 oz. Small and medium take one double shot, large takes two (both groups), and espresso is one double in a 4 oz cup.

| Drink | Share | Steps |
| --- | --- | --- |
| Drip coffee | 28% | Hold E at the airpot 3 s |
| Latte | 22% | Shot, milk with 8 to 14% foam |
| Cappuccino | 12% | Shot, milk with 20 to 30% foam |
| Americano | 10% | Shot, hot water tap 3 s |
| Mocha | 8% | Two chocolate pumps, shot, milk 8 to 14% foam |
| Chai latte | 7% | Two chai pumps, milk 8 to 14% foam |
| Flat white | 5% | Shot, milk 4 to 8% foam |
| Espresso | 3% | Shot |
| Iced latte | 5% | Ice scoop (E 1.5 s), cold milk to the line, shot on top |

Shares are chosen from Williams' menu board. Under 15 °C outdoors iced latte becomes latte. At 25 °C or more it rises to 20%, taken equally from latte and drip. Sizes are 30% small, 50% medium, 20% large. Milk is 2% for 55% of milk drinks, homogenized 10%, skim 10%, oat 20% and almond 5% (chosen). Prices come from the economy item. The fallback is $3.00 for drip and $5.00 for anything else (chosen: drip matches the game's current coffee price).

**Shot.** After a 0.15 s spin-up the grinder runs at 4.0 g/s while E is held (chosen: 18 g in 4.5 s, like a commercial on-demand grinder), and its scale shows the dose to 0.1 g. Dose: 17.5 to 18.5 g good, 17.0 to 19.0 g ok, else bad. Over 19.5 g the portafilter will not lock in and must be knocked out. Tamping is one click, 0.6 s. An untamped dose channels, finishes in 14 s and grades bad. Locking in takes 0.8 s, then the pump starts with 6 s pre-infusion, and the group timer counts whole seconds from the pump start. E at the group stops it. Shot: 25 to 32 s good, 20 to 25 or 32 to 38 s ok, else bad. The machine stops itself at 45 s. Knocking out a puck is E at the knock box, 0.7 s. A spent portafilter cannot be dosed.

**Milk.** The 600 ml pitcher has fill lines at 250, 330 and 420 ml for small, medium and large (chosen to fill the cup). The carton pours 120 ml/s (chosen). Within 40 ml of the line is good and more than 80 ml short is bad. Milk starts at 4 °C and heats at 1,100 ÷ volume (ml) °C per second, so 330 ml reaches 61 °C in 17 s (chosen to match a commercial wand's 15 to 20 s for a medium pitcher). Holding left click aerates, adding foam at 2.5% of the volume per second. Aerating above 45 °C makes coarse foam, which caps the milk grade at ok. The thermometer dial shows the temperature, and the wand screams above 70 °C. Temperature: 55 to 65 °C good, 50 to 55 or 65 to 70 °C ok, else bad. Foam inside the drink's band is good, within 4 points ok, else bad. At the extremes, a small cappuccino needs 8 to 12 s of aeration and reaches 45 °C at 9.3 s, which is tight but possible. A large reaches 45 °C at 15.6 s. The wand must be wiped and purged (E, 1.5 s) within 10 s of the pitcher coming off. Pouring is a 3 s held click.

**Drink grade.** A drink is wrong if its type, size or milk differs from the ticket or a component is missing. Otherwise it takes the worst component grade (dose, shot, milk volume, temperature, foam). The hand-off accepts only lidded cups (E at the lid stack, 0.8 s).

**Calling.** E at the hand-off calls the name and drink aloud. The named customer walks to the pickup spot at 1.4 m/s and takes the cup. Ticket time runs from payment to the call. A cup whose customer has gone waits 120 s, then is binned as waste.

**Arrivals.** A seeded non-homogeneous Poisson process per café per day. Term weekday rates at Williams in orders per hour (chosen, capped by the 60 per hour capacity): 07:00 18, 08:00 30, 08:20 22, 08:50 54, 09:25 24, 10:40 32, 11:00 50, 11:25 34, 13:30 26, 14:20 18, 17:00 12, 20:00 8, each lasting until the next. Weekends multiply by 0.55 and drop the 08:50 and 11:00 peaks to the rates either side. Spring term multiplies by 0.6. Reading week, holidays and breaks between terms multiply by 0.5 with no peaks. Exam periods double the rates from 17:00. Rain or snow multiplies by 0.85. Other cafés scale by their seat count over Williams' 46 seats, capped at a 60 per hour peak per staffed bar. Customers are residents whose routines pass the café, or crowd passers-by when none is available.

**Patience.** A customer waits 6 min times a personality factor of 0.7 to 1.4 (4.2 to 8.4 min) from payment, capped by the time to their next class minus the walk there. Then they ask for a refund and leave, which is a walkout.

**Memory and regulars.** Each pickup writes a drink event to the customer's resident memory: café, day, drink, grade and maker. A regular has 3 or more orders here in the last 14 game days and repeats their last drink 70% of the time (chosen). A wrong drink brings the customer back within 20 s with a complaint 85% of the time (chosen). A remake within 3 min turns the visit into an ok one. Otherwise trust drops by 2. Good drinks raise trust by 1 and bad ones lower it by 1. A customer whose last drink here was wrong mentions it when ordering. A regular whose last two here were wrong stays away for 14 days.

**Tips.** Card tips are chosen at payment, so they reflect past drinks. The probability is 0.20 for a non-regular. For a regular it is 0.55, plus 0.05 per good and minus 0.15 per wrong drink among the last 5 here, clamped to 0 to 0.9. The amount is 15% of the price rounded up to $0.25, or 20% with 4 or more good among the last 5. After a good drink a regular drops $0.25, $0.50, $0.75 or $1.00 (equal chance) in the jar with probability 0.25. Tips are pooled per shift, split by hours among staff on and paid through shifts-and-pay. A regular with 5 good drinks tips with probability 0.80, one with 5 wrong never tips, and a $3.00 drip earns $0.50.

**Mess.** Four zones (grinder, machine, milk, hand-off) each hold points, and the bar score is their sum capped at 100. Each grind adds 1 to the grinder, plus 2 for a dose over 18.5 g. An unpurged wand adds 8 to milk and shows crust. A pour over 4 s adds 1 to milk. Each puck past 20 in the knock box adds 1. A pitcher left over 120 s adds 3. A spilled or thrown drink in the staff area adds 10 to the nearest zone. Holding E with the cloth for 1.5 s clears a zone. Emptying the knock box takes 2 s. Mess shows as grounds, a drip tray puddle and wand crust.

**Manager comment.** At the end of the player's shift or at closing, whichever is first, the manager (or the shift lead) walks to the bar and speaks by score: 0 to 15 "Bar looks great. Thanks."; 16 to 40 a request naming the dirtiest zone; 41 to 70 "Clean this bar before you clock out.", blocking clock-out for up to 5 paid minutes or until the score is 40 or less; over 70 the same plus a written warning through shifts-and-pay.

**Performance.** Score = 0.45 × mean drink value (good 1, ok 0.6, bad 0.2, wrong 0) + 0.25 × speed (1 at a mean ticket of 3 min or less, linear to 0 at 8 min) + 0.15 × (1 − min(1, 4 × walkouts ÷ orders)) + 0.15 × (1 − mess at close ÷ 100). Each term is in 0 to 1, so the score is too. A perfect shift scores 1. All wrong drinks at 8 min with one walkout in four and a mess of 100 scores 0.

**Pay.** Wage from the job catalogue, fallback $17.60 per hour. One staff drink per shift is free; keeping others is theft from work.

## States and edge cases

**Shift states:** off, clocked-in, on-bar, on-till, paused, closing, clocked-out. Clock-in needs a shift from shifts-and-pay starting within 15 min (chosen). Leaving the staff area pauses the shift and the co-worker covers the bar at 70% of the player's speed. More than 10 min away is walking off. Clocking out early is leaving early.

**Item states:** portafilter empty, dosed, tamped, locked, pulling, spent; pitcher empty, filled, steaming, steamed; cup empty, staged, filled, lidded, called. A shot started with no cup on the drip tray goes down the drain as waste.

**One shot from the press.** E on a dosed, tamped portafilter at a free group plays the 0.8 s lock, starts the pump and fires `barista:shot-started`, from which other items can observe it. E at the group stops it and fires `barista:shot-stopped` with the seconds, final at that moment. Two presses within 0.3 s count once. Walking away does not stop it, and it stops itself at 45 s. If the player is knocked down, held cups and pitchers spill (10 mess) and shots run on.

**One drink end to end.** Payment creates a ticket and a named cup on the rail (`barista:ticket-created`). The call fixes grade and ticket time (`barista:drink-called`) and the pickup fires `barista:drink-served`. A complaint and remake fire `barista:remake`, and the remake's grade replaces the first. A walkout fires `barista:walkout` and refunds the price.

**Interruptions.** An evacuation refunds tickets and pauses the shift without penalty. Arrest, hospital or fast travel while clocked in is walking off unless another item reports it as excused. Punching a customer or co-worker is misconduct and shifts-and-pay ends the job. Taking till cash is theft from work. If the café closes early or changes tenant, tickets are refunded and the shift ends paid to that minute.

**Start, stop and late results.** Every timer, arrival and customer walk carries the shift id. Clock-out, walk-off or reload cancels them, dumps shots and bins open cups uncharged. Anything arriving with an older shift id is ignored. If a café's station fails to bind, clock-in replies "The bar's down today." and the shift is excused.

**Reload.** Saved: clocked-in status (through shifts-and-pay), mess per zone, knock box count, the staff-drink flag and each café's visit log. Tickets, cups and machine states are not saved, so after a reload the bar is empty, open orders are refunded and the queue rebuilds from the arrival process.

**Time skipping.** When the player skips part of a shift through shifts-and-pay, this item simulates the skipped minutes from the player's last 20 drinks (grade mix and mean ticket time) and the arrival rates. Mess stays unchanged because the co-worker cleans meanwhile.

**Time, weather and season.** Rates follow the clock's weekday, term and holidays, weather changes arrivals and the iced share, and after closing clock-in is refused.

**Existing jobs.** The biryani job in `src/shifts.ts` keeps its own save slot. Until shifts-and-pay replaces it, clock-in here is refused while that job is booked, working or on a meal break, with "You're on another shift."

## Interfaces

No dependency has an accepted spec yet, so each wishlist entry is the contract. The names below are this spec's. Where an accepted spec names the same thing differently, use its name.

**work-task-kit (assumed).** Task blocks with states idle, active, done, failed and abandoned and a grade of good, ok or bad: queue, station steps (timed holds and clicks at named points), till (in-world touchscreen), clean surface and carry. If station steps cannot run in parallel, run one block per group and per wand.

**cafe-and-bakery-interiors (assumed).** Named sockets per café room: `espresso` (pose, kind manual or super-automatic, groups), `grinder`, `milk-fridge`, `cup-rail`, `pickup-counter`, `till`, `time-clock`, `staff-gate`, the `customer-queue` path and the `staff-area` polygon. The fallback is this spec's socket tables for Williams and the Health Expansion Starbucks, applied by a hook after the room is built.

**commercial-unit-tenancy (assumed).** Per unit: id, name, type, cuisine, hours, staff count and seats. This item reads units of type café.

**work-shifts-and-pay (assumed).** Clock in and out for a job id, a shift id, a performance report (0 to 1 with notes), tips in cents, written warnings, misconduct, theft from work, and skipping a span of shift minutes with a callback returning simulated results.

**job-catalogue (assumed).** The occupation `barista` with wage, tasks and typical shifts.

**Provided.**
- Events: `barista:station-ready` (café id), `barista:ticket-created`, `barista:shot-started`, `barista:shot-stopped`, `barista:drink-called` (customer, drink, grade, ticket seconds), `barista:drink-served`, `barista:remake`, `barista:walkout`, `barista:tip` (cents, card or jar), `barista:mess` (zone scores), `barista:manager-comment` (tier 0 to 3).
- Data: the recipe table in `src/things/job-barista/recipes.ts` and the arrival curve in `src/things/job-barista/arrivals.ts`.
- A function returning a café's bound stations, for food-service-workers to reuse.
- Saved state under `job-barista`: mess zones, knock box count, staff-drink flag, and per café the last 10 visits of up to 200 residents, evicting the least recently seen.
- With `?qa`, `walk.things['job-barista'].qa`: `seed(n)`, `clockIn(cafeId, role)`, `arrivals(list)` forcing customers (time, name, drink, size, milk, resident or regular flag), `patience(seconds)`, `camera(pose)` for a recording camera fixed in the world and independent of the player's aim, `release()` and `state()`.

**Existing code.** `src/service.ts` keeps the off-shift purchase. `src/foodrow.ts` loses its two espresso props and gets the shorter side counter. `src/health-cafe.ts` loses its two espresso props. `public/assets/barista.glb`, `src/people.ts` and `tests/dog-walk.test.mjs` are unchanged. The `coffee` product in `src/life.ts` stays what the player gets when buying or taking the staff drink. Code goes in `src/things/job-barista/`, Blender sources in `tools/things/job-barista/` and exports in `public/assets/things/job-barista/`.

## Coverage

Eligible units are tenancy records of type café with an `espresso` socket and a barista position from employers-and-workplaces: among Waterloo's 101 cafés and Kitchener's from its own data. Variants:

- Manual two-group with grinder, about 75% of eligible cafés (chosen estimate): independents, Williams, campus food service cafés and the Uptown bars.
- Super-automatic with manual steaming, about 25%: Starbucks. The machine grinds and tamps. E starts an 18 to 23 s shot (uniform, seeded) that always grades good.

Fully automatic chains (Tim Hortons) and drip-only counters (the student society coffee shops) have no barista post.

Rollout: Williams, then the Health Expansion Starbucks (order point (−329.85, −376.94), machines at (−333.14, −375.70) and (−332.09, −376.23), staff at (−331.99, −377.43) hidden and (−329.55, −378.65) kept, floor y 7.972), then the campus cafés in the game (Liquid Assets Café in Hagey Hall, Browsers Café, Ev3rgreen Café, CEIT Café), then Uptown (Pilot, Death Valley's Little Brother, Coffee Culture, Princess Café) as Uptown streams in, then every remaining eligible unit.

## Art direction

The kit is generic, with no real maker, logo or badge. The two-group machine is 0.78 m wide, 0.50 m deep and 0.45 m tall, with rounded brushed stainless side panels, a black powder-coated base, chrome groups, two steam wands with black rubber grips, a hot water tap and a 40 × 18 mm amber seven-segment timer per group. The super-automatic is a 0.40 m black and stainless cabinet with a touchscreen and one wand. The grinder is 0.25 m wide with a smoked hopper and a 30 mm scale display. Tools: two portafilters, tamper and mat, knock box, two etched 600 ml pitchers with dial thermometers, cloth, cups with sleeves and lids, airpot, syrup pumps, ice bin and fridge.

Material-library materials: brushed stainless, chrome, powder-coat, rubber, plastics, paper, kraft card, smoked glass. Wear: chrome fingerprints, a drip tray ring, grounds dust, heat-tinted wands.

Text is part of the object: timers, scale and dial are canvas textures on the equipment, and cup names are handwritten marker from a pool of 12 cup textures at 128 × 128 px. No floating labels.

LOD0 within 6 m, LOD1 to 20 m at 40% of the triangles, and beyond 20 m one baked shape of at most 300 triangles. Tools and cups hide beyond 12 m. Budget per station at LOD0: machine 7,000 triangles, super-automatic 5,000, grinder 2,500, portafilter 900 each, pitcher 850 each, cup 720 each, other parts 4,000, at most 25,000 with all tools out. One 1024² atlas set (base colour, normal, roughness and metalness) for the kit and one 512² set for cups. At most 14 draw calls per station. Render beside `public/assets/barista.glb`: the groups sit at that character's waist and the cup rail at elbow height.

Sounds (15): grinder, lock, pump, knock, aerate, roll, scald, purge, milk pour, cup set, printer, tip coin, call chime, flap hinge, clock beep. Record or use CC0 recordings, logged in `REFERENCES.md`.

## Milestones

```json
[
  {"title": "Staff access, clock-in and role swap at Williams", "goal": "The staff flap and passage exist at Williams, the time clock clocks the player in and out through work-shifts-and-pay, the apron appears and the resident barista at the bar is hidden while the player is on shift. Uses the existing espresso props."},
  {"title": "Two-group machine and grinder models", "goal": "Blender script and GLB for the two-group machine (with sockets for groups, wands, tap and timers) and the grinder (with scale display), replacing the two espresso props at Williams. Two models."},
  {"title": "Hand tool models", "goal": "Portafilter, tamper with mat, knock box and pitcher with thermometer from one Blender script, exported and placed at Williams. Four models."},
  {"title": "Shot workflow with sounds", "goal": "Grind with the live scale, tamp, lock in, pull with the live timer, stop, self-stop at 45 s and knock out, with dose and shot grades. Four sounds: grinder, lock, pump, knock."},
  {"title": "Milk workflow with sounds", "goal": "Fridge and carton pour to the lines, steaming with aeration, temperature and foam, scald, wipe and purge and the pour, with grades. Three sounds: aerate, roll, scald."},
  {"title": "Cups, tickets and drink grading", "goal": "Cup family in three sizes with lid and sleeve, the cup rail with handwritten cup textures, the airpot, syrup pumps and ice bin, the recipe table and the drink grade. One cup family, rail and three fixtures."},
  {"title": "Queue, co-worker till, name calls and pickup", "goal": "Seeded arrivals, the eight-place queue and pickup area, the co-worker taking payment and writing cups, name calls, pickup, walkouts and refunds. Three sounds: cup set, printer, call chime."},
  {"title": "Customer memory, regulars, complaints and tips", "goal": "Drink events in resident memory, regulars, usual orders, complaints and remakes, mentions of past mistakes, card tips at payment and the tip jar. One sound: tip coin."},
  {"title": "Mess, cleaning, manager comment and performance", "goal": "Four mess zones with visible grounds, puddle and crust, cleaning, the manager's line with the clock-out block and warning, and the performance, tips and pay report."},
  {"title": "Solo till, time skipping, interruptions and reload", "goal": "Solo mode on the in-world register, simulation of skipped shift time, pause and walk-off, misconduct and theft, evacuation, reload and the shift-id guard against late results."},
  {"title": "Super-automatic variant at the Health Expansion Starbucks", "goal": "Super-automatic machine model and its one-press shot, bound to the Health Expansion Starbucks with its fallback sockets, staff swap and queue. One model."},
  {"title": "Coverage across Waterloo and Kitchener", "goal": "Bind stations from cafe-and-bakery-interiors sockets for every eligible tenancy record, refuse clock-in cleanly where binding fails, and report bound and failed counts."}
]
```

## Acceptance checks

Common setup: open the game with `?qa`, set the clock with `walk.waterloo.set({minute, sky:'Clear'})` on a Tuesday in October term, call `qa.seed(7)`, place the player with `walk.go(x, z, yaw, pitch)` and wait for `barista:station-ready` before any bar step. "Clocked in" means `qa.clockIn('williams-university-plaza', 'bar')` at minute 520. Input times are seconds after the previous event. Player poses: P-OUT (272.4, −257.6) yaw 0.496 pitch 0.12; P-FRONT (270.30, −271.6) yaw 0.50 pitch 0.15; P-BAR (265.37, −272.84) yaw 0.50 pitch 0.25; P-BAR-BACK is P-BAR at yaw 3.64; P-HAND (265.77, −271.58) yaw 3.64 pitch 0.25; P-TILL (269.30, −274.08) yaw 3.64 pitch 0.30. Recording cameras set with `qa.camera`: C-WIDE (273.6, 10.2, −264.8) yaw 0.50 pitch 0.35; C-BAR (266.6, 9.6, −271.4) yaw 0.50 pitch 0.45; C-EXT (279.0, 14.0, −248.0) yaw 0.55 pitch 0.40.

1. Milestone 1. Player camera: minute 520 with a scheduled shift, P-FRONT, turn to yaw 1.98 and walk 6.2 m to (264.60, −269.12). E opens the flap in 0.45 s and walking on 1.9 m reaches the pocket at (263.84, −270.64). Without a shift there is no flap prompt and the player is blocked.
2. Milestone 1. Wide: C-WIDE, clocked in at P-BAR-BACK. The bar's resident barista is gone, the till co-worker remains and the player wears an apron.
3. Milestone 1. Edge: with the biryani job working, E at the time clock replies "You're on another shift." and nothing changes.
4. Milestone 2. Player camera: P-BAR at minute 540. The machine and grinder stand where the props were and both timers read 00.
5. Milestone 2. Wide: C-EXT at minute 540, 29 m from the machine through the shop front. The machine shows its baked far shape and no old prop remains in the room.
6. Milestone 2. Edge: from P-BAR walk backwards 4.9 m. The LOD0 to LOD1 switch at 6 m shows no visible jump from C-WIDE at 1440×900.
7. Milestone 3. Player camera: P-BAR. Both portafilters are in the groups and the pitcher, tamper, mat and knock box are within 1.3 m of the stance.
8. Milestone 3. Wide: C-BAR. All four tools are visible without floating or clipping.
9. Milestone 3. Edge: at P-OUT, 17.6 m away, tools are hidden; 6 m nearer they show.
10. Milestone 4. Player camera: clocked in at P-BAR. Take portafilter 1, hold E at the grinder 4.65 s (scale 18.0 g ± 0.1), click the mat, E at group 1, wait for `barista:shot-started`, then E after 27.0 s. `barista:shot-stopped` reports 27 and the shot grades good.
11. Milestone 4. Wide: C-BAR during check 10 shows the timer digits and stream with pump sound.
12. Milestone 4. Edge: hold the grinder 5.15 s (20.0 g). Lock-in is refused. A correct shot left running while the player walks 3 m away stops itself at 45 s and grades bad.
13. Milestone 5. Player camera: clocked in at P-BAR. Pour milk 2.75 s (330 ml), steam with left click held for the first 3.5 s, close at 61 °C ± 1. Foam is 8.75% and the milk grades good for a latte.
14. Milestone 5. Wide: C-BAR. Steaming past 70 °C plays the scald sound and grades bad.
15. Milestone 5. Edge: after steaming wait 11 s without purging. The wand shows crust and the milk zone gains 8 points.
16. Milestone 6. Player camera: clocked in, `qa.arrivals([{at:0,name:'Priya',drink:'latte',size:'medium',milk:'oat'}])`. A cup reading "PRIYA M OAT L" appears on the rail. Made as in checks 10 and 13 and lidded, it grades good.
17. Milestone 6. Wide: C-BAR. Eight forced orders fill the rail with eight distinct handwritten cups and no floating text.
18. Milestone 6. Edge: the oat latte made with 2% milk grades wrong whatever its other grades.
19. Milestone 7. Player camera: clocked in, one forced latte made and lidded, player at P-HAND. E plays the call "Priya, medium oat latte!", the customer walks to (266.59, −270.09) and takes the cup, and `barista:drink-served` fires.
20. Milestone 7. Wide: C-WIDE from 08:50 to 09:25 with no drinks made. Paid customers fill the 10 standing places and then seats, and the first walkout fires at or before 8.4 min after the first payment. Forcing 12 arrivals in one second fills the eight queue places and puts the ninth outside.
21. Milestone 7. Edge: calling a cup whose customer walked out leaves it 120 s, then bins it with no grade recorded.
22. Milestone 8. Player camera: a forced regular with 5 good past drinks and the tip draw forced under 0.80. At payment a card tip of $1.00 (20% of $5.00) is recorded.
23. Milestone 8. Wide: C-WIDE. A wrong drink brings the customer back within 20 s, and a remake within 3 min fires `barista:remake`.
24. Milestone 8. Edge: forced again the next game day, that resident mentions the wrong drink when ordering. After two wrong drinks they are absent from arrivals for 14 days.
25. Milestone 9. Player camera: clocked in, make 10 drinks without cleaning and skip two purges. At shift end the manager speaks the tier 2 line and clock-out is blocked until the score is 40 or less.
26. Milestone 9. Wide: C-BAR. Grounds, a puddle and crust are visible, and each clears after 1.5 s of cloth on its zone.
27. Milestone 9. Edge: all good drinks at 3 min, no walkouts and no mess reports 1.00. All wrong drinks with the same speed, walkouts and mess report 0.55.
28. Milestone 10. Player camera: clocked in at minute 900 (18 per hour, solo) at P-TILL. Aiming and clicking items on the register screen takes an order, and the cup appears on the rail.
29. Milestone 10. Wide: C-WIDE. Skipping 60 min through shifts-and-pay adds the simulated drinks and leaves mess unchanged.
30. Milestone 10. Edge: reload with two shots running and three open tickets. The bar is empty, refunds are recorded, the player is still clocked in and no event with the old shift id fires.
31. Milestone 11. Player camera: at (−329.0, −375.3) yaw 0.469 pitch 0.15 the existing "Order Starbucks coffee" prompt shows. Clocked in there and placed at (−332.3, −377.3) yaw 3.61, E at the machine pulls an 18 to 23 s shot graded good.
32. Milestone 11. Wide: camera at (−327.2, 11.0, −371.7) yaw 0.47 pitch 0.35. Super-automatic machines replace both props and one staff member is hidden.
33. Milestone 11. Edge: the super-automatic has no grind or tamp step, and E with a portafilter does nothing.
34. Milestone 12. Player camera: clocked in at Liquid Assets Café in Hagey Hall, placed at (44.71, 174.0) yaw 0 and walked to the bound bar stance. A forced latte can be made and called.
35. Milestone 12. Wide: the coverage report's bound plus refused cafés equal the eligible tenancy count.
36. Milestone 12. Edge: with one café's espresso socket removed in a test copy, clock-in there replies "The bar's down today." and the shift is excused.
37. Milestone 9, performance: C-BAR in Chrome at 1440×900 on an M-series Mac, clocked in with all tools out and eight cups on the rail. Compared with the same view off shift in `walk.info()`, the station adds at most 25,000 triangles and 14 draw calls, and mean frame time over 600 frames rises by at most 1.5 ms.

## Out of scope

- Hiring, schedules, payslips, tax and firing: work-shifts-and-pay and the job search items.
- Resident baristas working without the player, and other cafés' order flow: food-service-workers and food-service-orders.
- Café interiors, furniture, menu boards and their placement: cafe-and-bakery-interiors, menu-boards-and-food-displays and restaurant-seating.
- Aprons: work-uniforms. Until then, tint the player's torso with the apron colour of `barista.glb`.
- Pastry case food: food-service-orders.
- Latte art, cold brew and blended drinks.
- Voiced dialogue and recognition beyond drink memory: resident-dialogue and familiar-faces.
- Fully automatic chains such as Tim Hortons and drip-only counters: the quick-service crew job in the job catalogue.
