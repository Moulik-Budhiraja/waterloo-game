# Ice cream shop scooper

## Summary

The player works behind the dipping cabinets of an ice cream shop. They hold left click to sweep a dipper round a tub, watch the ball grow, drop it on a cone and pass the cone over the counter. Heat, rain and events in Waterloo Park decide how many people come. After a film on a warm night the line goes out of the door. On a cold afternoon about two people come in an hour and the player is paid to stand there. The first playable shop is the D Spot Dessert Cafe room at University Shops Plaza. The job opens at every mapped scoop shop once its building has an interior.

## References

### What I could and could not check

I wrote this on a computer that cannot run the game, open a browser on it or play video. No check below has been run, no place has been looked at and no footage was timed. Frame counts come from the accepted [work-task-kit](work-task-kit.md) spec. On 24 December 2026 I ran the D Spot room builder with its collision, the walking network, the events calendar and the temperature curve in Node, and read the skeleton lengths. Those numbers are marked “read from the source”. No frame time, memory or draw count was measured.

### The real job

Read on 24 December 2026, except where a line says that I saw only a search summary.

* [Sentry Equipment, 15 April 2022](https://sentryequipment.net/blog/the-art-of-scooping-your-hand-dipped-ice-cream): roll the dipper round the outside from 12 to 6 for one scoop, from 6 to 12 for the next, then take the peak in the middle. [Its tips page, 16 April 2022](https://www.sentryequipment.net/3mintips/scooping-hand-dipped-ice-cream): go clockwise and never zigzag.
* [Webstaurant's disher guide](https://www.webstaurantstore.com/guide/717/kitchen-scoop-and-disher-guide.html), undated: a number 12 disher holds 85 mL and has a green handle.
* [Avantco's dipping cabinet listing](https://www.webstaurantstore.com/avantco-cpw-68-hc-67-3-4-12-tub-white-deluxe-ice-cream-dipping-cabinet/178CPW68HC.html), undated: 12 tubs, and 6 to 10 °F, or −14.4 to −12.2 °C, is best for scooping.
* [Chocolate Shoppe's staff training post](https://chocolateshoppeicecream.com/?p=32701), marked 2021: new staff judge scoops against a scale as too big, too small or right.
* [Peterborough Public Health's 2023 guide for mobile food premises](https://www.selwyntownship.ca/media/crlnf3p4/2023-pph-how-to-operate-a-mobile-food-premise.pdf): a dipper well with running drinking water. Search summary only, so open the PDF before quoting it. Ontario's rules are in [O. Reg. 493/17](https://www.ontario.ca/laws/regulation/170493).
* [Geraint Johnes, Lancaster University, July 2015](https://www.lancaster.ac.uk/news/blogs-archive/geraint-johnes/explainer-how-does-the-weather-affect-the-economy/): a month hotter by 1 °C sells about 6 percent more ice cream. Search summary only. The demand curve starts from that.

### Waterloo

* [D Spot Waterloo](https://dspotdessert.com/location/waterloo/) lists 160 University Avenue West, Unit 14, open 13:00 to 00:00 Sunday to Thursday and 13:00 to 02:00 on Friday and Saturday.
* [The City's Movies in the Park page](https://www.waterloo.ca/arts-culture-and-events/city-events/movies-in-the-park/) puts the films at the Hilltop picnic area after sunset and cancels them in rain or severe weather.
* [The City's story about Four All Ice Cream](https://www.waterloo.ca/business-support/support-local-waterloo/local-stories-four-all-ice-cream/), undated, shows people lined up outside in cold weather. So a cold day is quiet and not always empty.
* I queried OpenStreetMap on 24 December 2026 for `amenity=ice_cream` between 43.36 and 43.53 north and 80.62 and 80.38 west. It returned 15 shops. Coverage lists them.

### Games

* [Flipline's preview of the Papa's Scooperia Build Station, 17 April 2018](https://flipline.com/blog/?p=10779): pick a bin, press and drag the scooper round its edge, then drop the scoop. Going too fast “might mess up the size of the scoop”. So hold and sweep round the rim, and speed changes the size of the ball.
* PlateUp!, 4 August 2022, 60 frames/s, counted in work-task-kit: the cook holds the food at frame 589, it is on the plate at 590 and the hands are empty at 591. So placing is one click.
* PowerWash Simulator, 28 May 2026, 60 frames/s, counted in work-task-kit: dirt goes only under the jet, and the clean strip grows from frame 755 to 815. The shot cuts before release. So ice cream leaves only under the dipper, and stopping at once on release is chosen.
* Supermarket Simulator, 19 June 2025, 60 frames/s, counted in work-task-kit: pickup takes 18 frames of reach and 3 of settling. So every free hand action reaches for 18/60 = 0.300 s.

### Still needed from footage

1. In Papa's Scooperia, the time to first ice cream, the time for a full scoop, and the speed at which size suffers. These support 0.300 s, 0.7 to 2.1 s and 260 mm/s.
2. In a real scoop shop, the time to serve a double, for the 14 s test pace.
3. In a real line, the spacing and the length at which people turn away, for 0.80 m and 30 people.

## Player experience

It is Thursday 9 July, warm and clear, and I work at D Spot from seven to midnight. I walk round the counter through the staff opening and sign in. I lift the lids with E, pull the dipper out of its running water, and the view settles over my left shoulder so that I can see into the tubs. If I touch a move key I am back behind myself at once.

Elliot, the cashier, takes the money. A man steps along the glass. I press E and he says, “Two scoops, mango on the bottom, chocolate on top.” I click the stack and a cone goes into the holder. I put the dot on the mango, hold the button and pull it round the rim. When the ball meets the metal edge of the dipper I let go. I click the cone and the ball drops on. The scale says 66 g. My next sweep is too fast and I get a mean little ball. “Is that it?” I scrape a bit more and add it. He takes the cone, and drops a dollar in the jar.

At about twenty past eleven people from the film at Hilltop come in. The line runs from the till past the tables and out along the shop front. I am not told to hurry.

In January I work from three to eight. It is −2 °C. Nine or ten people come. I am paid for all five hours, and I can refuse when Elliot offers to let me go early.

It fails if the view fights the mouse, a bar fills in place of a ball, people appear at the door from nowhere, standing idle costs me my raise, or a customer has a timer over her head.

## Behaviour and numbers

Distances are metres unless stated, and times are game seconds, which match real ones. A value called chosen has no published source and may be tuned. “Contact” is the instant when the hand or tool reaches its target.

### The station

Every shop offers one scoop station: the parts below, a sneeze glass, a waste bin, a cloth and a tip jar. Milestone 1 builds it in the D Spot room and later hands the parts to bubble-tea-and-dessert-interiors.

The D Spot room is building 39606018, level 1. For a room point (x, z) the world point is east = 362.057 + 0.8952x + 0.4457z and south = −271.785 − 0.4457x + 0.8952z, read from the source. The floor is at 8.411 m.

| Part | Room x, z | Notes |
| --- | --- | --- |
| Cabinet A | 0.751, −1.50 | Tubs at z −1.0, −1.2, −1.4, −1.6, −1.8, −2.0. |
| Cabinet B | 0.751, −0.10 | Tubs at z 0.4, 0.2, 0.0, −0.2, −0.4, −0.6. |
| Dipper well | 0.751, 0.72 | Holds one dipper, handle up. The counter top is 0.98 high. |
| Holder and scale | 0.751, 0.90 | No glass between z 0.62 and 1.65, so a cone can pass. |
| Cone stack | 0.751, 1.08 | |
| Till | 0.756, 1.93 | Already there. Keep it. |
| Staff opening | 1.546, −2.613 | 0.85 wide, cut where the room draws a door that does not open. |

The cabinets are the 1,372 × 867 × 537 mm model from [drink-coolers-and-freezers](drink-coolers-and-freezers.md), a spec with no code yet. They replace the four drawn ones and span z −2.186 to 0.586, between the divider and the well. A third would reach the till.

The standing place S is room (1.36, 0.30). It is **blocked today**, because the present counter stops a body of radius 0.299 at x 1.444. It opens when the 0.537 deep cabinets replace that part of the counter, since 1.0195 + 0.299 = 1.319.

Staff can also be reached today without the opening. The back bar at x 2.742 has no collision, and a bare strip runs behind it from x 3.2 to the wall at 4.37. Give the back bar a collision box of 0.516 × 9.36. Close the strip with partitions from (2.968, −2.613) to (4.372, −2.613) and from (2.850, 7.633) to (4.372, 7.633).

The kit's fallback reach of 1.5 only permits an action. The kit also needs the fitted hand within 5 mm. The student's upper arm is 0.311, the forearm 0.275 and the shoulder 1.464 high, read from the source, and a full tub's surface is 0.765 high. So give the kit this station's own reach, chosen from those lengths: 0.80 from the body's centre to a tub's centre, and 1.00 to anything on the counter.

From S the tubs at z 0.4 and 0.2 are 0.617 away, the one at 0.0 is 0.679 and the one at −0.2 is √(0.609² + 0.50²) = 0.788. The tub at −0.4 is 0.928 and is refused. The well is 0.740 away, the holder 0.855, the cone stack 0.990 and the hand over point (0.55, 0.85) is 0.979. The first customer is 1.442 away, and speech keeps the kit's 1.5.

So S covers 4 of 12 tubs and everything on the counter. The other 8 need a walk of up to about 2 m, with the ball safe in the dipper, which makes tub order a useful choice. The player may swap two closed tubs with the carry block between customers.

### Flavours

Twelve generic flavours fill the tubs, in this order from the holder. Each line gives the name, colour, share of picks and allergens. Strawberry, vanilla, chocolate and mango already exist as finished cones.

1. Vanilla, f3e6c4, 16%, milk.
2. Chocolate, 5a3825, 14%, milk.
3. Strawberry, e79aa3, 10%, milk.
4. Mango sorbet, f2a53a, 9%, no allergen.
5. Cookies and cream, d9d2c6, 11%, milk, wheat.
6. Mint chip, b9dcb8, 9%, milk.
7. Salted caramel, c98c4a, 8%, milk.
8. Peanut butter, b98a55, 6%, milk, peanut.
9. Coffee, a07b5a, 6%, milk.
10. Maple walnut, c9a26b, 5%, milk, tree nut.
11. Birthday cake, f1d3dc, 4%, milk, wheat.
12. Lemon sorbet, f4ec9a, 2%, no allergen.

The shares are chosen and add to 100. All cones contain wheat, so a customer with a wheat allergy is told so and not served. A customer never asks for a flavour that is out. If a tub empties after the order, the customer picks again, with no mistake.

### The serving

The existing cone item weighs 145 g net with a 5 g napkin. That is 13 g of wafer and two scoops of 66 g. A single is 79 g. At a chosen density of 0.756 g/mL, 66 g is 87.3 mL, close to a number 12 disher, and as a ball it is 55 mm across.

The cabinet's cup takes a tub 180 mm wide outside. With a 1 mm wall and base the inside is 178 mm wide, or 248.8 cm². A tub starts with 4,500 g, so the surface stands 4,500 ÷ 0.756 ÷ 248.8 = 23.9 cm above the base and 20 mm below the rim of a 260 mm tub. It holds 68 whole scoops. The drawn surface, scale and stock all follow that mass.

Prices are 400 cents for two scoops and 300 cents for one, the present cone and snack prices.

An order has one scoop 40 percent of the time and two scoops 60 percent, a mean of 1.6. Half of the doubles use two flavours. These are chosen. The order names the bottom scoop first, but either order is accepted.

### Sweeping the dipper

With the dipper in hand, left click on a tub begins a sweep and holding continues it.

1. On the press, capture the tub under the dot. If it is out of reach, closed or empty, the hand does not move.
2. The hand reaches for 0.300 s. No ice cream moves yet.
3. From contact, the bowl follows the point where the dot meets the ice cream. Keep the point within 69 mm of the tub's centre, since the inside radius is 89 mm and half the cut is 20 mm. The dipper moves at no more than 600 mm/s and catches up if the dot goes further.
4. Each millimetre of movement adds 0.350 g × speed factor × fresh factor × firmness factor to the ball. The same mass leaves the cells below. Half a lap at 60 mm radius is π × 60 = 188.5 mm and gives 66.0 g.
5. On release the sweep ends in that update and the hand is free. The ball stays in the dipper.

**Speed factor.** It is chosen: 1 up to 260 mm/s, then it falls in a straight line to 0.30 at 520 mm/s and stays there. At 390 mm/s it is 1 − 0.70 × 130 ÷ 260 = 0.65. A slow player loses only time.

**Fresh factor.** The surface is a grid of 36 × 36 cells, each 5 mm, clipped to the tub. A pass cuts a half ellipse 8 cells or 40 mm wide and 14.75 mm deep at its middle, because 66 g ÷ 0.756 ÷ 18.85 cm = 4.63 cm² and 4.63 ÷ (π/2 × 2 cm) = 1.475 cm. When it enters a cell, decide once whether the cell still gives, and keep that answer until the bowl's centre is 25 mm past it. A cell more than 7 mm below the mean surface does not give. The fresh factor is the share of the 8 cells that do. In a Node replay from three starting angles the first half lap gave 66.0 g, and the same half lap again gave 24 to 25 g. A full lap gave 131.9 g, and 188 mm of circling in the raised middle then gave 59 to 66 g.

**Settling.** When a ball is placed, move every cell of its tub 0.25 of the way to the mean, chosen. Without this the replay ran out of usable surface after 15 balls. With it, a repeated pattern of rim, rim and middle gave 66 balls in one or two sweeps each.

The firmness factor is in the section on cold. A ball stops growing at 100 g, chosen, and the tub then stops losing mass. At 66 g the ball's edge meets the metal rim of the bowl, so size shows without a number. Its diameter in millimetres is 10 × (6m ÷ 0.756π)^(1/3), with m in grams. That is 55 mm at 66 g and 63 mm at 100 g. Sweeping a second tub before placing adds that flavour to the ball, and both colours show.

### The view at the counter

The normal indoor camera is up to 3.35 behind the player with a lens of about 68 degrees, too far to aim in a tub. While the dipper is in hand and the feet are still, use a work view.

* Put the eye 1.54 up, 0.13 in front of the body's centre and 0.35 to its left. From S a full tub straight ahead is 0.48 forward, 0.35 across and 0.78 below, at a distance of 0.98. The left shoulder may cross the view during a lean, so Milestone 1 checks that first.
* Set the lens to 56 degrees and keep the dot in the centre. Look stays free, within the present pitch limits of −0.38 to 1.23 rad.
* Blend in and out over 0.200 s, the time in [third-person-camera](third-person-camera.md). With reduced motion, cut in one frame.
* Any move key, jump, hit, fall, or putting the dipper back begins the blend out in the same update. The step is never delayed.
* While the dipper touches ice cream, multiply look by 0.35. A 60 mm radius at 0.98 is 0.0612 rad. The present gain is 0.004 rad per pixel sideways and 0.0036 up and down, so that is only 15 px sideways. At 0.35 it is 44 px, and a half lap is about 137 px. The gain returns to 1 on release.

These numbers are chosen. If something blocks the view, the camera owner's collision result wins, and work goes on from the normal view.

### Cone, placing, scale and handing over

A click on the cone stack takes one cone. The left hand touches it after 0.300 s, sets it in the holder 0.300 s later and is free after another 0.100 s.

A click on the cone with ice cream in the dipper places the ball. The ball drops at contact after 0.300 s, and the hand is free 0.100 s later. The dot must be within 25 mm of the cone's axis or on a ball already there. A cone takes two balls. A third is refused, except as a top up of the same flavour.

The scale shows whole grams of ice cream alone. This number grades the player, so its digits are 14 mm high. A ball of 56 to 76 g is right, which is 66 g ± 15 percent. At 55 g it is short and at 77 g it is large.

The customer's words come from the station's record. Do not use a sight test, because the light reading that it needs can be 0 indoors.

* Short: the customer says so at once. The player may scoop more of the same flavour and click the same ball. The masses add.
* Large: the customer is pleased and it is not a mistake. The shift sheet shows grams used against grams sold, and the lead remarks on a difference above 10 percent.
* Wrong flavour: the customer says so as it lands. Clicking the top ball with an empty dipper lifts it off in 0.300 s, and clicking the bin drops it in another 0.300 s.

Correcting a short ball or a wrong flavour is a mistake put right.

E on the finished cone lifts it from the holder with the left hand. The hand touches at 0.300 s and meets the customer's hand at 0.600 s at room (0.55, 0.85), height 1.15. The cone changes owner then and the worker is free at 0.700 s. If the customer has gone, the cone goes back into the holder, for the bin or the next customer who ordered the same.

A finished cone drips from 180 s after its last ball lands, or 45 s if any ball was soft. A customer handed a dripping cone asks for another, which is a mistake put right. Both times are chosen.

### Rinsing

After a sweep the bowl keeps a streak of each flavour, and the next ball of another flavour carries a visible line of it. Rinsing is this job's own addition. A click on the dipper well puts the bowl under the water. The streaks go at contact after 0.300 s, and the hand is free 0.100 s later.

A streak is not a mistake on an ordinary order. One customer in 12, chosen, states an allergy to milk, peanuts or tree nuts while ordering, and the ticket keeps a red band with the word. The player must then rinse before the first sweep, must not use a flavour that contains the allergen, and must rinse again if the dipper touches one. If not, the customer refuses the cone at the hand over, before tasting it. A clean cone puts the mistake right. Nobody is injured by a slip here. This is chosen. A milk allergy leaves only the two sorbets, and pressing E again asks the customer for another choice.

### Cold, lids and new tubs

The cabinet spec defaults frozen storage to −23.3 °C. Ask its owner for a dipping set point of −13.3 °C, the middle of the scooping range above. Until then firmness follows these rules alone.

* Firm: for 10 minutes after a new tub goes in. Firmness factor 0.5. Frost on the surface and short curls.
* Ready: otherwise. Factor 1. Smooth groove.
* Soft: after its half of the cabinet has been open for 8 minutes without a break. Factor 1, drip time 45 s. Shine and a rounded groove edge.

A lid covers three tubs. E on a lid opens or closes it. The cabinet spec sets contact at 0.450 s and 0.400 s of travel, so it is fully open 0.850 s after the press. It stays where it is left. The lids hinge on the customers' edge and stand 1.28 high when open, so customers read flavours from the menu. Closing a lid for 4 minutes makes soft ice cream ready again. At exactly 8 minutes the tub is soft and at exactly 10 a new tub is ready. A new tub under an open lid counts as firm. The times are chosen.

When a tub cannot supply 56 g, the bare base shows and the shift sheet reads “empty”. The player carries a full tub from the back with the kit's carry block, which takes both hands. Spare tubs come from Stock. If there are none, that flavour is off for the day. If Milestone 1 finds that the hand cannot fit at the lowest surface, call a tub empty at the mass where it last fits.

### Orders, tickets and scoring

A served customer is one assignment, with the steps order, cone, one or two balls, and hand over. The kit grades it: 100 when nothing was wrong, 50 when every mistake was put right, and 0 when the player gives up on it. A customer lost to an outside cause makes no grade. If the player leaves the staff side and the customer leaves after 90 s with nobody serving, chosen, the assignment is abandoned and scores 0. Nothing grades speed.

A customer who waited 240 s or less and had no mistake drops 100 cents in the jar one time in 4, chosen. Staff on duty share it equally, so with one cashier the player's share is 50 cents per coin. It goes to work-shifts-and-pay once, as a direct tip with the result.

### Shift, pay and the till

The role is a variant of NOC 65201 in [job-catalogue](job-catalogue.md). The catalogue's wage is 1,795 cents an hour, so five hours pay 5 × 1,795 = 8,975 cents before deductions. Its tasks are opening, one task per customer, tub changes and closing. It needs no licence.

From June to August, Thursday to Saturday, the shift is 19:00 to 24:00, to cover the crowd after a 23:00 film. On all other dates it is 15:00 to 20:00. Both are chosen, and five hours needs no meal break.

Opening is lift the lids, take the dipper, fill the cone stack from the box below, and check each tub. Closing starts 15 minutes before the end: no new customer joins the line, people already in it are served, then lids down, counter wiped, dipper in the well, and the sheet read. A shift may be left at any time and pays for the time attended. The shift owner stops pay when a worker leaves the duty area, so declare the whole D Spot room as that area.

A cashier works the till on every shift. In the D Spot room that is the resident who already stands at room (1.681, 2.053), city ID 5901504882, whom the game now calls Elliot X. They take each payment in 8 s, chosen, and pass a ticket along. The player works the till only while the cashier is on a break or has not come. This item never writes money or stock itself.

### How many people come

This is a fallback until customer-demand exists.

The hourly rate is base × heat × rain. The base is 8 customers from opening to 17:00, 14 from 17:00 to 20:00 and 20 from 20:00 to closing. The rain factor is 1 when dry, 0.5 in rain or snow and 0.2 in a storm. These are chosen.

The heat factor H depends on the outdoor temperature T from temperature-and-comfort.

* From 12 °C up to 35 °C, H = 1.06^(T − 20). Above 35 °C use 35.
* Below 12 °C, H = 0.6274 × max(0.10, 1 − (12 − T) ÷ 20).

| T in °C | H | Evening rate per hour, dry | When, from the game's temperature curve |
| ---: | ---: | ---: | --- |
| 35 or more | 2.397 | 47.9 | |
| 27.988 | 1.593 | 31.9 | 9 July 2026, 20:00 |
| 24.384 | 1.291 | 25.8 | 9 July 2026, 23:00 |
| 20 | 1.000 | 20.0 | |
| 16.776 | 0.829 | 16.6 | 16 July 2026, 23:00 |
| 12 | 0.627 | 12.5 | Both rules agree here |
| −2.3 | 0.179 | 3.6 | 15 January 2026, 15:00 |
| −6 or less | 0.063 | 1.3 | |

Using the monthly 6 percent by the hour, the fall below 12 °C and its floor are chosen.

At each game minute the chance of one arrival is rate ÷ 60, held to at most 1, and one seeded draw decides it. A yes picks an adult resident who is alive, not absent, not on a shift and not already in the line. The shop never creates a person.

Only 4 of the 2,493 town residents have a home in the game today, read from the source, so “lives nearby” cannot be tested. Until homes exist, start each trip at a foot network point 120 to 250 m from the door, chosen because bodies are drawn no further than 107 m away. Run arrivals only while the player is on shift here or within 110 m of the door.

### The crowd after a park event

When an events-calendar session in Waterloo Park ends, some of the audience go for ice cream. The share is 0.24 × H, at most 0.40, with H at the end of the session, and at most 120 people for one event. It applies only if the shop is open when they would arrive and the walk is 2,000 m or less. These are chosen.

The calendar's real entries cannot supply this crowd yet. `attendance(id)` returns counts and no names, and residents without homes are marked unavailable. In a Node run for 11 June, 9 July, 16 July and 20 August the films drew 0, 0, 2 and 0 people. So use `projected`, which is 300 for each film, and take that many eligible adults in a seeded order as the audience. When most residents have homes, change one setting, `audience`, from `projected` to `visits`, and find the people by their `events-calendar` fact. A cancelled session has no audience.

* Film on 9 July at 24.384 °C: 0.24 × 1.2910 = 0.3098 and 300 × 0.3098 = 92.96, so 92 people.
* Film on 16 July at 16.776 °C: 0.24 × 0.8287 = 0.1989, so 59 people.
* The Canada Day picnic closes at 22:00 on 1 July with 2,000 projected. At 21.05 °C the rule gives 510, held to 120.

Round down and choose from the audience by a second seeded order. They leave the site evenly over 240 s, chosen, and walk. The route on the present foot network from Hilltop is 1,427.4 m, read from the source, and ends at world (378.63, −215.36), 49 m from the shop door. Doors only join streets within 6 m, so **no resident can be sent to D Spot today**. Register one connecting path of 48.2 m from that point to world (364.72, −261.38), outside the door. A straight walk there is clear of fixed objects in the collision map. Moving vehicles were not tested.

At the network's 1.33 m/s the whole 1,475.6 m takes 1,109 s. So after a film ends at 23:00 the first person arrives at 23:18:29 and the last at about 23:22:30.

### The line

queues-and-waiting will own lines. Until it does, use these places, all clear in the collision map.

* Three people stand at the glass at room (−0.05, 0.60), where one is served, (−0.05, −0.25) and (−0.05, −1.10).
* The cashier serves the head of the line at (−0.20, 1.93). The rest stand 0.80 apart, chosen, along a path to (−0.60, 2.62), then (−0.60, 8.30), then toward the door at (−2.279, 9.291).
* That path is 8.427 long. Keep its last 0.90 clear for the door. Then 10 people fit, the last at (−1.222, 8.667). So 3 + 10 = 13 are inside and the 14th is outside. Served customers leave down the lane between x −2.1 and −1.2.
* Outside, the line runs west along the shop front at room z 10.49, which is 1.20 from the wall. It cannot run east, because the next building closes the walk at x 3.9. The first place is at x −3.33, with one every 0.80 after it. Skip any place within 1.05 of the doors at x −7.44, −11.34 and −20.84, and start again at that distance past the door. The 17 outside places end at x −19.59.
* The cashier calls the next person only when fewer than three are at the glass.

A person who arrives to find 30 people says something and leaves. On a phone use 16, because the game shows at most 26 people at once there and 43 on a laptop, and the room already holds 9. A person who has waited 720 s and is not yet at the glass leaves too. These are chosen. When the head moves, each person steps when the one in front has moved 0.40.

Navigation drops a person's guidance when the trip ends, and the body then disappears. So this item must set `crowd.guidance` with `moving: 0` for each person who stands in the line, and delete it when they leave.

### The cold day

With no customer there is no assignment, no prompt and no grade. The player may wipe the counter, close lids, change tubs, refill cones or talk to the cashier. Standing still pays the same. The shift spec leaves progress toward a raise unchanged after an ungraded shift.

After 60 minutes without a customer, if the next hour's rate is below 3, the cashier offers once to let the player go. Residents cannot open the talk page themselves today, so show the words as a caption and a yes or no on the shift sheet. Yes ends the shift with approved leave and pay for the time attended. No has no effect. Both values are chosen.

## States and edge cases

The job goes from off duty to opening on sign in, idle when the first lid is up, ordering when a customer reaches the glass, serving when the ticket is written, and idle again when the order ends.

One hand action runs at a time. This is its whole timeline.

* Press: captures the target under the dot.
* Second press while acting: ignored. There is no buffer.
* Hold: matters only for sweeping and wiping. Key repeat is ignored.
* Release before 0.300 s of a sweep: the hand returns in 0.100 s. No ice cream moves.
* Release at the instant of contact: contact with 0 g.
* Release after a placing click: the action completes.
* Move key during a sweep: the sweep ends, the ball is kept, the view blends out and the step begins.
* Move key during a reach: the reach cancels with no change.
* Lid closed during a sweep: the sweep ends and the hand withdraws.
* Target moves beyond reach: the action misses, with no change.

**Hits and falls.** If the player is struck, knocked down or grabbed, physics takes the body. A ball in the dipper falls and leaves a splat 90 mm wide until wiped. A cone in the hand is lost. The cone in the holder stays and the customer waits. This is not a mistake.

**Bodies and glass.** The counter, cabinets and closed divider stop every body. Hands may cross the counter only over z 0.62 to 1.65. Glass blocks hands but not sight or speech. A click at a tub from the customer side, another level or behind a wall is refused. A blocked line place is skipped.

**Trouble.** An off duty player who walks to the front of the line is not served. A player on duty cannot buy here. Any punch, theft or weapon ends the current action, and customers who leave make no grade. If the player attacks a customer, the lead ends the shift through work-shifts-and-pay.

**Closing with people waiting.** Anyone still waiting at the end of the shift goes without a grade.

**Weather and power.** In a power cut the scale goes dark and the same size limits apply. Rain changes the rate from the next minute. People already walking or in the line stay. A shortened event uses its new end time. One event never sends the same person twice.

**Midnight and clock changes.** Time everything by instants and never by local minutes. On a skip, lids and tubs advance by the skipped time and customers present are released without a grade.

**Leaving and loading.** Leaving the room stops pay. If the building unloads, the save brings back the same grams, lids, tickets and people. If a person is no longer available, their ticket is closed without a grade.

**Failure of a service.** A pending sale, tip, hand over or result is kept with its serial and is asked for again before any retry. A late yes completes it once, and a late no returns the cone. If a reading of demand, events or temperature throws, use the last good one for up to 60 minutes, then H = 1 with no event crowd. If the save fails, play continues with the kit's warning. After a restart, discard any half made sweep and keep the ball that was last committed.

None of this covers startup. If any feature throws in `setup`, or names a missing feature in `requires`, the host stops every feature and the game does not start. If `update` throws, the host removes this job and everything that requires it until reload. So catch bad site data and missing meshes inside this Thing's own `setup`, close that one site and carry on.

**Another worker.** A resident on the same shift works by the same rules from room (1.36, −1.50), at 14 s per cone. Two people never hold one tub, cone or customer.

**Touch.** Holding the primary button is the press, and dragging elsewhere moves the look at the same 0.35. The interact button is E.

## Interfaces

### Files

Put the Thing in `src/things/job-ice-cream-scooper/`, with `thing.ts`, `index.ts`, and separate files for the tub surface, station, orders, demand fallback, line fallback and test driver. Put scripts and Blender sources in `tools/things/job-ice-cream-scooper/` and exports in `public/assets/things/job-ice-cream-scooper/`.

### Services this item uses

* [work-task-kit](work-task-kit.md): `register('job-ice-cream-scooper', revision, provider)` for the order, prepare, carry, till, clean and terminal steps, and `registerSpecialist('job-ice-cream-scooper', 'scoop', provider)` for the sweep. The kit alone sends the graded result.
* [work-shifts-and-pay](work-shifts-and-pay.md): `current`, `subscribe`, `assign`, `result`, `leave`, `resume` and `close`. Ask for one assignment per customer who reaches the glass.
* [job-catalogue](job-catalogue.md): `forActivity('job-ice-cream-scooper')`, `get`, `tasks` and `qualify`. Add an `ice-cream-scooper` variant under 65201 and not a new occupation.
* weather-system: `current().effective`, which holds `storm`, `precipitation` and `rateMmH`. `current()` itself returns natural and effective readings as a pair. temperature-and-comfort: `current()` for T.
* events-calendar: `list`, `get`, `attendance` and `subscribe`. Films run at site `hilltop` from 21:00 to 23:00 on 11, 18 and 25 June, 9, 16 and 23 July, and 6, 13 and 20 August 2026. Park rows have no map parcel, so match the site keys `hilltop` and `waterloo-park` from one list, and add to it for new concert sites.
* navigation: `registerNetwork(owner, {revision, edges})` for the 48.2 m path, then `plan`, `guide` and `cancel`. A trip that starts in an unloaded area ignores registered paths and rooms. So plan one trip to (378.63, −215.36) and a second from there to `room:39606018:1`. Planning 120 trips in 240 s has not been timed. Milestone 3 must measure it first.
* resident-model: `snapshot`, `get`, `current` and `fact` to find free people, and an alias to bind a numeric city ID to a town resident, because bodies and guidance use numbers. The present talk page makes a name from the number, so tickets must show the resident's own name.
* interaction-arbitration: `register` for every work target. The kit offers work at priority 0. Today Talk is 100, “Order a treat” is 150 and both use E, so work on a customer or cone would lose. Add one test to `candidates` in `src/life.ts` that drops Talk for people at the glass, and the treat, while the player is on duty here.
* drink-coolers-and-freezers: `propose`, `fit`, `bind`, `ready` and `points`. It owns lids and cooling. This item owns the ice cream until Stock does. Until that owner is built, Milestone 1 draws two plain cabinets of the same size with working lids.
* food-and-drink-items: the `cone` family, with keys cone-1 Strawberry, cone-2 Vanilla, cone-3 Chocolate and cone-4 Mango. Add a flavour list and gram list to the serving record. Until it can take them, store them here by item ID and use the key of the bottom scoop, or cone-2 for any other flavour.
* checkout-counters-and-tills and economy for the sale, inventory-and-ownership for cone, dipper and tubs, held-props-and-grips and character-animation for hands, audio-system for sounds.
* Camera: third-person-camera has a spec with `submitFrame(owner, serial, values)` and no code. Until it exists, add one work view beside the present table and encounter views in `src/camera.ts`, limited by `physics.cameraLimit` and `viewCast` as they are. Do not reuse `CloseView`, because that releases as soon as the player looks around.

### What this item offers

Export `ScoopStations` with `sites()`, `read(siteId)`, `line(siteId)`, `rate(siteId, instant)` and `subscribe(filter, listener)`. An unknown site or flavour returns a named refusal and never nothing. `read` returns grams, firmness and lid state for each tub, the cone in the holder, and the ticket. `line` returns the people in order with join times. `rate` returns base, heat, rain and event parts. Call listeners after a commit and catch what they throw.

### While other parts are missing

work-task-kit, work-shifts-and-pay, job-catalogue, drink-coolers-and-freezers and third-person-camera have specs and no code at the time of writing. bubble-tea-and-dessert-interiors, customer-demand, queues-and-waiting and food-service-orders have neither. Build the station, sweep and rules as a factory that takes these as typed inputs. Leave a missing owner out of `requires`, because a missing name stops the whole game. Until then the room change is live and no work is offered in normal play. When the kit, shifts and catalogue exist, add them to `requires` and offer the job in one change. Each demand or line fallback turns off as a whole when its owner registers. A fallback never pays wages or creates residents.

### Existing code

In `dessert(r)` in `src/sweets.ts`:

* Delete the loop that draws four cabinets with square tubs, canopies and glass. It takes 432 numbers from the room's seeded sequence `r.rnd()`. Take and discard the same 432, so that everything drawn after it stays the same.
* The long counter comes from `service` in `src/foodrow.ts`. Replace that one call with two shorter ones that leave z −2.20 to 0.60 free. Keep the tiled public front and close the 0.13 gap behind it with a ledge.
* Replace the solid divider at z −2.613 with one that has the 0.85 opening. Delete the drawn door panel and lock at x 1.546 and 1.143. Add the back bar box and the two partitions.
* Split the collision wall along x 0.751 over the same span. It is 1.078 high, so it would enclose the ice cream and the interaction test would refuse every tub. The cabinets' own box stops bodies. Pass that box as the target's `space.terminal`.
* Keep the till, cashier, pastry case, back counter, menus, tables and lights. Keep “Order a treat”, its 300 cent snack and its directory key `39606018/1/362952/-270075/snack`.

Bake the room's light map again with `node tools/lightmaps.mjs 39606018`. Run `tests/shops.test.mjs`, `tests/shops-art.test.mjs`, `tests/shops-photos.test.mjs`, `tests/shops-seats.test.mjs`, `tests/rooms.test.mjs` and `tests/places.test.mjs`. A saved position inside the new cabinets moves to the staff side.

### Save

Save version 1, which the host stores as `waterloo.thing.1.job-ice-cream-scooper`. Save for each visited site: tub flavour, grams, the 1,296 surface depths as whole millimetres in one base64 string, the instant it went in, lid instants, cones left, balls and grams in the holder and dipper, streaks, tickets, line order with join instants, event IDs already used with their people, and pending serials. Twelve surfaces take 12 × 1,728 = 20,736 characters.

If `accepts` returns false, the host keeps the bad record and ignores every later save from this item, on every load. So let `accepts` check only that the record is a plain object with a site list, and check each tub in `setup`. Reject negative or non-finite grams, more than 4,500 g in a tub, more than two balls, and unknown flavours. Keep the bad value in a `rejected` list in the record and start that tub from Stock. On loading, move the whole surface by one offset so that it agrees with the tub's grams. Call `checkpoint()` after a sweep, placing, sale or line change, and never during a sweep.

## Coverage

The rule covers every shop in both cities where staff scoop hard ice cream from tubs.

Positions are metres east and south. Hours are from the map where it has them.

* D Spot Dessert Cafe, 160 University Ave W (364, −262), 13:00 to 24:00, 02:00 Friday and Saturday. It has an interior. Milestones 1 to 3.

These 15 mapped shops have no interior:

* Four All, 75 King St S (1514, 759), 12:00 to 22:00
* Scoop Du Jour, 17 Erb St E (1671, 543), 14:00 to 21:00 or 22:00, from 12:00 at weekends
* Marble Slab, 110 King St S (1657, 810), 11:00 to 22:00 or 23:00
* Menchie's (1324, −684), 11:00 to 23:00 or 24:00. Self serve. Confirm before offering work.
* Baskin-Robbins, three shops (2145, −2), (−2180, 222) and (2420, 3517)
* Sweet Loop (1325, −834)
* Desserto (1285, −1420)
* Rollz, two shops (1395, −927) and (7945, 5634). Rolled ice cream. Confirm before offering work.
* Four All, Kitchener (4126, 2176), Tuesday to Sunday, 12:00 to 21:00
* Marble Slab, Kitchener (3387, 6976)
* Nani's Gelato (3373, 7198), 12:00 to 23:00
* Ice Cream 2 (9254, 4054), 11:00 to 22:00

All 15 lie outside today's 1,300 m map circle. The nearest is Menchie's, 1,523 m from its centre. The wishlist expects 27 ice cream and dessert interiors, so that survey may add rows.

Dairy Queen, park-inn-refreshment-stand and food-and-ice-cream-trucks are not sites.

From the want line, scooping cones is Milestone 1, the summer evening shift is Milestone 2, and the queue out of the door after park events and the idle cold day are Milestone 3.

## Art direction

Sizes are in millimetres.

* Dipper: 185 long, bowl 58 wide. Cast aluminium, green end cap, 900 triangles.
* Tub: 180 outside, 260 tall. White card liner with a frosted rim, no printing.
* Active surface: 36 × 36 cells. 2,450 triangles, two maps of 512 px shared by all flavours, tinted.
* Other surfaces: 178 wide disc. 96 triangles each, with the last groove shape kept in 8 height rings.
* Ball: 55 at 66 g. 320 triangles, torn lower edge, streak colour by vertex.
* Holder and scale: 160 × 120 × 70. Brushed steel, green digits.
* Dipper well: 130 wide, 150 deep. Steel with a thin moving water sheet, 0.2 m/s.
* Tip jar: 100 wide, 160 tall. Plain glass, coins in 6 levels.
* Ticket: 80 × 120. Paper, dark text 7 high, red band for an allergy.

Colour comes from the flavour table. Chips and nuts are in the shared map. Ready ice cream is matt, roughness 0.65, with fine torn ridges along the stroke. Soft ice cream is 0.25. The cabinet light is 4,000 K.

The body leans and bends its knees to reach. From the skeleton lengths, with the hips lowered by up to 0.15 m, the far edge of the furthest allowed tub needs a lean of about 25 degrees when full, 36 at half and 47 near the base. These are sums and not a tested pose.

Sounds are a scrape whose pitch follows speed, a soft knock when the ball lands, running water, a lid and the freezer hum.

Milestone 1 may add at most 24 draw calls, 60,000 triangles and 16 MiB on the laptop, and 14 draw calls, 35,000 triangles and 10 MiB on the phone. These are chosen and unmeasured. They sit inside the first shares in [performance-budget](performance-budget.md), which are 32 calls, 100,000 triangles and 32 MiB, and 16, 50,000 and 16 MiB. Milestone 1 must first record calls, triangles and frame time in the present room from the check 15 view.

Beyond 6 m from the camera the active surface becomes a disc and the balls use 80 triangles. Check 15 limits the visible change.

## Milestones

```json
[
  {"title":"Scoop, weigh and hand over a cone at D Spot","goal":"Fit the working station and staff opening in the D Spot room, with the work view, rim sweep, cone, scale and hand over running through a test driver."},
  {"title":"Work a whole shift with orders, rinsing, mistakes and tubs","goal":"Bind spoken orders, allergies, streaks, lids, tub changes, till cover, tips, opening, closing, grading, pay hours, interruption and saves to one real shift."},
  {"title":"Lines after park events and idle cold days","goal":"Bring real residents by heat, rain and event attendance, run the line out of the door along the shop front, and pay an ungraded quiet shift in full."},
  {"title":"Open the job at every scoop shop","goal":"Load all site rows, offer work wherever an interior exists, replace each fallback when its owner arrives, and hold detail and cost limits on laptop and phone."}
]
```

## Acceptance checks

### Setup for every check

None of this driver exists yet. Milestone 1 supplies it as `walk.scoopQA`, loopback only, around the production code, and registers it with `registerCapture('job-ice-cream-scooper', …)`. It has `reset(site, seed)`, `celsius(value)`, `rain(kind)`, `order(list)`, `aim(target)`, `stroke(points, speed)`, `tub(flavour, grams, state)`, `read()`, `trace()`, `camera(name)`, `detail(level)` and `stop()`. Milestone 2 adds `shift(start, end)`, `allergy(kind)`, `roster(list)`, `fault(service, kind)` and `reload()`. Milestone 3 adds `attendance(eventId, count)`, `arrivals(times)`, `serve(seconds)` and `draws(list)`. A forced value replaces only that input, and never a grade, a gram or a line position. A page reload removes fixtures, so `reload()` saves, reloads, prepares the same case again and reads the real save.

Run on the Apple silicon Mac mini with a new view build from `tools/build.mjs`, an empty browser profile, `?qa`, 640 × 360 CSS pixels at scale 1 and muted sound. Use the harness case fields `when: 2026-07-09T20:00:00-04:00`, `seed: 37` and `sky: Clear`, and step at 1/60 s. Changing `Date.now` alone does not set the game's date. T is then 27.988 °C from the curve. Hold other pedestrians out of the room. Wait for the room, textures, fonts and light maps before frame 0.

Place the player at S, world (363.408, −272.123) on the floor at 8.411, facing the counter. S is free only after Milestone 1 changes the counter. Tubs are full and ready with all lids up unless stated. Record each run from the player's view and from a second camera at room (2.20, 0.90), 2.40 above the floor, looking at (0.75, 0.10), 0.90 above the floor. That place is clear in the collision map, but nobody has seen its view, so move it if needed and say so. Read the trace to 0.001 m and one step of 0.0167 s.

### Checks

1. **Milestone 1, the way in and the reach.** From the front door, walk with W down the lane at x −1.65 to the back of the dining floor and through the staff opening to S. Expect no jump or placement call. Walk at the counter from both sides, the back bar, both partitions and the closed divider for 1 s each. Each must stop the body. From S, aim at each tub and counter part. Expect the 4 tubs at z 0.4 to −0.2 accepted, the last at 0.788 m, with the well at 0.740, the holder at 0.855 and the stack at 0.990 m. The other 8 are refused with no hand movement. Sweep the far edge of the tub at −0.2 with 4,500, 2,250 and 100 g in it. The fitted hand must be within 5 mm each time, or the result goes into the rule for an empty tub.

2. **Milestone 1, one clean double.** From S, force the order Mango then Vanilla, at z −0.2 and 0.4. Press E on the customer at 0.000 s, cone stack at 0.500, mango at 1.400 with a half lap at 60 mm radius and 188.5 mm/s from contact, release at 2.700, cone at 2.900, well at 3.400, vanilla at 4.000 with the same half lap, release at 5.300, cone at 5.500 and E on the cone at 6.100. The first sweep runs from 1.700 to 2.700 and gives 188.5 × 0.350 = 66.0 ± 2 g. The scale reads 66 after 3.200 s and 132 after 5.800 s, ± 4 g. The customer holds the cone at 6.100 + 0.600 = 6.700 s and the worker is free at 6.800 s. The vanilla has no mango streak. Each tub has lost exactly what its ball gained. The bowl stays within 5 mm of the surface. No press may open Talk.

3. **Milestone 1, speed, old grooves and limits.** On fresh tubs sweep a half lap at 260, 390, 520 and 600 mm/s. Expect 66.0, 66.0 × 0.65 = 42.9, 66.0 × 0.30 = 19.8 and 19.8 g, each ± 2 g. On a fresh tub sweep the same half lap twice at 200 mm/s without placing. Expect 66.0 ± 2 g and then 24 ± 3 g more. Place the ball and expect every cell 0.25 nearer to the mean. Sweep one and a half laps and expect the ball to stop at 100 g. Hold on one spot for 5 s and expect 0 g. Release 0.250 s after a press and expect 0 g and a free hand at 0.350 s. A tub of 40 g is refused as empty. Make 60 balls from one tub by rim, rim and middle and expect none to need more than three sweeps.

4. **Milestone 1, the view and the crosshair.** Take the dipper with E. After 0.200 s expect the eye 0.35 m left, 0.13 m forward and 1.54 m up, to 0.01 m, and a 56 degree lens. The dot stays at pixel (320, 180) and the player's body never covers the ice cream under it. During contact move the mouse 44 px sideways, then 44 px down. Expect 44 × 0.004 × 0.35 = 0.0616 rad and 44 × 0.0036 × 0.35 = 0.0554 rad. After release 44 px sideways gives 0.1760 rad. Press W in the middle of a sweep. The sweep ends, the ball remains, and body and view begin to move in the next step. Repeat with a forced fall and expect one fallen ball and one splat. At 66 g the ball's edge meets the bowl's rim in the recording.

5. **Milestone 1, placing and misses.** With a 66 g ball, click 24 mm from the cone axis and expect the ball placed. At 26 mm expect no change and the hand free 0.400 s after the press. Force the customer away 0.500 s after E on the finished cone. Expect the cone back in the holder and no sale. A third ball of another flavour is refused. Balls of 55, 56, 76 and 77 g read short, right, right and large.

6. **Milestone 2, a whole shift by hand.** Force a shift on 9 July from 19:00 to 24:00 with the cashier present and 12 customers at intervals of 30 s from 19:05. Use the driver to pass quiet time. Make customer 3 short at 50 g and add 16 g. Give customer 5 the wrong flavour, bin it and correct it. On customer 7 walk out to the dining floor for 90 s, inside the room. Expect 9 results of 100, 2 of 50 and 1 of 0, a mean of (900 + 100 + 0) ÷ 12 = 83.3. Paid time is 5 hours and gross pay is 5 × 1,795 = 8,975 cents. Force every tip draw to yes. Expect coins from the 9 clean customers only, and 9 × 50 = 450 cents to the player. In a second run leave by the shop door for 90 s and expect pay to stop for exactly that time.

7. **Milestone 2, allergies and rinsing.** Sweep peanut butter, then vanilla without rinsing, for an ordinary order. Expect a visible streak, no complaint and 100. Repeat with a forced peanut allergy. Expect a red band and a refusal at the hand over. Rinse, make a clean cone and expect 50. Repeat with a rinse first and expect 100. Force a milk allergy and an order for chocolate. The customer must choose again, and only mango and lemon can be offered.

8. **Milestone 2, lids and tubs.** Open one lid at 20:00. Expect ready at 7 min 59 s and soft at 8 min 0 s. Make a cone at once and expect the first drip after 45 s, against 180 s from a ready tub. Close the lid and expect ready after 4 min 0 s. Set strawberry to 40 g and carry in a full tub, which needs the dipper put down. Expect 4,500 g, frost, and half laps of 33.0 ± 2 g until 10 min 0 s after it went in, then 66.0 ± 2 g.

9. **Milestone 2, faults and saves.** Delay the sale reply by 5 s, then reload before it comes. Expect one sale, one cone and one result. Repeat with a refusal and expect the cone in the holder and no payment. Reload in the middle of a sweep and expect the last committed grams, no moving hand and the same ticket. Make every storage write fail and expect play to go on. Put −5 g, 5,000 g and three balls into three copies of the save. Each bad value is rejected without changing other tubs, and a later save is still written. Remove one site's mesh and expect that site closed and the game started. Restart the feature host twice and expect one provider. End the shift and expect “Order a treat” and Talk back.

10. **Milestone 3, heat and rain.** Print `rate()` for a dry evening at 40, 35, 27.988, 20, 12, 11.99, −2.3, −6 and −20 °C. Expect H of 2.397, 2.397, 1.593, 1.000, 0.627, 0.627, 0.179, 0.063 and 0.063, to 0.001, and rates 20 times those. At 20 °C expect 20 × 0.5 = 10 in rain and 20 × 0.2 = 4 in a storm. At 16:59 and 17:00 at 20 °C expect 8 and 14. Force the arrival draws to 0.33 and 0.34 at 20:00 and 20 °C. The chance is 20 ÷ 60 = 0.3333, so expect one arrival and then none.

11. **Milestone 3, the film crowd and the door.** Set `when` to 9 July 2026 at 22:59:50 Toronto, so that the film ends at 24.384 °C, and force an audience of 300 at `event-summer-concerts-and-movies.2026-07-09.hilltop.main`. Expect floor(300 × 0.24 × 1.2910) = 92 people chosen, none twice. The calendar's own `projected` must be 300. Follow the first person from Hilltop to the shop door through both trips, with the player within 100 m so that the body is drawn. Record the true time against 1,109 s. Then run the line alone with arrivals every 240 ÷ 92 = 2.609 s and `serve(14)`. Expect 14 people present at 39.1 s, 30 at 88.7 s, 46 served, 46 turned away and the last cone at 652.0 s, each time ± 1 s. The 14th stands outside at room (−3.33, 10.49). Record it from the street and the staff side. Nobody overlaps or vanishes, and every doorway stays clear.

12. **Milestone 3, cooler nights, rain and small crowds.** Repeat on 16 July at 16.776 °C and expect floor(300 × 0.24 × 0.8287) = 59 chosen. With arrivals every 240 ÷ 59 = 4.068 s expect 14 present at 69.2 s, 30 at 158.6 s, 46 served and 13 turned away. Run the film with the harness field `sky: Rain`, so that the calendar cancels it, and expect 0. Force 14 arrivals over 240 s and expect nobody outside. Force `serve(30)` with 92 arrivals and expect 34 served, 55 turned away and 3 who leave after 720 s. Close the shop at 23:10 and expect nobody to set out.

13. **Milestone 3, the cold day.** Work 15 January 2026 from 15:00 to 20:00, dry, with no arrivals. The curve gives −2.300 °C at 15:00. Expect a first rate of 8 × 0.1788 = 1.4 an hour. Stand still for the whole shift. Expect one offer to go home at 16:00, declined, and no second. Expect 0 assignments, no grade, 8,975 cents, and the same progress toward a raise before and after. Repeat and accept the offer. Expect one hour, 1,795 cents, and no absence. Repeat with one customer at 17:30 and expect one result. No prompt or countdown may ask the player to work.

14. **Milestone 4, every site.** Run the site script and quote its output. Expect 16 rows, 15 with OpenStreetMap IDs and D Spot, each open for work, without an interior, or not a scoop shop. At each site with an interior, serve one double and check that one standing place reaches 4 tubs and all the counter parts. Other rows offer no job. Register test versions of customer-demand and queues-and-waiting. Expect each fallback to stop within one step with nobody counted twice, and to return when the test version is removed. Repeat check 2 with touch input and expect the same grams ± 2.

15. **Milestones 1 and 4, detail and cost.** Use the setup view with a groove in vanilla, one double in the holder, a full jar and one ticket. From 6 m away capture `detail('full')` and `detail('reduced')` with everything else frozen. The mean difference must be at most 2 of 255 per channel, and at most 0.5 percent of pixels may differ by more than 24. Both limits are chosen. Against the room as measured before the build, expect at most 24 draw calls and 60,000 triangles more on the laptop, and 14 and 35,000 on the phone. In Milestone 4 repeat with 30 people in the line on the laptop and 16 on the phone, within the performance-budget scene limits.

## Out of scope

* Shop interiors, menus, kiosks and bubble tea belong to bubble-tea-and-dessert-interiors. Freezer hardware belongs to drink-coolers-and-freezers.
* Cups, sundaes, shakes, toppings, waffles and soft serve.
* Eating and melting after the hand over belong to eating-and-drinking-actions and food-and-drink-effects.
* Films, concerts and crowds in the park belong to event-summer-concerts-and-movies, event-crowd-behaviour and events-calendar.
* Wages, raises, dismissal and careers belong to work-shifts-and-pay and careers-and-promotion.
* New buildings in Uptown and Kitchener.
