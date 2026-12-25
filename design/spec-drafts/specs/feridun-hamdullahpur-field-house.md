# Feridun Hamdullahpur Field House

## Summary

The Field House is the indoor turf hall on the west side of the Columbia Icefield (CIF), just north of Warrior Field. The game already has its shell, its 100 by 50 m lines, six goals, white trusses, lobby and walk-through to CIF. It is empty at every hour, its divider nets never come down, and its high windows sit at different heights inside and outside.

This item keeps that hall and makes it work as a place. Daylight enters through windows that agree from both sides. Two nets lower to make three fields. Football practice, winter soccer, open recreation and intramurals occupy the turf at believable hours. The desk lends balls, the link to CIF stays open, and glass, padding, nets and lamps can be damaged one piece at a time.

## References

All pages were read on 24 December 2026. They were read as text, partly through a summarising reader. No photograph or footage was studied for this spec and nothing below was timed from video.

- [Athletics project page](https://athletics.uwaterloo.ca/sports/2017/11/28/field-house-project-updates.aspx?id=317): 65,000 square feet, north of Warrior Field, joined to the west side of CIF. It lists drop-in recreation, intramural soccer, ultimate, flag football and spikeball, clubs, varsity practice and community bookings.
- [Opening story, 17 September 2019](https://uwaterloo.ca/news/field-dreams-waterloo-unveils-cif-field-house): ground broken in January 2018, a $16.5 million building, and a field that divides into three areas.
- [Learning by Design entry](https://bydesign.secure-platform.com/a/gallery/rounds/37/details/1334): designed by WalterFedy, textured precast concrete, large windows across the top, light-diffusing glass on the south side and a high ceiling with few obstructions. It says the height allows for a future second-level running track, gallery and change rooms. That is a possibility in a plan, so none of the three is built here.
- [Advanced Glazings case study](https://advancedglazings.com/case-studies/university-of-waterloo-fieldhouse/): a 100 by 50 metre field, Solera daylight diffusers on the southeast elevation, none on the northwest, and three areas for use at the same time.
- [Booking prices](https://athletics.uwaterloo.ca/sports/2010/9/29/Facility_Booking_Pricing.aspx): the full field is given as 150 by 300 ft and one third as 90 by 150 ft. The winter season runs from 1 November to 30 April.
- [Field A on the member portal](https://warrior.uwaterloo.ca/Facility/GetFacility?facilityId=a2470745-a285-4531-98d2-f29f8d2fa289): open 6:00 to 23:59 Monday to Friday and 9:00 to 23:59 at weekends.
- [Open Rec Field House](https://warrior.uwaterloo.ca/Program/GetProgramDetails?courseId=c1fbdd40-7bae-48ef-a465-98b2197a28c9): members share the turf, keep to their own area and borrow soccer balls, footballs and frisbees for the day. Food such as sunflower seeds, gum and opaque drinks is banned.
- [Football Skills Camp](https://warrior.uwaterloo.ca/Program/GetProgramDetails?courseId=8a1f3d72-10a2-4c6b-97a3-a63e3a4fb50a&semesterId=8d65ce01-c250-491a-abc9-205952b6fabf): 28 February 2027 at the Field House, with practices from 9:00 to 11:30 and 14:00 to 16:15. It has position drills, 1 on 1, 2 on 2 and 7 on 7, without contact.
- [CIF accessibility page](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/columbia-icefield-cif): every entrance of the Field House is accessible, and washrooms are beside the Field House front desk.
- [Draper roll-up divider specification](https://sweets.construction.com/swts_content_files/1446/693679.pdf): solid vinyl below, mesh above, a 4 inch bottom batten, at least 6 inches of clearance at the ends, and a momentary key switch in full view of the curtain. This is a comparable product. The maker of the nets in this hall is unknown.
- [Renaming, June 2021](https://athletics.uwaterloo.ca/news/2021/6/9/FeridunHamdullahpur_FieldHouse.aspx): the source of the present name.

**Metres or yards.** The opening story says 100 by 50 yards, and the price page gives the same size in feet. The glazing maker and the comment on project drawings in `src/field-house.ts` say metres. The building is 65,000 × 0.092903 = 6,039 m², and the modelled footprint is 6,205 m². Either field would fit. Keep 100 by 50 m, because the wishlist, the drawings and the lines already in the game agree.

## Player experience

On a January evening the player walks up from Columbia Street in the dark. The strip along the top of the hall glows evenly, with no lamp or person visible through it. Lower down, a long row of clear panes shows moving players and white steel. The ground outside is 0.8 to 0.9 m below the hall floor and the sill hides the rest, so from the path the players are seen from about the knee up and the turf itself is not seen. The people seen from the path are the people met inside.

Through the yellow entrance the ceiling is low, then the hall opens to 15 m of clear height. Two black nets hang to the floor. A soccer match runs on each side and roundnet players use the middle. A ball struck into a net bulges it, drops and rolls back. A whistle echoes.

At 6:00 on a Tuesday the nets are up and football players run position drills across the whole turf. At 13:00 a dozen students kick balls about. After midnight the hall is dark except for a few lamps, and the doors are locked.

At the desk the player taps a card, borrows a ball and joins in, using the ordinary E prompt and left click. Nothing floats above the hall, no menu opens on entry, and leaving costs nothing. The visible faults to avoid are an empty hall at a busy hour, a net that appears fully lowered in one frame, a window that shows on one side of a wall only, and players who vanish at the glass.

## Behaviour and numbers

### Coordinates

Positions are room metres in the existing hall: x along the length, z towards the southeast, y up from the turf. World east is −641.090 + 0.8985x + 0.4390z and world south is −560.155 − 0.4390x + 0.8985z. This comes from the footprint in `public/assets/campus.json` and a room yaw of 0.45449. Floor height is 16.98 + 0.025 = 17.005 m. The playing area is centred at (−3.818, −2.486).

The two builders use different zero heights. `fieldHouseFacade` measures y from the building base at 16.98 m and `fieldHouse` measures it from the floor at 17.005 m, so room y = facade y − 0.025. Heights below are room heights unless they say facade. Always compare the two in world metres.

### What stays

Keep the turf, lines, footprint, trusses, wall padding, crests, gold mural, banner, lobby walls and two entrances. Keep the full-size goals at x = −3.818 ± 49.828 and the 7.291 m mouth already modelled. Keep `r.headroom` at 3.506 m in the lobby and 18.62 m over the turf. The entrances are at (31.471, 30.916) and (53.865, 17.343), each 2.85 m wide. Both lead into the lobby.

The truss columns are drawn today but have no collision: people and balls pass through them. Milestone 2 adds a collider for each column, 0.44 by 0.39 m. The exception is the column at (30.053, 25.527), which stands in the lobby doorway between x = 28.275 and 32.668. End that column on the doorway header at y 3.71, so the present route stays open.

### Windows

The exterior and interior builders give different openings for the same walls. Use the exterior opening on both sides, chosen because it fixes the outline people already see from Warrior Field.

|Opening|Outside now, facade y|Inside now, room y|Final|
|---|---|---|---|
|Northwest long wall and southwest end|6.396 to 10.750|8.426 to 12.756|Facade 6.398 to 10.738, room 6.373 to 10.713, world 23.378 to 27.718 on both sides|
|Southeast upper strip|57.53 m wide from x = −30.36 to 27.18, 16.815 to 19.01|83.38 m wide, 13.825 to 18.115|Outside unchanged. Inside the same 57.53 m, room 16.790 to the roof underside at 18.487|
|Setback strip above the lobby|21.381 m wide from x = 27.11 to 48.49, 16.799 to 19.01|Solid wall|Outside unchanged. Inside the same width, room 16.790 to 18.487|
|Southeast ground glazing|43.615 m wide, 0.838 to 3.734|Open to the hall|Unchanged, 27 panes|

- Today none of the high windows is an opening. Outside they are opaque coloured faces, and inside they are pale boxes in front of an unbroken wall. Cut the wall on both sides.
- Between facade y 14.17 and 16.815 the southeast wall has a pale solid panel. It stays solid.
- The high dark windows have no modelled bays, only thin joints every 7.894 m on the near facade. Give them 53 bays of 1.980 m on the northwest wall and 29 bays of 1.965 m on the southwest end, chosen to keep each under 2.0 m. The upper strip keeps its 33 bays of 1.743 m. The setback strip gets 12 bays of 1.782 m (chosen to match).
- Both southeast strips are diffusing. They pass 30 percent of outdoor light (chosen, because the case study gives no figure), spread evenly, and never show a shape through them. They cast no sharp sun patch on the turf.
- The northwest and southwest openings are clear, dark-tinted glass with 45 percent transmission (chosen to match the dark band outside). Sky and clouds can be seen through them. The large crest panel still covers the middle of the southwest opening.
- The ground glazing is 43.615 / 27 = 1.615 m per pane. It is clear in both directions and is one of the hall's view openings for level of detail. Its panes are now part of the facade's merged glass, which cannot lose one pane. Take them out of `fieldHouseFacade` for both the near and the far building, and draw them as 27 separate parts.
- **The hall is not drawn from far enough away.** `scan` in `src/interiors.ts` shows a room seen from outside only within its reach minus 3 m of the nearest door: 39 m on desktop and 29 m on a phone. Pose E below is about 65 m from the door, so today the glass would show an empty hall. Add FH to the `glazed` test there. The limits become 71 m and 57 m, so on a phone the hall appears later than on desktop. The room is also hidden while the player is inside another building that is not joined to it.

### Lamps

The 72 existing lamps hang in six rows of 12, with their faces at y = 14.428. Today they are boxes in one merged mesh, always lit, and the hall's light comes from the baked image `public/assets/lights/692358718_1.webp`. There is no switch and no light value for one lamp.

Register each lamp with `night-light-rendering`: call `register('feridun-hamdullahpur-field-house')` once, then `replace` and `patch` with one downward `rectangle` fixture per lamp and `gate:'owner'`. Its `dimmer` is the lamp state. Its `at(point, normal)` returns lux, which is the measure used here. Remove the old light boxes in the same commit, because that service also finds light boxes by itself and would count each lamp twice.

At 19,160 cd and a 40 m range, a script using the service's own formula gives an average of 500 lux on a 5 by 10 grid of the turf, from 335 to 601 lux, without shadows from the trusses. The baked image would add to this, so make a new one with the lamps off. The states are all chosen:

- **Session:** all 72 on, averaging 500 lux on the turf. This is bright enough to follow a small fast ball.
- **Open, unbooked:** all 72 at half output, 250 lux.
- **Closed:** six on, one in each row at x = 0.32, at 10 percent output. This state ends ten minutes before opening, when staff arrive, so the first players do not walk into a dark hall.

A change fades over 2.0 s. A jump of the clock sets the new state at once. In daylight, dim the lamps so that lamp and window light together meet the target, down to no less than 30 percent output. Read outdoor light from `time-of-day-lighting` and re-evaluate every 10 game seconds, chosen to avoid flicker under passing cloud. `time-of-day-lighting` gives sun and sky colours in renderer units, not lux. Use 20 lux per unit, the scale chosen by `night-light-rendering`, for this comparison. Use emissive panels and the fixtures above. Never create 72 shadow lights. The cost of 72 more fixtures has not been measured, so measure it before milestone 1 is finished.

Perception must still work in this light. `src/things/perception/scene.ts` reads indoor light from the baked image and returns 0 when that image is missing. Milestone 1 keeps an image present and makes the indoor reading use the fixture light, so that residents can see each other when the hall is lit.

### Divider nets

The black printed bundles stay at x = −20.490 and x = 12.854, from y 12.421 to 15.417. They become fixed valances. The net travels behind each one, so the raised hall looks as it does today.

- Each net runs from z = −29.0 to 23.0, a width of 52.0 m. This passes both side lines at z = −27.486 and 22.514. It leaves 1.09 m to the northwest column pads and about 2.33 m to the southeast columns, so a wheelchair can pass either end. The gaps are wider than Draper's 6 inch minimum because people walk through them.
- The lowest 2.44 m is solid black vinyl. Above it is black mesh with a 45 mm opening. Both are chosen: vinyl stops low balls, and mesh keeps the hall visible.
- Do not put the mesh in `room.barriers` or `room.sight`. Perception treats everything there as a wall: sight stops and sound loses 16 m of range. Only the vinyl goes in as an opaque layer. The mesh needs its own collider for people and balls that perception does not read.
- The batten is 0.10 m in diameter. Its underside moves between y = 12.417 and y = 0.050 at 0.127 m/s, equal to 25 ft per minute (chosen from the usual range for motorised dividers). Travel is 12.367 m and takes 12.367 / 0.127 = 97.4 s.
- A staff member stands at the switch on the southeast column beside that net and holds it for the whole movement. Letting go stops the batten within 0.10 s. No net moves without a visible or simulated staff member at its switch.
- If a person, goal or loose object over 0.5 m tall is under a lowering batten, stop 0.30 m above it. Resume 2.0 s after the space clears. If a ball is underneath, push it aside.
- A net has cloth motion only near a contact. A ball keeps 10 percent of its speed normal to the net and 60 percent along it. The bulge is at most 0.60 m and settles within 1.2 s. The ball receives the opposite impulse and drops. A walking person stops at the vinyl, and the vinyl moves up to 0.25 m away from them. A sprinting person loses all forward speed over 0.40 m and does not fall. These values are chosen to look like heavy hanging fabric.

### Field arrangements

|Name|Nets|Small goals|Use|
|---|---|---|---|
|full|Raised|Present positions, x = −3.818 ± 24.591|Football, full-field soccer, ultimate|
|thirds|Lowered|x = −3.818 ± 33.336, centred on the outer thirds|Two small soccer matches and one open middle field|

The southeast goal of the east third then covers x 27.10 to 31.93 and z 22.21 to 23.49, just inside the lobby doorway. People go round it through (30.469, 24.8), (25.8, 24.8) and (25.8, 20), with about 1.3 m to the goal. Routes must be recalculated when the goals move.

Each third is about 33.3 by 50 m. The four small goals move 33.336 − 24.591 = 8.745 m. Two staff push one goal at 0.8 m/s (chosen, a careful walking pace), taking 10.9 s. The goal's posts and net move with its collision. Allow ten minutes between arrangements: nets, then goals, with the turf empty. If the player is away, apply the finished arrangement when the changeover period has ended. If the player arrives midway, work out the batten height and goal positions from elapsed time and continue from there.

### Weekly use

`warriors-athletics-schedule` decides the sessions once it exists. It has no spec at the time of writing. `events-calendar` already holds varsity fixtures, and the rows read for this spec name no Field House venue. Until the schedule exists this item uses the fixed table below in Toronto time, entered with `registerSchedule` on `game-clock`, which already handles weekly rules, dated replacements and clock changes. Opening hours come from the portal. Session times are chosen, because the public pages say to check a changing schedule.

|Days|Time|Session|Arrangement|People on the turf|
|---|---|---|---|---|
|Tue, Thu|6:00 to 7:50|Football practice, 5 January to 31 March|full|28 players, 3 coaches|
|Mon to Fri|11:30 to 14:00|Open recreation|full|12|
|Mon, Wed, Fri|16:00 to 17:50|Varsity soccer, 1 November to 30 April|full|22 players, 2 coaches|
|Mon to Thu|19:00 to 22:50|Intramurals|thirds|38|
|Sat, Sun|10:00 to 16:00|Community soccer, 1 November to 30 April|thirds|24 players, 2 coaches|
|Sun 28 February 2027|9:00 to 11:30, 14:00 to 16:15|Football Skills Camp, replacing community soccer|full|28 players, 3 coaches|

- Intramural nights have two soccer matches, each with 12 players, 2 substitutes and 1 official, or 30 people. The middle has two roundnet games of four, or 8 people. The total is 38. Matches start on the hour and last 40 minutes under the `soccer-small` rules in `sports-rules`. On Wednesday the outer thirds hold flag football under `flag-football`, five a side with 2 substitutes and 1 official, so the total falls to 2 × 13 + 8 = 34.
- From 1 May to 31 August, skip football and varsity soccer and halve open recreation to 6. From 20 December to 3 January, run open recreation only.
- People arrive over the 10 minutes before a session, enter through a real entrance, stop at the desk and walk round the lines. They leave over the 10 minutes after it. Nobody appears on the turf inside a player's view.
- Between sessions while the hall is open, 0 to 4 residents stretch or kick a ball. Choose the number with a seed made from the date and hour.
- Football practice rotates every 12 minutes: position drills, 1 on 1, 2 on 2, 7 on 7. No tackle reaches the ground. Coaches stand clear of lanes and use a whistle.
- Open recreation uses separate patches at least 8 m apart. When a ball crosses into another patch, someone there passes it back.

Every participant is a resident with an identity, schedule and home. `resident-model` has no query for free students today. Milestone 3 keeps its own roster of resident IDs and checks each one with `current(id)`. It books each person with `commit`, using an `assignment` change that holds `provider`, `key`, `start`, `end`, `primary`, `duty` and `place`. The provider must be the producer that commits it, and an overlapping primary assignment is refused. Read the revision again before each commit, because an old one returns `stale`. If too few are free, run with fewer people. A small match needs four a side. Below that, the players kick about without a match.

**Bodies.** Only people in `crowd.selected` get a full body and can be talked to, and each needs a numeric city ID. `Crowd.find` picks at most 43 on desktop and 26 on a phone, less the people reserved for homes. It refreshes about every 0.23 s and copies each row. Room patrons stand still and are considered only within 68 m from inside or 23 m from outside, so they cannot be the players here. Milestone 3 therefore needs three things:

- An optional hook, `crowd.guests`, that returns extra residents before the list is ranked and cut. `personal-records` proposes the same hook. It does not exist today, so whichever item is built first adds it.
- An alias from each roster resident to one fixed number, made with `residents.alias(number, id)`.
- A position update every frame for guests who are in the list, because the copied rows would otherwise move only when the list refreshes.

On intramural nights 38 people and two desk staff already use 40 of the 43 places. People past the limit go to `crowd.detailResidents`, which draws reduced bodies. They stay in the session record but cannot be talked to until they move up the list. On a phone this is normal for at least 14 of the 40.

### Playing

The player can join open recreation by using a ball on a free patch. They can join a match through `sports-rules` when a side has room. Football practice and booked soccer are closed to the player unless their roster includes them. A coach says "We've got the turf until ten to eight" once, then the players work round the intruder.

`sports-rules` and `sports-equipment-physics` have specs but no code today, and the game has no practice ball that a player can borrow. Until they exist, milestone 2 makes its own plain soccer ball with `physics-and-ragdoll`, and people kick about without a score.

Balls use the turf values of the `sports-equipment-physics` spec: rebound multiplied by 0.63, friction 0.80 and rolling resistance 12 rad/s². Truss undersides are at 15.1 m. Ignoring drag, a ball leaving at 1.0 m height needs √(2 × 9.81 × 14.1) = 16.6 m/s of upward speed to hit one, so a hard punt can. It rebounds from steel, and play goes on. The trusses have no collision today, so milestone 2 also adds one collider along each lower chord.

### Desk, lobby and link

- The present desk at (51.085, 24.373) already has one standing resident at every hour, placed by the last argument of the `desk` call. Keep that person during opening hours, remove them when the hall is closed, and add a second from 18:30 to 23:00 on intramural nights (chosen for the busier entry).
- The front of the desk faces the turf wall, towards −x. The public strip is between that wall at x = 48.55 and the desk front at about x = 50.6.
- A card reader sits on that public side of the desk at 0.95 m height (chosen to be reachable from a wheelchair). The game already has a card tap at the PAC desk, in `src/things/door-handling/admission.ts`: the prompt says "Tap card", the player holds out the card model `city.life.watcard`, and contact comes 0.35 s after the tap begins. Use the same prompt, reach and card here. That code offers only the PAC desk's two pads, so milestone 4 extends it to a third pad without a gate. A valid card gives one short tone and a green light within 0.2 s of contact. Until `watcard` exists, the player's own card is always valid, as it is at PAC.
- There is no gate in the hall model, so none is added. Someone walking in without tapping hears "Could you tap in, please?" once when 3 m past the desk. Staff may refuse a loan or a place in a match. They do not grab, chase or call police for a missed tap.
- E at the desk offers a soccer ball, football or frisbee. The stock is 8, 4 and 4 (chosen to cover open recreation). Each is a real object owned by Athletics, with the player as borrower. Only one can be on loan at a time. Return it at the desk by closing time. There is no pop-up if it goes home. `inventory-and-ownership` has a `loan` change that stores the borrower, uses, lender and end time in minutes, but it has no ball or frisbee among its built-in kinds and no late state. Milestone 4 supplies the three definitions, reads the end time itself and has the desk refuse another loan until the late one is back.
- The reader and desk prompts are offers from a provider registered with `interaction-arbitration`, slot `interact`, each with a point, reach and clear path. Prompts and speech use keys added to the localized text tables.
- A cork board from the corridor kit hangs on the lobby wall centred at (36.6, 26.2), facing the entrance passage. That kit has a spec but no code today, so the plain board from this item is the normal case for now. It has a paper list of the day's sessions. Change the list at 6:00.
- Both grey sofas, the drinks machine and the plant remain. The hall has four fixed people today: one on a sofa (slot 0), the desk resident (slot 1) and two who stand and talk (slots 2 and 3). A resident's identity depends on the building, level and slot, so remove only slots 2 and 3, which leaves the other two unchanged. Residents who are waiting for a session take their place. Outside opening hours nobody is in the lobby.
- The opening to CIF stays 4.178 m wide, at the same floor height, without a door or loading pause. During opening hours people walk through it from CIF. Voices, light and thrown balls pass through too.
- The accessibility page puts washrooms beside the front desk. The small FH lobby has no enclosed space for them, so their rooms belong to `columbia-icefield` on its side of the opening. This item adds a washroom direction sign at the desk only when that item supplies a reachable washroom. No false door is drawn.

### Hours and access

No opening-hours rule for this building was found in the code, so treat both entrances as open at every hour today. Milestone 4 adds the rule. A door leaf already owned by `exterior-door-family` is locked with `schedule(key, locked)`. Any other leaf uses `access` in `src/things/door-handling/district.ts`. That method has no caller today and holds one rule for the whole city, so a second caller replaces the first. Milestone 4 therefore adds a small combined rule that passes on every key that is not ours. The builder must first list the leaf keys at both entrances and say which owner each has.

Both entrances, the southeast one and the one at (53.865, 17.343), open at 6:00 on weekdays and 9:00 at weekends and close to newcomers at 23:59. Staff and people booked for the first session may enter ten minutes before opening. At 23:45 staff announce closing. From 23:59 lamps fade to the closed state once the last resident on the turf has left. A player who stays does not keep them on. The exit side always opens for someone inside. After ten minutes staff ask the player to leave. If they stay, staff ask once more ten minutes later and do nothing else, because the game has no trespass owner today. CIF uses its own hours, so its side of the opening gets a rolling grille only if `columbia-icefield` supplies one. Until then the opening stays passable at night, and staff treat someone who comes through it like someone who stayed.

### Damage

Register separate parts with `damage-model`. Each begins at 100 condition points. A registration needs `key`, `owner`, `kind`, `profile` and `source`. Use the exact profile names below: an unknown name becomes masonry with only a console warning. The numbers are resistances, so condition loss is dose ÷ resistance, rounded down.

|Part|Count|`kind` and `profile`|
|---|---|---|
|Ground glazing|27 panes|`glass`, `laminated`, 0.4|
|Both upper southeast strips|33 + 12 = 45 panels|`glass`, `laminated`, 0.4|
|High dark windows|53 + 29 = 82 bays|`glass`, `laminated`, 0.4|
|Lamps|72 faces and 72 cases|`glass`, `glass`, 0.2 and `fixture`, `metal`, 2|
|Divider nets|2 nets of 13 panels, each 4.0 m wide|`furniture`, `upholstery`, 0.5|
|Wall padding|One part per 2.4 m|`furniture`, `upholstery`, 0.5|
|Goals|6 frames and 6 nets|`fixture`, `metal`, 2 and `furniture`, `upholstery`, 0.5|
|Concrete, trusses and columns|One part per bay|`wall`, `masonry` or `steel`, 4|

A 0.430 kg soccer ball at 25 m/s gives floor(25 × √(0.430 / 60)) = 2 damage points. Laminated glass loses floor(2 × 2.5) = 5 condition points. The pane shows a scuff and keeps its shape. Twenty such hits on one pane break it. The ball rebounds from intact glass in all cases. A broken pane opens its own 1.615 m bay, lets weather and sound through, and leaves its mullions standing.

A torn net panel lets balls through its hole. A broken lamp goes dark and drops only its face. Column damage never collapses the hall in this item. Repairs use the damage model's repair jobs overnight, one part at a time, and a covered pane is boarded until repaired. A job does not move forward by itself. This item calls `beginRepair`, then `advanceRepair` for covered and working, then `finishRepair`, with `authorizedBy` equal to the part's owner. A part at 0 also needs `replacement` and `clear`. Use the part's present revision each time.

### Sound

Use the shared audio system with a hall decay of 3.0 s and a lobby decay of 0.6 s, both chosen from their sizes and hard surfaces. Its indoor default is 0.9 s, and it accepts 0.05 to 5 s. Whistles, kicks, voices and the net motor are positioned sounds. Ventilation is a steady quiet bed while the hall is open and drops by 6 dB when closed. The ground glass reduces hall sound outside by 28 dB (chosen for laminated glass). A broken pane removes that reduction for its opening only. Voice lines have English subtitles and use the localized text system.

## States and edge cases

- **Schedule missing or late.** Use the fixed table. Do not list `warriors-athletics-schedule` in `requires` until it is in the feature catalogue: a missing ID there stops every feature and the map, not only this one. The schedule must hand itself to this service when it starts. When the real schedule becomes ready, finish the present session and change at the next boundary.
- **A session is cancelled.** People already present may finish a kickabout. The printed list gets a handwritten line through the session.
- **Net stopped by an obstacle at changeover.** The match on that side waits. After five minutes staff cancel thirds, raise both nets and run one match on the open turf.
- **Power failure.** No city power service exists today, so this item keeps its own `power(on)` state, which a later service can call. Nets stop. Lamps go out, except six emergency lamps at 10 percent. Exit signs stay lit. People leave and no new session starts.
- **Player in a goal while it must move.** Staff wait up to 60 s, then leave that goal and start late. They never push it through the player.
- **Player borrows a ball and saves.** Restore the same ball ID, owner, borrower and due time.
- **Clock jump.** Recompute the session, net height, goals, lamps and people once. Do not replay whistles or arrivals.
- **Clock pinned for tests.** People and nets follow simulation time. The session does not change. The capture harness always pins the clock to the minute in the case's `when`.
- **Ball leaves through the lobby or CIF opening.** It stays the same object. A resident returns it within 90 s if it is reachable, otherwise the desk stock is one lower until the next day.
- **Fight, gunfire or fire.** The owners of those reactions take control of the residents. The session ends, exits stay open and its people do not return that day.
- **Touch and slow computers.** Session, net and ball rules stay the same. Drawing costs may use matching reduced detail.
- **Asset failure.** An error thrown while this feature starts stops every feature and the map. Catch a failed GLB inside `setup`, keep the present room geometry and collision, leave the nets raised, report the failed asset once and let the player walk through. An error thrown later in `update` stops only this feature and those that need it, so its cleanup must put back the plain hall.
- **Slow or failing listener.** Call each `subscribe` listener inside its own error guard and after the change is stored, so that one listener cannot stop a net or a loan.
- **Vehicle at the glazing.** A 1,500 kg car at 10 m/s gives 10 × √(1500 / 60) = 50 damage points and breaks a pane. The mullion and precast base remain solid. The car receives the opposite impulse through ordinary physics.

## Interfaces

### Files

Create `src/things/feridun-hamdullahpur-field-house/` with `thing.ts`, `windows.ts`, `nets.ts`, `sessions.ts`, `desk.ts` and `damage.ts`. Put the Blender script and tests in `tools/things/feridun-hamdullahpur-field-house/` and exported GLB files in `public/assets/things/feridun-hamdullahpur-field-house/`.

### Existing code

- `src/field-house.ts` keeps `fieldHouseFacade` and `fieldHouse`. Both callers, `src/buildings.ts` and `src/interiors.ts`, keep their calls.
- In `fieldHouse`, replace the interior window boxes and lamp faces with addressable parts. Replace the four small calls to `net` with movable goals. Turn the divider bundles into valances. Delete the two fixed `r.patron('talk', ...)` calls in milestone 4, when waiting residents replace them. Remove each old mesh and collider in the commit that adds its replacement.
- `src/buildings.ts` draws the near and far facade. Both need the openings and the separate ground panes.
- `src/interiors.ts` holds the `glazed` test that decides how far away the hall is drawn. Add `FH`.
- `src/crowd.ts` gets the optional `guests` hook if `personal-records` has not added it.
- `src/things/perception/scene.ts` needs the indoor light change under Lamps.
- Change the last argument of the present `desk` call only when milestone 4 takes over the desk resident.
- The feature catalogue finds `thing.ts` by its folder, so no list needs an edit. The default export needs a literal `id` equal to the folder name and a `setup`. Add text keys to `src/things/localized-text-system/messages.ts`.
- Keep the zone names `Field House lobby` and `Field House turf`.
- Keep the join in `src/layout.ts`, the zone `Field House link` and the hanging signs in `src/icefield.ts`.
- Keep the poster titles made by `tools/warriors.mjs`: `Field House gold`, `Field House banner` and the crests.
- No map data changes, so `tools/map.mjs` and `tools/west-icefield.mjs` need no change. Rebuild any derived interior or preview cache that includes FH.
- `tests/playing.test.mjs` and `tests/west-icefield.test.mjs` must still pass. The walking route through the hall uses points up to x = 22.693, z = 6.28 with the nets raised. In the thirds arrangement the old point (30.452, 22.316) is inside a moved goal. Add a second route for the lowered nets: (30.469, 27.825), (30.469, 24.8), (25.8, 24.8), (25.8, 20), (22.693, 6.28).

### Service

```ts
type Arrangement='full'|'thirds'
interface FieldHouse {
  session(at:number):{id:string,kind:string,arrangement:Arrangement,starts:number,ends:number,people:string[]}|null
  fields():{id:'whole'|'west'|'middle'|'east',centre:[number,number],size:[number,number],free:boolean}[]
  net(index:0|1):{batten:number,moving:-1|0|1,blockedBy:string|null}
  arrange(owner:string,arrangement:Arrangement,readyBy:number):'accepted'|'busy'|'closed'|'invalid'
  borrow(person:string,kind:'soccer'|'football'|'frisbee'):{status:'lent'|'none'|'refused',object?:string}
  giveBack(person:string,object:string):'returned'|'not-borrowed'
  power(on:boolean):void
  subscribe(fn:(e:{type:'session'|'arrangement'|'loan'|'power',revision:number})=>void):()=>void
}
```

None of this exists today. `arrange` and `net` arrive in milestone 2, `people` is filled in milestone 3, and `borrow` and `giveBack` arrive in milestone 4. A milestone does not publish a method that does nothing. `arrange` returns `invalid` for an unknown name, and `borrow` returns `refused` for an unknown kind or person. Both print one warning, so a mistake is not silent. `at` must be a finite number, or `session` throws a `RangeError`.

Times are integer UTC milliseconds. Distances are metres in the hall. Repeating a call with the same result makes no second object or movement. Every subscription returns a cleanup function that can be called twice.

### Dependencies and fallbacks

The first group has code today. List each in `requires` from the milestone that first uses it, because `ctx.get` throws for an ID that is not listed. If one of them fails at startup, the whole game stops, so these rows have no separate fallback.

|Dependency in `requires`|Use|
|---|---|
|game-clock|`registerSchedule` for the weekly table and opening hours|
|save-state|The record described below, through the feature's own `ctx.saved` data|
|night-light-rendering, time-of-day-lighting|72 lamp fixtures, lux readings and daylight|
|perception|Indoor light and the vinyl part of the nets|
|physics-and-ragdoll|Balls, nets and pushed goals|
|interaction-arbitration, localized-text-system|Prompts and spoken lines|
|resident-model, navigation|People and routes|
|inventory-and-ownership|Ball loans|
|door-handling, exterior-door-family|Opening hours at both entrances, and the card tap|
|audio-system|Whistles, kicks, voices and the net motor|
|damage-model|`registerPart` and `subscribe` for the parts above|
|level-of-detail|`registerPart` and `registerOpening`. An opening is identified by `host`, and a second one with the same host is an error, so use 27 hosts or one polygon for the ground row. An opening is required within 60 m and prepared within 74 m. Each part needs a level 0|
|campus-building-registry|Identity, name, code FH, entrances and the CIF neighbour|
|room-plates|`attachFloor` with door frames, clearances and exclusions|

`capture-harness` is used only by the tests. Import `registerCapture` from it, as described under Acceptance checks.

The second group has no code today. Never put one in `requires` until it is in the catalogue.

|Dependency not built yet|State today|Until it exists|
|---|---|---|
|academic-corridor-kit|Spec only|A plain cork board of 1.8 by 1.2 m from this item's GLB|
|sports-rules, sports-equipment-physics|Spec only|A kickabout with no score, using this item's own plain ball|
|warriors-athletics-schedule|No spec or code|The weekly table|
|watcard|No spec or feature. The card model and the PAC tap exist|The player's card is always valid|
|columbia-icefield|No spec or feature. The CIF interior itself is in the game|No grille and no washroom sign|

If the registry has no FH record, use `b.ref` FH and the two present entrances. If no resident is free, the turf stays empty: never draw anonymous copies. Room plates show only numbers that the campus room registry confirms. The public pages give none for this building.

`columbia-icefield`, `sport-intramurals`, `sport-ultimate-frisbee`, `warrior-field` and `watcard` can use this service or the opening. None is required.

Save version 1 is defined in milestone 2 and holds the current arrangement, elapsed movement and goal positions. Milestone 4 raises it to version 2 with a declared migration from 1, and adds stock and the player's last tap. It is limited to 4 KB (chosen). Balls and loans are saved by `inventory-and-ownership`, and damage by `damage-model`, so do not store them twice. Sessions and lamp states are worked out from the clock.

`save-state` never overwrites a record that is newer, corrupt or has no migration. It prints one warning, gives this feature no saved data and ignores its later writes for that session. This feature then starts with the arrangement for the present hour. Loans are unaffected, because the inventory holds them.

## Coverage

There is one Field House, map block 692358718. This item covers its whole footprint: all eight exterior edges, the turf, both nets, six goals, 72 lamps, lobby, desk and its half of the CIF opening. It covers each hour of the week, both sides of the winter season, the camp day and the December break.

It adds no second hall and no copies elsewhere. Budd Park, RIM Park and Laurier have different field houses with their own owners. Washrooms, gyms, the arena and the equipment desk inside CIF belong to `columbia-icefield`.

The last milestone includes an inventory script. It must list 27 ground panes, 45 upper panels, 82 dark bays, 72 lamps, 2 nets, 26 net panels, 6 goals, 2 entrances and 1 link, each with an owner, collision, detail record and damage part where required.

## Art direction

The hall is plain and large: pale precast walls, black padding, white steel, bright green turf and yellow lines. Let the crests and gold wing carry the school colours. Do not add banners, sponsor boards, a scoreboard or a track.

- **Turf:** short fibres with sand and black rubber visible close up, faint seams every 4.57 m (15 ft, chosen as a common roll width), slight wear in goal mouths and along the entrance route. No large repeated stains.
- **Nets:** heavy black fabric with vertical folds near the ends, a straight weighted hem and visible belts. Mesh keeps its average darkness at distance without shimmer.
- **Diffusing strip:** soft white by day and warm white from outside at night, with thin metal joints. It is never a uniform glowing rectangle: brightness falls by about 15 percent towards both ends (chosen).
- **Clear glass:** mild reflections and real depth. Do not paint people on it.
- **People:** training clothes, turf shoes, coloured pinnies for match sides and different body sizes. Football players wear helmets and light practice gear.
- **Desk:** a monitor, card reader, small ball rack and sign-out sheet. Keep the counter otherwise clear.

Model the net sections, hems, belts, switch, lamp, movable goal, ball rack and reader in one Blender script and export GLB. The script runs on Ralph, an Apple silicon Mac mini. Use materials from the shared library.

The new static parts may use at most 90,000 triangles at full detail, 14 added draw calls and 24 MB of texture memory. These limits are chosen to keep the hall small within the shared 1,500 call and 5,000,000 triangle frame limit. Nothing has been measured. Before starting milestone 1, measure the present calls, triangles and texture memory at poses A and E. The 27 panes, 45 panels, 82 bays, 72 lamps and 26 net panels fit in 14 calls only if parts that share a material are drawn together, with a separate state for each part. Residents are counted by their own system.

## Milestones

```json
[
  {"title":"Windows and lamps agree inside and outside","goal":"Align all high windows on both sides, draw the hall from farther away, add diffused daylight, and light the 72 lamps from the times in the weekly table."},
  {"title":"Nets and goals divide the turf into three fields","goal":"Lower and raise both nets at the table's times with one real staff member at the switch, move the small goals, add the plain ball and the missing collision, and save the arrangement."},
  {"title":"Practice, soccer and intramurals fill the hall","goal":"Run the weekly sessions with real residents who arrive, play in the right arrangement and leave, using the schedule when it exists."},
  {"title":"The desk, lobby and Icefield link are in use","goal":"Add tapping in, ball loans and their saving, the daily list, waiting residents, room plates where confirmed, opening hours with locks, and continuous movement to CIF."},
  {"title":"Damage, sound and detail cover the whole building","goal":"Register every breakable part and view opening, finish sound and repairs, and pass the inventory, image and performance checks."}
]
```

- Milestone 1 delivers the weekly table as data with `session(at)`, so the lamps change in ordinary play before any player appears. It also delivers this item's capture adapter.
- Milestone 2 needs one resident at the switch, so it also adds the `crowd.guests` hook, if it is not there yet, and one roster entry. The nets then move every Monday to Thursday evening in ordinary play.
- Milestone 3 adds the rest of the roster, and milestone 4 adds inventory definitions for the three loan objects.

## Acceptance checks

**Shared setup.** Use the `capture-harness` in Chrome with Metal on Ralph at 1,440 × 900, scale 1. Each check is a case with `sky` Clear and `seed` 1. The default `when` is `2026-10-06T13:00:00-04:00`, a Tuesday. The winter evening is `2027-01-26T19:30:00-05:00`, also a Tuesday. Wait for `walk.things.ready` as well as the harness's own checks.

The harness keeps the game clock pinned to `when`, so ticks alone never change the session. Milestone 1 adds this item's adapter in `thing.ts` with `registerCapture('feridun-hamdullahpur-field-house', ...)`. Its `prepare` takes the fixtures named below, such as `unpin`, `arrange` and `launch`. **Unpinned** means that `prepare` called `bridge(ctx.city).api.unpin()`, after which the clock runs at real speed, 60 ticks per second. The harness stops at 216,000 ticks, which is one hour. It replaces `performance.now`, so check 16 measures frame time outside it.

Every harness camera has a 56 degree view. Normal views use the player's camera, and wide views use a fixed camera that does not steer the player. Pose values are world east, south and yaw for `walk.go`, with pitch 0.10.

|Pose|Room position|World position and yaw|
|---|---|---|
|A, turf|(−3.818, 20)|−635.74, −540.51, 0.454|
|B, facing the east net|(6.854, −2.4)|−635.99, −565.32, −1.116|
|C, desk|(49.5, 24.4)|−585.90, −559.96, −1.116|
|D, outside glazing|(−3.8, 32)|−630.46, −529.74, 0.454|
|E, far outside|(−3.8, 86)|−606.75, −481.22, 0.454|
|F, entrance|(30.47, 40)|−596.15, −537.59, 0.454|

The wide camera W stands at room (45, 9, −22), world (−610.32, 26.005, −599.68), and looks at room (−20, 1, 0).

1. Milestone 1, normal view. At pose A at the default clock, look up at the northwest wall. The dark windows run from world height 23.378 to 27.718, with sky behind them. In a script, take the four corners of one bay from both builders in world metres. Each pair must agree within 0.01 m. Repeat for the ends of the 57.53 m southeast strip and the 21.381 m setback strip, and for one bay of the southwest end. Today this fails, because the openings differ by about 2 m.
2. Milestone 1, wide view. From W, capture 13:00 and then 19:30 on the winter evening. All 72 lamps are lit in the second image. Read `at(point, normal)` from `night-light-rendering` with the normal pointing up, on a 5 by 10 grid of turf points. The average is 500 lux within 10 percent. By day no sharp-edged sun patch crosses the turf from the diffusing strip. Its brightness varies smoothly.
3. Milestone 1, edge case. At pose A with `when` `2027-01-26T00:30:00-05:00`, the lamp records show exactly six lamps at 10 percent. Run a second case from 05:49, unpinned. The fade to half output starts at 60 s and ends 2.0 s later, within 0.1 s, with no flash. Run a third case from 05:59, unpinned. The fade to the session state starts at 60 s and also takes 2.0 s.
4. Milestone 2, normal view. At pose B, the adapter calls `arrange` for thirds. The clock may stay pinned, because nets follow simulation time. Start timing when the batten first moves. After 30 s its underside is at 12.417 − 30 × 0.127 = 8.607 m within 0.03 m. It reaches 0.050 m at 97.4 s within 0.5 s. The staff member added in this milestone holds the switch throughout. Release the switch at 50 s in a second run and require a stop within 0.10 s.
5. Milestone 2, wide view. From W, start one full change to thirds with the adapter's `arrange` fixture and take a frame every 10 s. Each small goal moves 8.745 m along the line in 10.9 s within 0.5 s. No goal passes through a net or a person. Final goal centres are at x = 29.518 and x = −37.154 within 0.02 m.
6. Milestone 2, edge case. With the east net down, launch this item's soccer ball from room (6.854, 1.5, −2.4) at 15 m/s towards +x with no air drag or gravity. The adapter's `launch` fixture, built in this milestone, turns both off for that ball only. The ball's front travels 6.0 − 0.110 = 5.89 m and meets the net plane at 5.89 / 15 = 0.393 s, within one step. Its return speed is no more than 1.5 m/s and the bulge is at most 0.60 m. Then stand under a lowering batten at 1.8 m body height. It stops at 2.10 m within 0.05 m, and resumes 2.0 s after the player steps away.
7. Milestone 3, normal view. At pose A on the winter evening, count the people on the turf from the session record and from `crowd.selected` plus `crowd.detailResidents`. The record has 2 × 15 + 2 × 4 = 38 people, all with different resident IDs. Each is in one of the two lists, and at most 43 are in `crowd.selected` on desktop. Talk to one player in `crowd.selected`, and the conversation opens. Passes occur and no player crosses a net. If `sports-rules` has code by then, both matches use `soccer-small` and the match clock advances. Until then require a kickabout without a score.
8. Milestone 3, wide view. From W, start at `2027-01-26T05:50:00-05:00`, unpinned, and record 36 minutes, which is 129,600 ticks. Football players arrive through an entrance, and none appears on the turf in view. By 6:05 there are 31 people and both nets are raised. The drill changes at 6:12 and 6:24. Then call `session(at)` for the start, middle and last minute of every row of the weekly table, without rendering, and require the listed arrangement and count.
9. Milestone 3, edge case. With no schedule handed over, start at `2026-10-06T13:55:00-04:00`, unpinned, with a fixture roster of five free residents. Five people play open recreation and no copies are made. The adapter then hands over a test schedule with a different session from 13:57. The present session continues to 14:00, and the change takes effect there. Withdraw the test schedule, and the fixed table returns at the next boundary. Never remove a service listed in `requires` for this check, because that stops the game.
10. Milestone 4, normal view. At pose C at the default clock, press E at the reader. Contact comes 0.35 s after the tap begins, and tone and light occur within 0.2 s of contact. Borrow a soccer ball. Stock falls from 8 to 7, and the player holds one object owned by Athletics, with the player as borrower. Reload the page in an ordinary `?qa` session, because a harness case cannot reload. The object ID and due time are unchanged. Return it, and stock is 8. This needs the three definitions from this milestone. None exists today.
11. Milestone 4, wide view. Place the recording camera at room (55, 2.6, 30), looking at (55, 1.2, 18). Walk the existing test route from the turf through (54.883, 27.813) and (54.835, 20.17) into CIF and back with the nets raised. Repeat with the nets lowered, using the second route listed under Existing code to go round the moved goal. There is no loading pause and the floor step is below 0.005 m. A ball rolled through the opening keeps its ID and speed.
12. Milestone 4, edge case. Start inside the lobby at `2026-10-06T23:44:00-04:00`, unpinned, and stay for 37 minutes. Staff speak at 23:45, at 00:09 and at 00:19, and do nothing else. In a second case at 00:05, both entrances open for someone leaving every time, and neither lets in a newcomer from outside, at pose F or at the entrance at (53.865, 17.343). In a third case at 13:00, walk past the desk without tapping. One spoken request is heard and nobody touches the player.
13. Milestone 5, normal view. At pose D, strike one pane with a 0.430 kg ball at 25 m/s. Condition goes from 100 to 95. After the twentieth hit it is 0 and only that bay opens. Its neighbours remain at 100. Hall sound rises at the opening. Reload an ordinary `?qa` page and see the same broken pane, restored from the `damage-model` save.
14. Milestone 5, wide view. On the winter evening, use fixed level cameras at world height 20.005, 3.0 m above the hall floor, at five equally spaced points from E (−606.75, −481.22) to D (−630.46, −529.74). Capture full detail and the selected reduced detail with the same resident poses. The two images have identical coverage and differ by no more than 1 of 255 in any channel at any pixel. Players and nets are visible through the glass at every point, and turf from about 22.5 m inside the glass at E and 2.2 m at D. At eye height the turf is hidden, so do not require it there. This depends on the milestone 1 `glazed` change, and it is a desktop check: a phone shows the hall only within 57 m of a door.
15. Milestone 5, edge case and coverage. Run the inventory script and require every count in Coverage. Call `power(false)` while a net is at 6 m. It holds its height, and six emergency lamps remain. Call `power(true)` and finish the move. In separate page loads, store a save record with version 99, then block one GLB. After each, the hall is walkable and exactly one warning about it comes from the game. The version 99 record is unchanged after play. Last, use `skip` on `game-clock` to jump 90 minutes. Session, nets, goals and lamps match the new time at once, with no warning and no replayed whistle.
16. Milestone 5, performance. Outside the harness, pin the winter evening with `walk.clockQA.pin`. At pose A and pose E, record 120 frame intervals three times with this item on, then with its added parts off. The added cost stays within 14 calls, 90,000 triangles and 24 MB of textures. The median added frame time is at most 1.0 ms (chosen). The whole frame stays within the limits of `performance-budget`: 20 ms at the 95th percentile, 1,500 calls and 5,000,000 triangles on desktop, or 35 ms, 1,200 calls and 4,000,000 triangles on a phone.
17. Milestone 5, regression. Run `tests/playing.test.mjs`, `tests/west-icefield.test.mjs` and the new test with lowered nets. All pass.

None of these checks has been run. Positions and expected values were worked out from the code and map data.

## Out of scope

- A second-level track, viewing gallery and change rooms, which appear in the source only as future possibilities.
- CIF rooms, washrooms, arena, gyms and equipment desk.
- Match rules, league tables, varsity rosters and ball physics.
- The WatCard itself, membership prices, paid hall booking and insurance.
- Warrior Field, its crowds and its outdoor practices.
- Structural collapse of the hall.
