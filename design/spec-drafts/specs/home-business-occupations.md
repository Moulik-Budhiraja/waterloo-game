# Home businesses: home daycares, tutors and in-home services

## Summary

A small share of homes in Waterloo and Kitchener have a business inside them. Twelve kinds see clients at home, from music teachers, tutors and hairdressers to pet groomers and home daycares. Most have one small sign on the wall beside the front door. Each has a real room set up for its clients, with opening hours and appointments that follow the game clock. More homes hold a quiet home office, online shop or artist's studio, with no sign and no visitors. Every rule comes from the bylaws of the two cities, and every business and wording is fictional.

## References

I read all of these on 24 December 2026, opening known official pages directly. I counted no footage, because no timing here comes from a game.

- [City of Waterloo Zoning By-law 2018-050](https://www.waterloo.ca/media/ybpnbhdm/zoning-bylaw.pdf), consolidated 23 March 2026. Pages 34, 35 and 93 to 95 give the rules and Table 6A on pages 148 and 149 the parking. Take the permitted kinds, two clients, 25 percent of the floor, one employee and the rule that the home must still look like a private residence.
- [Waterloo Business Licensing Bylaw](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/business-licensing-bylaw/), Schedule 16. Take one licensed business per home.
- [Waterloo Sign Bylaw 2016-050](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/sign-bylaw/), section 9.18. A residential sign is at most 0.2 m², fixed flat to the building, unlit and less than 3.0 m above the ground.
- [Kitchener Zoning By-law 2019-051, section 4](https://app2.kitchener.ca/appdocs/Zonebylaw2019/PublishedCurrentText/SECTION%204%20-%20General%20Regulations//Section%204.pdf), amended to 29 June 2026, section 4.7 and Table 4-2. Take three clients in single and semi-detached homes, one client and 15 m² elsewhere, and the 50 m² cap.
- [Kitchener Zoning By-law 85-1, section 5](https://app2.kitchener.ca/appdocs/Zonebylaw/PublishedCurrentText/Sections/Section%205%20-%20General%20Regulations.pdf), consolidated 29 June 2026, has similar limits. [About 80 percent of properties use the newer bylaw](https://www.kitchener.ca/development-and-construction/zoning/zoning-bylaw/), so use that one everywhere.
- [Kitchener Sign Chapter 680](https://www.kitchener.ca/media/x13jdqxp/chapter-680-signs.pdf), September 2024, sections 680.10.10 to 680.10.16. Only a home business in a single or semi-detached home may have a sign. It gets one wall or window sign of at most 0.2 m², not lit from inside, that covers no architectural feature.
- Statistics Canada, 2021 Census profiles for [Waterloo](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530016.1..1?format=csv) and [Kitchener](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530013.1..1?format=csv). Self-employed people number 7,775 and 15,465, together 23,240. Take the dwelling counts under Coverage.
- [Childcare centres](childcare-centres.md) in this repository, with the Region's [licensed child care fact sheet](https://www.regionofwaterloo.ca/media/jfzfq4n2/licensed-child-care-fact-sheet-2024.pdf) for 2024, which counts 402 licensed homes. The [Child Care and Early Years Act](https://www.ontario.ca/laws/statute/14c11), section 6, limits a home to six children when licensed and five when not.
- [Kawai K-200 upright piano](https://kawaius.com/product/k-200/). Take the size only, 114 cm high, 149 cm wide and 57 cm deep.

No public source counts home businesses by kind. The cities' public licence layers list none. The rates below are therefore chosen. Never ship or store a real operator, business name or licence address.

## Player experience

On an ordinary street one house has a plaque the size of a sheet of paper screwed to the brick beside its door. From the sidewalk it is only a rectangle. At the door it reads "Manicure & Pedicure, By appointment". There is no awning, lit logo, banner or lawn sign.

If the player is let in, the plaque turns out to be true. No home can be entered in today's game, so until [Enterable interior runtime](enterable-interior-runtime.md) opens one, the rooms are seen on the test lot only. A piano teacher's front room holds an upright piano with a bench, a second chair and shelves of music. A hairdresser's stairs lead to a finished basement room with one styling chair, a mirror and a basin.

The day also shows. A tutor's room is dark at noon and lit at six. On Thanksgiving Monday the plaque is still there, the room is tidy and the lamp is off.

A bad version puts a sign on every fifth house, repeats one wording, floats a sticker over the bricks, covers a mailbox or turns the home into a shop with a counter.

This item adds no prompt, marker, booking screen or bell.

## Behaviour and numbers

Every value marked "chosen" has no public source. All lengths are in metres unless a line says millimetres.

### Draws

Every random choice uses one function, so a home's result never depends on loading order or other homes:

```
draw(...keys) = random(fnv1a32(utf8(JSON.stringify(['home-business-9', ...keys]))))()
```

`random` is the function in [geo.ts](../../src/geo.ts). `fnv1a32` starts at 0x811c9dc5 and, for each byte, takes the exclusive or and then multiplies by 0x01000193 modulo 2³². `building` in a draw is always the full record ID of the building classification, such as `building-classification/footprints/campus-220492100`. The bare number gives other results. `unit` is the unit's ordinal, counted from 1. This document writes only the number for short.

### Which homes have a visited business

Each eligible home takes one draw, `draw('kind', building, unit) × 10,000`. Subtract the rates below, in homes per 10,000, in the order of the table. The first kind whose rate is larger than what remains wins. All rates are chosen.

| Kind | Waterloo ground homes | Kitchener detached | Kitchener semi | Kitchener other ground homes | Share with a sign |
|---|---:|---:|---:|---:|---:|
| `music` | 30 | 30 | 30 | 20 | 0.70 |
| `tutor` | 40 | 40 | 40 | 25 | 0.60 |
| `art` | 8 | 8 | 8 | 5 | 0.70 |
| `hair` | 35 | 30 | 30 | 0 | 0.90 |
| `nails` | 20 | 20 | 20 | 0 | 0.90 |
| `health` | 24 | 24 | 24 | 0 | 0.95 |
| `tailor` | 8 | 8 | 8 | 5 | 0.90 |
| `photo` | 5 | 5 | 5 | 0 | 0.80 |
| `office` | 20 | 20 | 20 | 10 | 0.80 |
| `grooming` | 0 | 8 | 0 | 0 | 0.95 |
| `repair` | 0 | 6 | 6 | 0 | 0.90 |
| `care` | 26 | 26 | 26 | 26 | 0.70 |
| Total | 216 | 225 | 217 | 91 | |

- A ground home is a detached, semi-detached or row home in the building classification. In Waterloo it also includes duplex and triplex units. The classifier has a type `duplex`, but today all 13 buildings of two or three units are `apartment` rows. They join only when a later edition or the occupancy registry names them.
- The zeros follow the bylaws. Kitchener allows personal services, health offices and light repair only in single and semi-detached homes, and grooming only in detached ones. Its other homes have 15 m², too small for the photo room. Waterloo's list names neither grooming nor repair.
- `health` is massage, counselling and foot care. `office` is a bookkeeper or tax preparer. `repair` is lamps, clocks and small appliances, because both cities ban work on engines and vehicles.
- Apartments get no visited business. This is chosen, because no item owns the rules of a lobby and corridor.
- Homes that another item has authored by hand get neither a visited business nor a quiet use. Today these are in buildings 219956329 and 565144326. Keep them in an exclusion list.
- One home has at most one visited business. That is Waterloo's licence rule, and chosen for Kitchener.

The sign is present when `draw('sign', building, unit)` is less than the share. Kitchener's other ground homes never have one. The shares are chosen. The wording is number `floor(draw('face', building, unit) × 4)` of its kind, and the room follows it even without a sign.

### Quiet home offices

Every other home in the two cities, of any type, has one if `draw('quiet', building, unit)` is less than 0.055. That is chosen, and gives about 144,800 × 0.055 = 7,970 homes, or 34 percent of the self-employed people.

`draw('use', building, unit)` picks an office below 0.75, online selling below 0.90, an artist below 0.98 and otherwise a food kitchen. These homes have no sign, client or extra parking. This item only publishes the use. Waterloo forbids food pick-up at the door.

### Limits that hold in every home

| Rule | Waterloo | Kitchener detached and semi | Kitchener other ground homes |
|---|---:|---:|---:|
| Clients at once | 2 | 3 | 1 |
| Largest share of floor area | 25% | 25% | 25% |
| Largest area | none | 50 m² | 15 m² |
| Outside employees | 1 | 1 | 0 |
| Extra parking spaces for clients | 1 | 1 | 0 |

A home daycare is exempt from the client and area limits in Kitchener. In both cities its limit is six children. The zero for employees is chosen, and so is that no home business starts with one.

The floor area of a home is its building's footprint times the number of storeys, divided by the number of units. It leaves out the basement. Among today's 32 businesses the smallest limit is 29.0 m², at building 837001091, which is 58 m² × 2 storeys × 0.25, and every room below fits under it. Among all 1,426 eligible homes the smallest is 14.4 m², at building 751196914, and 19 homes are under the 24.75 m² of a daycare. If a home's limit is below the smallest room of its kind, the record has the reason `no-room` and no sign.

### Hours and appointments

Times are Toronto wall-clock times. A slot starts at the opening time and repeats at the slot length while it still ends by closing time. All hours are chosen.

| Kind | Open | Slot, minutes | Chance filled | Chance of a second person |
|---|---|---:|---:|---:|
| `music` | Mon–Thu 15:30–20:30, Sat 9:00–13:00 | 30 | 0.75 | 0.30 |
| `tutor` | Mon–Thu 16:00–21:00, Sun 13:00–17:00 | 60 | 0.65 | 0.25 |
| `art` | Tue and Thu 17:00–20:00, Sat 10:00–13:00 | 90 | 0.70 | 0.30 |
| `hair` | Tue–Fri 10:00–18:00, Sat 9:00–15:00 | 60 | 0.60 | 0.10 |
| `nails` | Tue–Sat 10:00–18:00 | 60 | 0.55 | 0.10 |
| `health` | Mon–Fri 9:00–17:00 | 60 | 0.60 | 0 |
| `tailor` | Mon–Fri 10:00–17:00 | 30 | 0.25 | 0.10 |
| `photo` | Wed 17:00–19:00, Sat and Sun 10:00–16:00 | 120 | 0.50 | 0.50 |
| `office` | Mon–Fri 9:00–17:00 | 60 | 0.30, and 0.70 from 1 March to 30 April | 0.20 |
| `grooming` | Mon–Fri 9:00–15:00 | 120 | 0.70 | 0 |
| `repair` | Mon–Fri 10:00–18:00 | 30 | 0.25 | 0 |
| `care` | Mon–Fri 7:30–17:30 | none | none | none |

- `hair`, `nails`, `health`, `tailor`, `office` and `repair` have no slot that starts from 12:00 up to 13:00.
- A slot is filled when `draw('slot', building, unit, date, minute)` is less than the chance. The date is text such as `2026-10-06`, and the minute is the start in minutes after midnight. `draw('second', …)` with the same keys decides on a second person, such as a parent. A home with a limit of one client never has one.
- The appointment lasts the slot length less 10 minutes. The client may arrive 5 minutes before the start and leaves within 5 minutes after the end. For a 30-minute lesson at 16:00 that is 15:55 to 16:25, when the next client may arrive.
- A groomer keeps one animal for at most 110 minutes, below Kitchener's limits of two dogs, two cats and three hours.
- All kinds are closed on days whose calendar record in the game clock lists `holidays`. Do not read `closed`, which also covers university breaks.

The room's state follows from the displayed local time, which each frame carries as `frame.local` and `ctx.clock.current()` returns:

| State | When | What shows |
|---|---|---|
| `closed` | Outside hours, on holidays and during a closure | Lamps off, closed layout |
| `ready` | Open, with no one booked | Lamps on, working layout |
| `with-client` | Inside an appointment | Lamps on, working layout |
| `tidying` | 10 minutes before opening and after closing | Lamps on, working layout |

### The sign

A plate goes on the wall beside the unit's front entry. If the layout gives the home a second outside door that leads straight to the client room or its stairs, the plate goes beside that one instead. A home never has two signs.

| Construction | Share | Width×height×thickness, mm | Fixing |
|---|---|---|---|
| Engraved two-layer laminate | 0.35 | 300×200×3 | Four screws, 6 mm heads |
| Printed aluminium composite | 0.35 | 340×220×3 | Four screws, 6 mm heads |
| Painted cedar board with cut letters | 0.20 | 340×200×20 | Two screws, 8 mm heads |
| Clear acrylic with a painted back | 0.10 | 300×220×6 | Four 15 mm wide standoffs, 12 mm deep |

`draw('build', building, unit)` picks the construction by those shares. The largest plate is 0.340 × 0.220 = 0.0748 m², under the 0.2 m² of both bylaws.

**Position.** `homeDoor` in [city-homes.ts](../../src/city-homes.ts) draws a leaf of width w, at most 1.148, with a lamp to the right at heights 1.68 to 2.00 and a mailbox to the left at 1.03 to 1.31. Right is as seen by a visitor facing the door. The middle of the plate is w/2 + 0.29 from the middle of the door.

1. Use the right side if at least 0.51 m of wall remains beyond the door's edge. The middle of the plate is then 1.46 above the threshold. Its top is at most 1.57, which leaves 0.11 m under the lamp.
2. Otherwise use the left side with the same 0.51 m rule. The middle is then at 1.60. Its bottom is at least 1.49, which leaves 0.18 m over the mailbox.
3. If neither side has room, the business has no sign and the record says `no-wall`.

The plate spans 0.12 to 0.46 m beyond the door's edge. The nearest trim of any window drawn today is 0.505 m from that edge and the one downpipe at least 0.6 m, so a plate touches neither. The threshold is `b.base + clamp(ground − b.base, −3.1, 2.3)`, with the ground taken 0.216 m outside the door.

`exterior-door-family` has code but is not bound to these homes, so `homeDoor` still draws them. When it or `house-numbers-and-mailboxes` replaces the lamp or mailbox, it passes its own boxes. Keep 0.05 m from each of them. Try 1.46 and then 1.60 on the right, then 1.60 and 1.46 on the left.

**Mounting.** The back of a screwed plate is 2 mm off the wall, or off the outer face of the bricks, on rubber washers. A plate turns by `(draw('tilt', building, unit) − 0.5) × 1.2` degrees, which is chosen, so none leans more than 0.6.

**Collision.** A plate stands out 22 mm at most and has no body of its own. The wall behind it stops people, vehicles, bullets and thrown objects. Damage marks belong to `damage-model`.

### Sign wordings

There are 48 invented faces. Each has a headline of one or two lines and one smaller line, and no person's name, phone number, web address, price, logo or rating.

| Kind | Face 0 | Face 1 | Face 2 | Face 3 |
|---|---|---|---|---|
| `music` | Piano/Lessons: All ages | Violin/Lessons: Beginners welcome | Guitar/Lessons: Acoustic and electric | Music/Studio: Piano and voice |
| `tutor` | Math/Tutoring: Grades 7 to 12 | English/Lessons: Reading and writing | French/Tutor: Grades 1 to 8 | Reading/& Math: After-school tutoring |
| `art` | Art/Classes: Children and adults | Drawing/Lessons: Small groups of two | Painting/Classes: Evenings and Saturdays | Art/Studio: Lessons by appointment |
| `hair` | Hair/Salon: By appointment | Barber: One client at a time | Hair/Styling: By appointment | Cuts/& Colour: Bookings only |
| `nails` | Nails: By appointment | Manicure/& Pedicure: By appointment | Nail/Studio: One client at a time | Manicure: Bookings only |
| `health` | Massage/Therapy: Registered therapist | Foot Care: By appointment | Counselling: By appointment | Massage/Therapy: By appointment |
| `tailor` | Alterations/& Repairs: Clothing only | Tailor: Hems, zippers, fittings | Dressmaker: By appointment | Sewing/& Repairs: Bookings only |
| `photo` | Portraits: By appointment | Photo/Studio: Passport and family | Family/Portraits: By appointment | Photography: Studio in home |
| `office` | Bookkeeping: Personal and small business | Income Tax: By appointment | Accounting: Small business | Tax Returns: By appointment |
| `grooming` | Dog/Grooming: One dog at a time | Dog & Cat/Grooming: By appointment | Small Dog/Grooming: By appointment | Pet/Grooming: Bookings only |
| `repair` | Clock/Repair: By appointment | Lamp/Repair: Drop off by appointment | Appliance/Repair: Small items only | Clock & Lamp/Repair: By appointment |
| `care` | Home/Daycare: Licensed home child care | Child Care: Licensed home | Family/Daycare: Licensed home child care | Home/Child Care: Ages 1 to 5 |

A slash marks a line break and a colon the start of the smaller line. Neither is printed.

Set headlines in Inter 700 and the smaller line in Inter 600, from the files pinned in `tools/things/sign-face-generator/fonts`. All four constructions share one layout of each face, set for the narrowest plate, so that the atlas needs one cell for each face. That plate has 300 − 24 = 276 mm for text. Headline capitals are 40 mm high, or less where the line would be wider, and never below 30 mm. The longest headline, "Clock & Lamp", is 271 mm wide at 30 mm capitals, so its capitals are 30.6 mm. Capitals in the smaller line are 14 mm, where the longest, "Personal and small business", is 261 mm wide. I measured those widths from the font files. Two headline lines, a small line and gaps need 156 mm of the 200 mm of the lowest plate.

Every face pairs with two colour schemes, chosen by `draw('colour', building, unit) < 0.5`. Laminate is white with black letters or black with white letters. Composite is off-white with dark green, or pale grey with navy. Cedar has cream letters on dark green or on dark brown. Acrylic is white with charcoal or white with plum. Every pair has a contrast of at least 7 to 1.

**Reading distance.** With the player at the threshold and the camera at its closest, 2.7 m behind, the sign is about 3.7 m from the lens. [camera.ts](../../src/camera.ts) widens the lens to 59.55° there. At 1080 pixels high one metre covers 1,080 ÷ (2 × 3.7 × tan 29.78°) = 255 pixels. So 30 mm capitals are 7.7 pixels high and the 14 mm line is 3.6 pixels, too few to read. From the default 4.85 m a player 2 m from the door sees 151 pixels in a metre, and the headline is 4.5 pixels high. Milestone 1 must look at whether 7.7 pixels is enough. If it is not, reword the faces whose length forces capitals under 40 mm.

### Client rooms

The layout supplies the room, and the furnishing generator places the pieces in one zone. Both exist only as specs today. The sizes are the smallest clear floor, short side × long side.

| Kind | Smallest room | Preferred room | Fixed pieces |
|---|---|---|---|
| `music` | 3.0×3.6 = 10.8 m² | Front room 0.70, basement 0.30 | Piano and bench, or two stands and an instrument rack, two chairs, one low shelf of music |
| `tutor` | 2.7×3.3 = 8.9 m² | Den or dining room 0.60, basement 0.40 | Table 1.2×0.75, three chairs, wall whiteboard 0.9×0.6, bookshelf |
| `art` | 3.3×4.2 = 13.9 m² | Basement 0.60, back room 0.40 | Two easels, table 1.2×0.75, three stools, drying rack, floor mat |
| `hair` | 3.3×4.2 = 13.9 m² | Basement 0.70, back room 0.30 | Styling chair, mirror station, portable backwash basin, cart, waiting chair |
| `nails` | 2.7×3.3 = 8.9 m² | Basement 0.50, back room 0.50 | Nail table with lamp, two chairs, foot basin and low stool, polish shelf |
| `health` | 3.0×3.6 = 10.8 m² | Main floor den 0.60, basement 0.40 | Treatment table, stool, side table, chair, folding screen |
| `tailor` | 3.0×3.6 = 10.8 m² | Basement 0.50, back room 0.50 | Sewing table and machine, dress form, rail, mirror, ironing board, chair |
| `photo` | 3.6×5.4 = 19.4 m² | Basement 1.00 | Paper backdrop, two softboxes, stool, camera stand, small desk |
| `office` | 2.7×3.0 = 8.1 m² | Den 0.80, basement 0.20 | Desk, operator's chair, two client chairs, file cabinet, printer |
| `grooming` | 3.0×3.6 = 10.8 m² | Basement 0.70, back room 0.30 | Grooming table with arm, raised tub, dryer, crate, towel shelf |
| `repair` | 3.3×4.2 = 13.9 m² | Basement 0.60, garage end 0.40 | Bench, pegboard, stool, parts drawers, drop-off table |
| `care` | 4.5×5.5 = 24.75 m² | Living room or finished basement | The home room of [Childcare centres](childcare-centres.md) |

- `draw('place', building, unit)` picks the preferred room by the share in the table. If the layout has no such room, try the others in the order main-floor den, dining room, front room, finished basement, back room. Never use a person's bedroom, a kitchen or a bathroom.
- If no room is large enough, the reason is `no-room` and the sign is hidden too. Report the home in the audit.
- If a layout's room is larger than the home's area limit, mark a zone inside it that fits. Every kind allowed in Kitchener's other ground homes except `care` needs at most 13.9 m², under their 15 m².
- Clients must reach the room from the client door by a route 0.90 m clear that crosses no bedroom.
- `music` faces 0 and 3 have the piano, face 1 two stands and a violin on a wall hook, and face 2 two guitars on a rack.
- Every room has a family photograph, a houseplant or a coat hook. `draw('home-touch', building, unit)` picks evenly.

The pieces that no other item supplies yet are models of this item:

| Piece | Width×depth×height, m | Contact | Triangles |
|---|---|---|---:|
| Upright piano | 1.49×0.57×1.14 | Solid | 6,500 |
| Piano bench | 0.76×0.35×0.49 | Solid | 700 |
| Music stand | 0.50×0.45×1.20 | Light | 900 |
| Instrument rack with two instruments | 0.80×0.40×1.05 | Solid | 4,800 |
| Easel | 0.60×0.65×1.65 | Light | 1,600 |
| Styling chair | 0.62×0.95×0.95 | Solid | 5,500 |
| Mirror station | 1.00×0.35×1.90 | Solid | 1,800 |
| Portable backwash basin | 0.55×0.60×1.00 | Solid | 4,200 |
| Nail table with lamp | 1.00×0.45×0.76 | Solid | 2,600 |
| Foot basin | 0.45×0.40×0.20 | Light | 900 |
| Treatment table | 0.71×1.85×0.70 | Solid | 2,200 |
| Sewing table with machine | 1.10×0.55×1.05 | Solid | 5,200 |
| Dress form | 0.40×0.40×1.55 | Light | 3,000 |
| Paper backdrop on stands | 2.70×0.60×2.30 | Solid | 900 |
| Softbox on a stand | 0.70×0.70×1.90 | Light | 1,800 |
| Grooming table with arm | 0.90×0.60×1.35 | Solid | 2,400 |
| Raised tub | 1.20×0.65×1.40 | Solid | 2,000 |
| Repair bench with pegboard | 1.50×0.60×1.90 | Solid | 4,800 |

The piano's size is the published one. The others and all triangle counts are chosen. Everything else comes from families registered with the furnishing generator.

**One worked fit.** The smallest hair room is 3.3 wide and 4.2 deep. The origin is the corner by the door, whose opening is x 0.10 to 0.90 in the wall y = 0.

- Mirror station: x 2.95 to 3.30, y 2.20 to 3.20, against the wall.
- Styling chair: middle at (2.25, 2.70). A full turn has a radius of √(0.31² + 0.475²) = 0.57, so it uses x 1.68 to 2.82 and clears the station by 0.13.
- Operator's strip: x 0.95 to 1.68, which is 0.73 wide.
- Basin: x 0.20 to 0.75, y 3.58 to 4.18, with its client chair at y 2.95 to 3.55.
- Path from the door: x 0.05 to 0.95, which is 0.90 wide, up to y 2.90.
- Waiting chair: x 2.70 to 3.20, y 0.05 to 0.60. Cart: x 2.85 to 3.25, y 1.40 to 1.80.

Nothing overlaps, and the pieces cover 2.00 m² of 13.86 m².

**Layouts.** The piano lid is down or up, the styling chair faces the mirror or the door, the sheet on the treatment table is folded or spread, the sewing machine is covered or not, and the softboxes are low or raised. A layout changes only while no player can see the room, or at the next load, so the working layout stays while the player is inside.

**Lamps.** Each room uses its normal lamps at 300 lux on the work surface, which is chosen. Softboxes stay off unless an item that moves people turns them on.

**Contact.** A solid piece is a static body that stops a person, who slides along it. A light prop is a free body of 2 to 6 kg in the group `solid`, registered with `registerBody` of [physics-and-ragdoll](physics-and-ragdoll.md), which throws on an unregistered material. `player-controller` already pushes such bodies, so a walk at the game's 1.93 m/s should tip one and slow the person only while it gives way. Milestone 3 must test that and tune the mass. A tipped prop stays down until the room next loads out of view.

### Operators

Until people are attached, a business has the operator key `operator/{business ID}` and no name. Once the registry has residents for the home, attach one:

1. Take the residents aged 25 or older, or 19 for `tutor`. The ages are chosen.
2. Drop anyone with full-time work of another kind, or whose life another item has authored.
3. Prefer a resident with no other work, then the oldest, then the lowest person key.
4. If nobody is left, the business is `dropped` with the reason `no-operator`.

The home is the operator's workplace, with no second dwelling or commercial unit.

## States and edge cases

A business record has one of these states.

- `active` trades on its schedule, with its sign and kit.
- `paused` is a temporary closure with an end date. The sign stays and the kit is in its closed layout.
- `ended` is closed for good. Out of view, the sign goes and the room returns to the home's own programme.
- `dropped` could not be placed or staffed, and has no sign or kit.

These rules hold for every record.

- **Changes.** `change(request)` moves a record from `active` to `paused` and back, or from either to `ended`. `ended` and `dropped` are final. A new business there is a new record with a new serial.
- **Order.** A change is final when the occupancy registry accepts its commit. Then the record changes, the event goes out, and the sign and room follow. Build each commit from the revisions just read. On `stale`, read again and retry once. Any other refusal changes nothing and returns the registry's reason.
- **Out of view.** A sign may appear or go only when it is over 60 m from the player and outside the camera's view, or during a load or fast journey.
- **Moving out.** When the operator leaves the household, the business ends that game day. If they move to another eligible home, a new record starts there after 14 days, which is chosen.
- **Vacant home.** Once the registry has residents, an empty home has no active business.
- **Clock jumps.** Read the state for the new time, and send at most one event for each business.
- **Daylight saving.** No kind is open between 1:00 and 3:00, so no slot is lost or doubled.
- **Boundaries.** Every window includes its start and leaves out its end.
- **Weather.** Hours do not change. The plate gets wet and frosted through its material, like the wall, and holds no snow.
- **Crime and danger.** The owner of a fight, fire or police scene at the home can call `suspend(id, reason, until)`. Appointments then return empty until that time, and the sign stays.
- **Damage.** The inventory decides whether a broken or stolen piece returns.
- **No layout or furnishing service for a home.** The record, hours and sign work. `room(id)` returns `unresolved`.
- **Missing model file.** This item draws its own plain matte box in the piece's size and reports `failed` once, because the furnishing generator has no fallback. A sign whose atlas has not loaded is not shown until it is ready.
- **Childcare service absent or failed.** The room of a `care` home uses a table, six chairs, a low shelf and a mat from the furnishing families, and the audit lists it as `care-fallback`.
- **Start failure.** `setup` catches its own errors, removes everything it added and reports `ready: false`. It never throws, because a throw in one `setup` stops every feature. `update` catches too, because a throw there releases this feature and all that depend on it.
- **Restart and late results.** A result from an earlier load is released and changes nothing. After a restart the same records appear from the same draws, with saved changes on top.
- **Saved.** The Thing has `version` 1, an `accepts` that checks every field, and `save()`. After each accepted change it calls `ctx.checkpoint()`, which works only once the host is ready. The host never overwrites a save that `accepts` rejects, so nothing new is saved then, and `audit` says so. Save only what differs from the draws: ended, paused and new records, suspensions and operator links. Each has a revision. An owner of replaced slots registers again after a reload. Layouts, tipped props and appointments are never saved. If a saved record names a home that no longer exists, keep it as `ended` with the reason `home-removed`.
- **Map changes.** After a new edition of the building classification, run the record builder again. Existing homes keep their draws.

## Interfaces

Put `thing.ts` and `index.ts` in `src/things/home-business-occupations/`, Blender sources and tools in `tools/things/home-business-occupations/`, and models, the atlas and records in `public/assets/things/home-business-occupations/`. The Thing's ID is `home-business-occupations`. An unknown ID in `requires` stops the whole game, and `ctx.get` refuses an ID that is not in it.

- With code today: `game-clock`, `building-classification`, `placement-data`, `level-of-detail`, `material-library`, `night-light-rendering`, `physics-and-ragdoll` and `save-state`. Require all of them.
- Specs only today: `building-occupancy-registry` and `room-furnishing-generator`. This item depends on both, so they are finished first. Require them too.
- Specs only today, and not dependencies: `interior-layout-generator`, `enterable-interior-runtime` and `childcare-centres`. Require each only if its folder exists by then. Until then rooms are staged, and `room(id)` of a real home returns `unresolved`.

### What this item uses

- [Building occupancy registry](building-occupancy-registry.md): `units(building)`, `unit(id, minute)`, `occupants`, `links`, `anchor`, `subscribe`, and `register(source, revision, batch)` for the business links. For operators use `preview` and then `commit` with `assign or end work` and `link or unlink an anchor`, the producer, its next serial and the expected revisions. Its limit of one resident worker stands.
- [Room furnishing generator](room-furnishing-generator.md): `registerFamily` for the models, `registerProgramme` for each client zone, then `prepare`, `publish` and `release`. `room(id)` and `opportunities(room, role, actor)` return the placed stations.
- [Interior layout generator](interior-layout-generator.md): `LayoutService.current(building)` and `roomAt` for rooms, doors and basements.
- [Childcare centres](childcare-centres.md): the home room, its look, furniture and closed days. That spec hands this item the list of homes and the sign. If it is built first, its own 259 seeded homes end in the step in which this item's list is ready, and return if this item fails.
- [Game clock](game-clock.md): `calendar` for holidays, and `registerSchedule` once for each kind, so twelve in all, with the kind as ID and `holiday: []`. An ID may hold no `/`, so a business ID is refused, and the clock scans every schedule on every tick, so one for each home would be slow. Slots come from pure functions of the date. A capture or QA pin moves only the displayed time and sends no clock events, so work out each state from `frame.local` in `update`.
- `building-classification` for type, area, storeys and unit count. Its service gives one record by ID or those of a loaded cell, and no full list. So a tool of this item reads the cells under `public/assets/things/building-classification/placements/footprints` and writes one record file for both cities. [Placement data](placement-data.md) serves that file by cell.
- [Level of detail](level-of-detail.md): `registerPart` for plates and pieces. It puts a whole `batch` at level 0 when its members differ, so each plate and piece needs its own `batch` key. The `apply` of a plate moves its instance between this item's shared meshes. Only the court calls `select` today, so milestone 1 must make one call per frame serve both.
- `night-light-rendering`: `register` once, because an owner gets one handle and its name may hold no `/`. Add and remove lamps with the handle's `patch(revision, upserts, removedIds)`.

If the registry cannot name a unit's outside door, use the doors that `homeEntries` returns for the building, without garages, in the order of the layout's edges. Unit n takes door n. A unit without a door of its own gets no sign, with the reason `no-door`. Today 45 of 1,216 footprints with ground homes have fewer doors than units, but none of the 23 signs is among them.

### What this item provides

```ts
type Kind='music'|'tutor'|'art'|'hair'|'nails'|'health'|'tailor'|'photo'|'office'|'grooming'|'repair'|'care'
type Business=Readonly<{id:string,building:string,unit:number,city:'Waterloo'|'Kitchener',kind:Kind,face:number,
  state:'active'|'paused'|'ended'|'dropped',reason?:string,operator:string,clients:number,areaLimit:number,
  revision:number,basis:'rule'|'owner'}>
interface HomeBusinesses{
  readonly ready:boolean
  business(id:string):Business|undefined
  atHome(building:string,unit:number):Business|undefined
  quiet(building:string,unit:number):'office'|'online'|'artist'|'food'|undefined
  inArea(bounds:Bounds):readonly Business[]
  sign(id:string):{face:number,build:number,point:Point3,yaw:number,side:'left'|'right'}|{none:string}
  room(id:string):{room:string,door:string,stations:Record<string,Point3>}|{none:string}
  activityAt(id:string,instant:number):{state:'closed'|'ready'|'with-client'|'tidying',clients:number,until:number}
  slots(id:string,date:string):readonly {start:number,end:number,clients:number,by:string}[]
  parkingNeed(id:string):number
  change(request:ChangeRequest):Result
  suspend(id:string,reason:string,until:number):Result
  replaceSlots(id:string,owner:string,provider:SlotProvider):()=>void
  on(event:'ready'|'opened'|'closed'|'changed'|'ended'|'failed',listener:Listener):()=>void
  audit(city:string):Audit
}
```

- A business ID is `home-business/{building}/{unit}/{serial}`, and the first serial is 1.
- `stations` may hold `client`, `second`, `operator`, `wait`, `wash` and `drop-off`, each a point to stand or sit at.
- All reads return frozen records without loading the building. `room` and `sign` return `{none: 'not-loaded'}` for homes that are not loaded.
- An unknown kind, ID, state or event name throws or returns a refusal that names it, and never passes in silence. A `Result` is `{ok:true,revision}` or `{ok:false,reason}`.
- Events go out in the next `update` after a change, with at most 1 ms of listeners in a frame, which is chosen. A listener that throws is removed and reported, and the others still run. The function that `on` or `replaceSlots` returns ends it and may be called twice.

### Who takes over what

No wishlist item depends on this one today. These neighbours will need its hooks, and only the phone item has code today.

- `job-tutor`, `job-hairdresser`, `job-daycare-worker`, `job-babysitter` and `personal-service-workers` own the work, the talk, regular clients and money. They call `replaceSlots`, which ends this item's filled slots for that business. For a second owner the call throws `already-owned`.
- [Employers and workplaces](employers-and-workplaces.md) registers each active record as an employer with one worker. [Business hours and staffing](business-hours-and-staffing.md) reads the schedule and owns any exception.
- [Phone network and numbers](phone-network-and-numbers.md) imports no home business yet. It will give each active one a number, listen to `changed` and `ended`, and keep the listing during a pause.
- `population-synthesis` may move a fitting adult into a home that has none. This item does not create people.
- [Building access and locks](building-access-and-locks.md) decides who may enter. Until then the door stays shut.
- `house-numbers-and-mailboxes` owns the bell, the number and the mailbox. [Residential driveways](residential-driveways.md) reads `parkingNeed`.
- `home-offices-and-study-rooms` reads `quiet` and furnishes those desks. [Home interior sounds](home-interior-sounds.md) may read `activityAt` to play a lesson through a wall.
- `salon-and-spa-fixtures` and `hobby-and-sports-gear-home` own better chairs, basins, pianos and guitars. When one is ready, register its model for the same station and drop this item's in the same step.
- `player-owned-business` may call `change` to start a business in the player's home, within the limits above.

### Existing game

Nothing of this exists today. Keep `homeDoor`, `homeEntries`, `clearSpans` and `addressPlate` as they are, and add plates from outside through their results. `homeDoor` is not exported, so read the door from `homeEntries`, which `tools/city-access.mjs`, `tools/city-address.mjs`, `tools/city-profiles.mjs`, `tools/world/band.mjs` and `tools/world/restore-bays.mjs` also call. The 149 people in `public/assets/population.json` with the duty `remote support` and the work `home` keep that work and are not operators. The test files `tests/city.test.mjs`, `tests/city-survey.test.mjs`, `tests/west-villas.test.mjs` and `tests/exterior-signs.test.mjs` cover those doors and plates and must still pass. The first also requires that no home can be entered.

## Coverage

The item covers every home in both cities once the building classification has it.

| Homes | Dwellings, 2021 | Rate per 10,000 | Expected businesses |
|---|---:|---:|---:|
| Waterloo single 23,145, semi 2,125, row 5,375, duplex 1,015, other attached 20 | 31,680 | 216 | 684 |
| Kitchener single | 47,405 | 225 | 1,067 |
| Kitchener semi | 5,420 | 217 | 118 |
| Kitchener row 12,900, duplex 3,185, other attached 90 | 16,175 | 91 | 147 |
| Together | 100,680 | | 2,016 |

2,016 is 8.7 percent of the 23,240 self-employed people. The expected number of signs is about 1,460, or 1 ground home in 69.

Today's classification has 2,392 footprints with 5,411 homes. All are in Waterloo except one apartment building of 127 homes in Kitchener, 2166381. I ran the rules on it in Node:

- 32 visited businesses: 7 tutor, 6 hair, 6 care, 3 music, 3 nails, 3 office and one each of art, health, tailor and photo. 25 are inside the area the player can reach.
- 23 with a sign: 6 hair, 4 care, 3 tutor, 3 nails, 3 office and one each of health, tailor, photo and music. 18 are inside that area.
- 311 quiet homes: 224 offices, 51 online sellers, 32 artists and 4 food kitchens.
- No more than 3 signed homes lie within 120 m of each other.

Until Kitchener has a mapped ground home, fixtures test its rules, and the audit reports `127 homes mapped, 0 eligible` for that city, which is no failure.

## Art direction

**Look.** The plate is plain and slightly dull. The laminate has a bevelled 1 mm edge and letters cut 0.6 mm deep to the second colour, the composite a thin dark core at its edge and satin print, and the cedar grain through its paint and letters cut 3 mm deep. The acrylic shows its thickness and a soft shadow behind it. The kit looks used but cared for.

**Text.** The plate's own shader uses the atlas's letter mask for colour, depth and roughness together. No quad floats in front. Small print on music, books and bottles is unreadable and shows no brand.

**Wear.** `draw('age', building, unit)` gives an age from 0 to 12 years. Printed colour fades by up to 20 percent, cedar greys at its lower edge, and screws streak faintly after 6 years, all chosen.

**Atlas for signs.** One 4096 × 2048 image holds all 48 faces in 8 columns and 6 rows. A cell is 500 × 336 pixels at 1.4 pixels per millimetre, and the largest plate with 12 pixels of gutter needs 500 × 332. It has a letter mask, a distance field for clean edges, and height. Colours come from the instance. As BC7 or ASTC 4×4 at one byte per pixel it takes 8.39 MB, and 11.2 MB with its smaller levels.

Build the atlas offline with a script in `tools/things/home-business-occupations/`. The sign face generator would cut each of up to 35 letters into triangles, so do not use its meshes.

**Budgets for signs.**

| Level | Distance | Triangles each | What changes |
|---|---|---:|---|
| 0 | 0–20 m | 420 | Bevels, screws, standoffs and cut letters by height |
| 1 | 20–60 m | 60 | Flat plate with edge and standoffs as boxes |
| 2 | Over 60 m, while the home's front is detailed | 12 | One box with the averaged face colour |

Level of detail switches by a `proof` and by pixels, not by metres. Let the proof of level 1 pass below 52 pixels in a metre, which is 20 m on a 1080-pixel-high view, and that of level 2 below 17, which is 60 m. This item draws its own instances, with one mesh for each construction at levels 0 and 1 and one shared box without a shadow at level 2. The planned worst case is 12 near signs, four times today's densest group. That gives 12 × 420 = 5,040 triangles in 4 draws, plus 4 in the shadow pass. With signs at all levels at once the ceiling is 4 + 4 + 1 = 9 draws, plus 8 for shadows. All budgets here are chosen, and nobody has measured them.

**Budgets for rooms.** The heaviest room of this item's own pieces is hair, with 5,500 + 1,800 + 4,200 = 11,500. Allow 12,000 triangles and 12 draws, with shadows, for each room and load at most two rooms at once, so the ceiling is 24,000 and 24. At 8 to 25 m through a window use a second level of at most 25 percent of the triangles.

The kit pieces share one set of 2048 × 2048 images for colour, normals and combined roughness, metal and shade. With smaller levels each is 5.6 MB in the same formats, so the set is 16.8 MB. It loads only with a client room. Signs and rooms together use at most 28.0 MB.

**Materials.** The material library has ten families, and any other name throws `Unknown finish`. Use `registerFinish` to add laminate, acrylic, vinyl, printed film and ceramic glaze to `plastics`, composite, steel and chrome to `metals`, painted cedar to `wood`, and cloth and paper to `fabric`.

**Make.** Model every piece in Blender by script and export GLB files, with no maker's design or badge. Judge them beside the Arts Quad bench from [Approved reference assets](art-reference-set.md), and a mounted plate beside its brick window bay.

## Milestones

```json
[
  {"title":"Sign plates beside the door","goal":"All 48 wordings on the four constructions, built offline into one atlas, mounted by the wall rule on the right or left of any home's door, with levels of detail and QA controls on the test lot and on real homes."},
  {"title":"Which homes, by which rules, at what hours","goal":"The draws, rates, limits and exclusions of both cities produce permanent records, quiet offices, schedules and appointments from the clock and holidays, and today's 23 signed homes get their plates."},
  {"title":"Rooms for lessons, meetings, portraits and sewing","goal":"Client rooms for music, tutor, art, office, photo and tailor with their models, closed and working layouts, lamps, stations and the match between the sign and the room."},
  {"title":"Rooms for personal care, pets, repairs and daycare","goal":"Client rooms for hair, nails, health, grooming, repair and care, including basement rooms, the childcare hand-over and a working fallback."},
  {"title":"Operators, changes and both cities audited","goal":"Residents become operators through the occupancy registry, businesses pause, end, move and survive a reload, neighbour items can take over, and the audit covers every mapped home in Waterloo and Kitchener."}
]
```

## Acceptance checks

No check has been run, because nothing here is built. I found the places and numbers below in today's map, ground, door and collision data with Node. By that data the player poses stand on dry ground, and no building blocks the plate from the default or wide cameras at H, R and E. Nobody has looked at these views in the game.

Pictures use the capture harness, `record(case, out)` in `tools/things/capture-harness/run.mjs`, with `when` `2026-10-06T10:00:00-04:00`, a Tuesday, `sky` `Clear`, `seed` 713 and `viewport` [960, 540], unless a check says otherwise. Replacing `Date.now` alone does not set the game's time. Wait for game, fonts, terrain and pose, and for `home-business-occupations/ready`, which milestone 1 registers with `registerCapture`. One case is one fixed moment with at most 8 fixed cameras, and it fails on a second page load or any failed request. So each time and state below is its own case. Checks marked "own page" reload, restart, move the clock or measure time in a Playwright page that `check.mjs` opens with the harness's `prime` and `settle`. Fixed cameras have a 56° vertical lens. Player views use the default distance of 4.85 m.

Milestone 1 supplies `node tools/things/home-business-occupations/check.mjs --case N --out DIR` and local controls under `?qa`: `homeBizQA.reset`, `stage`, `enable`, `clock`, `record`, `fixture`, `forceLevel`, `forceRoom`, `fault`, `stats` and `dispose`. None exists today. `stage` puts plates, pieces or a room on the test lot, with floor and solids registered in the physics. `record` forces a kind, face, construction, colour and age onto a named home. `fixture` loads homes, layouts and households from a file, and must be called again after a reload. `clock(instant)` calls `walk.clockQA.pin(milliseconds, 'Clear')`. `fault(name)` throws at a named step that this item catches, and survives a restart. Never test a missing file by deleting it. Reset between checks, and require `walk.info().blocked` and `.wet` to be false. G is the ground height at the player's feet.

| Pose | `walk.go` | Player's camera | Wide view |
|---|---|---|---|
| T, the test lot | −14, −931.8, −1.35, 0.06 | (−18.72, G + 1.671, −930.74) | TW: (15, 24, −906), yaw 0, pitch 0.4989 |
| H, detached home 220492100 | 753.50, 965.52, 0.5111, 0.06 | (755.87, G + 1.671, 969.74) | HW: (763.24, 5.45, 972.67), yaw 0.8783, pitch 0.2454 |
| R, row 156065001, first home | 461.27, 829.35, −0.9925, 0.06 | (457.22, G + 1.671, 832.00) | RW: (452.36, 3.46, 828.70), yaw −1.5925, pitch 0.2831 |
| E, detached home 1182623685 | −1018.55, 480.80, −0.5091, 0.06 | (−1020.91, G + 1.671, 485.03) | EW: (−1017.34, 19.76, 489.61), yaw 0.0909, pitch 0.2831 |

G is 8.040 in T, 0.753 in H, −1.200 in R and 14.916 in E today. In H, R and E the player stands 2.0 m in front of the door and faces it.

1. Milestone 1, player and wide view. Use `record` to give H the kind `nails`, face 1, laminate, first colour and age 0. Record H and HW. Require one plate, on the right of the door, with its middle within 0.02 m of (753.29, 963.38) in plan and at 0.760 + 1.46 = 2.22 in height. Require both lines to be readable from a fixed camera 0.6 m in front of it. Require a visible edge, gap and shadow, and the lamp and mailbox uncovered. Without `record`, require no plate before milestone 2.

2. Milestone 1, edge case for the wall. Force `hair` face 3 on E. The wall on the right of that door is 0.45 m, which is less than 0.51, so require the plate on the left, with its middle within 0.02 m of (−1018.34, 478.66) and 1.60 above the threshold of 14.96, at 16.56. Require at least 0.05 m between the plate and the mailbox. Then `stage` a wall of 1.9 m with a 1.148 m door in its middle, which leaves 0.376 m on each side, and require no plate and the reason `no-wall`. Record E and EW.

3. Milestone 1, all wordings. Stage all 48 faces on all four constructions, 192 plates in 16 columns and 12 rows at 0.42 × 0.30 m, on an upright panel of 6.72 × 3.60 m facing south at z −940, with its middle at x 14.2 and its lower edge at 8.0. Record T and TW, which are 34 and 37 m away and too far to read. Read the plates from 12 fixed cameras at z −938.8, yaw 0, pitch 0, at x 11.68, 13.36, 15.04 and 16.72 and heights 8.6, 9.8 and 11.0, in two cases with a viewport of [1920, 1080]. Each sees 2.27 × 1.28 m, enough for 4 × 4 plates, and a 14 mm capital has 11.8 pixels. Compare each plate with the wording table and require no error in spelling, no letter closer than 10 mm to an edge and no headline under 30 mm capitals. Require the largest plate to be 0.0748 m². Search the atlas's source text for groups of three or more digits, `@`, `www` and names from `public/assets/population.json`, and require none.

4. Milestone 1, weather and night. Force the plate of check 1. Record H with this item's fixture calling `walk.environmentQA.replacePins('home-business-occupations', {precipitation: 'rain', rateMmH: 4, wetness: 1})`, and in a case whose `when` is 22:00. Require the plate to be wet like the wall. At night `stage` a matte card of the plate's own base colour beside it, and use the `isolate` control of the night-light-rendering fixture so that no city lamp lights one more than the other. A home's porch lamp is a drawn box and gives no light today. Require the two to differ by at most 2 of 255 on average, because the plate has no light of its own.

5. Milestone 2, selection. Build the record file from the current classification twice, once in reverse order of cells. Require identical files, 5,411 homes, 32 visited businesses, 23 signs before the wall and door rules and 311 quiet homes, with the kinds listed under Coverage. With a newer edition, require unchanged results for those footprints whose type, area and unit count are unchanged. Require nothing on the homes of buildings 219956329 and 565144326. Without any `record`, record H, R and E. H must show `nails` face 1, R `care` face 0 and E `hair` face 3. Record HW, RW and EW, and require no sign on a home that the records do not list.

6. Milestone 2, bylaw limits by fixture. Load four files of 10,000 one-unit homes with IDs `fixture/waterloo/1` to `/10000`, and the same with `kitchener-detached`, `kitchener-semi` and `kitchener-other`. I ran this rule in Node. Require these counts in the order music, tutor, art, hair, nails, health, tailor, photo, office, grooming, repair and care:

   - Waterloo 27, 50, 4, 35, 21, 11, 8, 6, 14, 0, 0, 31, together 207, with 165 signs and 529 quiet homes.
   - Kitchener detached 27, 44, 9, 31, 23, 30, 6, 7, 24, 10, 6, 27, together 244, with 187 signs and 537 quiet homes.
   - Kitchener semi 32, 36, 6, 30, 21, 20, 5, 3, 18, 0, 4, 22, together 197, with 151 signs and 533 quiet homes.
   - Kitchener other 18, 24, 1, 0, 0, 0, 2, 0, 12, 0, 0, 20, together 77, with 0 signs and 499 quiet homes.

   Require client limits of 2, 3, 3 and 1, and parking needs of 1, 1, 1 and 0. Give a fixture daycare a limit of 14.4 m² and require `no-room`. Ask for an unknown kind and ID and require a named refusal for each.

7. Milestone 2, appointments, own page. For the home of H on Tuesday 6 October 2026 require slots at 10:00, 11:00, 14:00, 15:00 and 16:00, each for one person and 50 minutes long. On Saturday 10 October require 10:00, 11:00 and 16:00 at H. For the music home of building 243697082 on 6 October require 15:30, 16:30 with two people, 17:30, 18:30, 19:30 with two and 20:00. For H require `activityAt` to give `closed` at 9:49, `tidying` at 9:50, `with-client` at 10:00 and at 10:49, `ready` at 10:50, `ready` at 13:30, `tidying` at 18:05 and `closed` at 18:10. On Monday 12 October, which is Thanksgiving, require no slots at any home. Move the clock from 9:00 to 11:55 and on to 18:15, and require one `opened` and then one `closed` event for H. Record H and HW in cases at 10:20 and at 20:00, and require the same plate.

8. Milestone 2, faults, own page. Set `fault` on the atlas and require no plates, working records and one `failed` event. Set `fault` on `setup`, call `walk.things.stop()` and await `walk.things.restart()`. Require `ready` false, no error in any other feature and homes that look exactly as without this item. Remove the fault, restart again, and require the counts of check 5 with one plate at H. Abort a load halfway and require no plate or listener left. Record H.

9. Milestone 3, player and wide view, on staged rooms, because no home can be entered today. They stand open to the south on a level floor at 7.80, with their middle at (14.2, −945.5). Stage each of the six rooms at its smallest size. Record T and TW, and a player view from the middle of the open side facing north. A staged room is not one of the game's rooms, so the outdoor camera applies. Set `walk.chase.distance` to 3.35 before the pose. Require every fixed piece of the table, each within 5 mm of its listed size. Require a body of 0.30 m radius to walk from the door to every station, and 0.90 m clear on the client's path. For `music` require a piano with faces 0 and 3, a violin with face 1 and guitars with face 2.

10. Milestone 3, layouts and edge cases, own page. Stage the music room at 10:00, when it is `closed`, and require the lid down and the business lamps off. Move the clock to 16:00 with the player inside, and require the lamps on and no piece moving in view. Leave to 80 m and return, and require the lid up. Ask for a photo room in a fixture home whose largest free room is 3.0 × 4.0 m, and require `no-room`, no sign and one line in the audit. Walk into a music stand at the ordinary 1.93 m/s and require it to tip and the player to keep walking. Walk into the piano and require the player to stop and the piano to stay. Record T and TW.

11. Milestone 4, player and wide view. Repeat the views and measurements of check 9 for hair, nails, health, grooming, repair and care. For the smallest hair room require the positions of the worked fit within 0.02 m, a full turn of the chair without contact, and the operator's strip at least 0.70 m wide. For grooming use a fixture home in Kitchener. For care require the pieces that the childcare spec lists for its home room and at least 16.8 m² free. If that item is not built, require the `care-fallback` pieces and say so.

12. Milestone 4, a basement and two edge cases. `fixture` loads a small two-storey layout with a finished basement, which this milestone supplies as data on the test lot. Force `hair` on it with the basement as its place. Require one sign at the front door and a walk from that door down the stairs to the `client` station without passing a bedroom. Then take away the childcare service with `fault` and require the fallback `care` room and `care-fallback` in the audit. Force `hair` on a fixture home of type `kitchener-other` and require a refusal with the reason `not-permitted`. Record a player and a wide view of the basement.

13. Milestone 5, operators. Load four fixture households into the occupancy registry. In the first, of adults of 41 with a part-time job and 38 with none, the one of 38 must be the operator. In the second both work full time elsewhere, and the business must be `dropped` with `no-operator`. A tutor of 20 in the third is accepted, and a hairdresser of 20 in the fourth is not. Require one work link, no extra dwelling, no change to any person's other facts, and remote support work kept by its 149 people. Record R and RW with the first household placed there.

14. Milestone 5, changes over time, own page. At H pause the business from 7 to 14 October and require no slots and the plate still there. End it while the player stands at H. Require the `ended` event in the next `update`, the plate still in view, and no plate after the player has gone to T and come back. Checkpoint, reload the page and require the same. Move the operator to another eligible fixture home on 20 October and require a new record there 14 days later, on 3 November. Let two owners call `replaceSlots` for one business and require `already-owned` for the second. Send a commit with an old revision and require one retry and one record. Record H and HW before and after.

15. Milestone 5, audit. Run `audit` for both cities. Require that each mapped home has exactly one of a visited business, a quiet use or none. Require no visited business in an apartment, no plate over 0.2 m² or 3.0 m above the ground, no home over its area or client limit, no two plates on one home and no sign on a home with `no-room`. For any city with at least 1,000 mapped eligible homes, compute the expected number E from the rate table and require the count within 4 × √E of it. For the full 100,680 homes that is 2,016 ± 180. While Kitchener has no eligible home, require the text `127 homes mapped, 0 eligible`, or the newer edition's count. Require a list of every home with a reason or `care-fallback`. Record R, E, RW and EW.

16. Milestone 5, speed and detail, own page. Compare `enable(true)` with `enable(false)` in three alternating pairs. `prime` freezes `performance.now`, so save the native function first. Draw 5 warm frames, then time 20 from just before `walk.render` to the end of a one-pixel read, sort them and use entries 10 and 19. First record the times without this item, because nobody has measured them. With 12 plates staged within 20 m of T, require at most 5,040 more triangles and 8 more draws, and at most 0.3 ms at entry 10 and 0.6 ms at entry 19. With a hair room and a music room staged, require at most 24,000 triangles and 24 draws of own pieces, and at most 0.8 ms and 1.6 ms. Those times are chosen. If runs without the item differ by more than a limit, report it as not measurable. Require at most 28.0 MB of images from `stats`. Time 10,000 mixed calls of `atHome`, `activityAt` and `slots`, and require under 50 ms, which is also chosen. Record T and TW.

17. Milestone 5, reduced detail. Stage one plate of each construction on a wall facing south at (14.2, 9.19, −940) on the test lot, one at a time. Put fixed cameras at (14.2, 9.19, −920) and (14.2, 9.19, −880), both with yaw 0 and pitch 0. They are 20 m and 60 m away with nothing solid between. At each, render once with `forceLevel` at the nearer level and once at the farther level, with frozen light and time. Require a difference of at most 2 of 255 in each colour channel at every pixel. Do the same for each kit piece at 8 m, from (14.2, 9.19, −932). If a pair fails, move the switch farther away. Then stage plates at 10 m and 40 m and require levels 0 and 1 together, which a shared `batch` would prevent. Record both images of each pair.

## Out of scope

- Clients and operators as moving people, their talk, prices, tips and skill belong to `personal-service-workers`, `job-tutor`, `job-hairdresser`, `job-daycare-worker` and `independent-professionals`.
- Bells, locks and being let in belong to `house-numbers-and-mailboxes` and `building-access-and-locks`, and booking to `phone-network-and-numbers` and `phone-gig-and-jobs-app`.
- Inspections and fines belong to `bylaw-enforcement` and `municipal-bylaw-rulebooks`.
- Daycare centres and the daycare room belong to `childcare-centres`, shop signs to `business-signage-family`, plain home offices to `home-offices-and-study-rooms` and lesson flyers to `campus-bulletin-boards-posters`. Commercial salons and clinics belong to their own items.
- Bed and breakfasts, which Kitchener lists as a home business, are left out. No item owns them today.
