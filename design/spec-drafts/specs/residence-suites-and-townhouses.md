# Residence suites and townhouses

## Summary

This item builds the inside of every university home that has its own kitchen. It covers UW Place, Mackenzie King Village (MKV), the New Residence Building (NRB), the United College graduate building, the Conrad Grebel apartments and the Columbia Lake Village (CLV) townhouses. It supplies fourteen floor plans based on the residences' own drawings, sizes and photographs, residence furniture, and rules for furnished and unfurnished homes. Each resident's cooking habit leaves traces in the kitchen. Missing food in a shared fridge leads to labels, then a note, then a locked box. The building items still own the outside shells, corridors and front doors.

## References

All pages were read on 24 December 2026, except where an entry says only a search summary was seen.

- [UW Place](https://uwaterloo.ca/campus-housing/residences/uwp): 1,650 residents, two-, three- and four-bedroom suites, one or two full baths, and the furniture list. Two-bedroom suites hold three people. Four-bedroom suites are only in Wellesley Court.- UW Place drawings: [court, three bedrooms](https://uwaterloo.ca/campus-housing/sites/default/files/uploads/images/uw_place_-_courts_-_3_bedrooms.jpg), [court, four bedrooms](https://uwaterloo.ca/campus-housing/sites/default/files/uploads/images/uw_place_-_courts_-_4_bedrooms.jpg), [Eby Hall](https://uwaterloo.ca/campus-housing/sites/default/files/uploads/images/uw_place_-_eby_hall_-_3_bedrooms.jpg) and [Beck Hall](https://uwaterloo.ca/campus-housing/sites/default/files/uploads/images/beckhalllofts.jpg). They set plans U3, U4, UE and UB.
- [MKV](https://uwaterloo.ca/campus-housing/residences/mkv): two wings of four floors, 40 students per floor, four bedrooms of about 3.3 × 2.4 m, two full washrooms, two storage closets, and the living and dining furniture. No plan is published.
- [NRB](https://uwaterloo.ca/campus-housing/traditional-style/new-residence-building): opens in 2027, floors 3 to 12, with four two-bedroom suites on each floor. It has a dimensioned suite drawing.
- [CLV North](https://uwaterloo.ca/campus-housing/suite-style/columbia-lake-village-north): 167 furnished graduate units and 82 unfurnished family units. Living room 192 sq ft, kitchen 91, main bedroom 151, second bedroom 91, basement 140, one and a half baths, washer and dryer, patio.
- [CLV South](https://uwaterloo.ca/campus-housing/suite-style/columbia-lake-village-south): 100 four-bedroom townhouses with one bath, a storage room, a patio and shared laundry. The page shows two floors.
- [Family housing contract 2026-27](https://uwaterloo.ca/campus-housing/sites/default/files/uploads/documents/2026-2027-family-housing-remediated.pdf), section 8.1: a family unit comes with a refrigerator, stove, washer, dryer and window coverings. Indoor furniture is not allowed on the patio.
- [United graduate building](https://uwaterloo.ca/united-college/live-at-united/graduate-building/accommodation-types): economy, one-, two- and three-bedroom drawings with sizes in feet. Suites are furnished. Apartments are unfurnished or have rented furniture.
- [Grebel accommodations](https://uwaterloo.ca/grebel/food-services-and-bookings/accommodations): four single bedrooms, a living room, a kitchen and one and a half baths. Eight apartments and 32 beds come from a search summary of the [college history](https://uwaterloo.ca/grebel/history-conrad-grebel-university-college).
- [Renison roommate agreement guide](https://uwaterloo.ca/renison-student-experience/sites/default/files/uploads/documents/roommate-agreement-guide-revised-august-2024.pdf): asks what may be shared, how the fridge is divided and who cleans.
- [The Tragedy of the Kitchen Sink](https://iwarrior.uwaterloo.ca/2026/06/03/52554/the-tragedy-of-the-kitchen-sink-why-roommate-contracts-always-implode/), The Iron Warrior, 3 June 2026: a student account of a burnt pan, daily delivery food, Sunday cleaning and rubbish taken out at 80% full.
- [Food Standards Agency survey](https://www.foodsafetynews.com/2023/01/students-putting-themselves-at-risk-of-food-poisoning-finds-survey/): 2,921 UK undergraduates in February 2022. About two thirds had food past its date (65% in a search summary), the same share kept leftovers over two days, and 37% left meat uncovered.
- [Penn State Collegian](https://www.psucollegian.com/archives/survey-finds-increase-in-roommate-stealing/article_e380018c-c97f-5f6d-b381-7a56f869baad.html): a search summary only. 52% of students had taken a roommate's supplies and 40% labelled their food.

In-game comparison: judge the furniture beside the approved `campus-bench` asset. Follow [direction](../direction.md), [kitchens](kitchens-generator.md), [container contents](container-contents.md), [interior runtime](enterable-interior-runtime.md), [housing registry](housing-registry.md) and [traditional rooms](residence-traditional-rooms.md).

## Player experience

I knock at a suite in Wellesley Court and one of four students lets me in. A hall runs between the bedrooms. At the end is a living room with a navy sofa, a square table and an oak kitchen. The counter tells me who lives here: a rice cooker, a rack of spices, three delivery bags. The sink holds a pan that nobody admits to.

I open the fridge. Each shelf has a name on tape. I take a yoghurt that is not mine. The next morning its owner looks for it, and everything on her shelf is labelled. I do it again and there is a note on the door. After a third time her food is in a small locked box.

At Columbia Lake I walk up to the bedrooms and down to the laundry of a three-floor townhouse. The family next door brought their own furniture and share the fridge without a single label. When they move out only the stove, fridge, washer, dryer and blinds remain.

I never have to eat, clean or keep anyone happy.

Two parts of this story wait for other items. Answering the door needs student-house-life and the building's real doors, and taking the yoghurt needs pick-up-and-hold and container-contents. The player can talk only to a person in `crowd.selected`, which excludes staged residents, so no check depends on conversation.

## Behaviour and numbers

### Which plan goes where

Lengths are in metres. "Clear" means between finished walls.

| Plan | Home | Beds | Baths | Clear room area | Basis |
|---|---|---|---|---|---|
| U3 | UW Place court, three bedrooms | 3 | 1 | 69.4 m² | Drawing |
| U4 | Wellesley Court, four bedrooms | 4 | 2 | 72.6 m² | Drawing, with diagonal walls squared |
| UE | Eby Hall, three bedrooms | 3 | 1 | 65.3 m² | Drawing, which wins over the page's 3.6 × 4.6 bedrooms. A mirrored kitchen is the second variant |
| UB | Beck Hall, two bedrooms | 3 | 1 | 46.3 m² | Drawing. B1 is a single and B2 a double |
| M4 | MKV, four bedrooms | 4 | 2 | 91.6 m² | Inferred from published room sizes and counts |
| N2 | NRB, two bedrooms | 2 | 1 | 34.0 m² | Dimensioned drawing |
| G4 | Grebel, four bedrooms | 4 | 1.5 | 91.2 m² | Inferred from the published room list |
| TE | United economy, two bedrooms, no living room | 2 | 1 | 40.8 m² | Dimensioned drawing |
| T1 | United, one bedroom | 1 | 1 | 40.6 m² | Dimensioned drawing |
| T2 | United, two bedrooms and study | 2 | 1 | 60.7 m² | Dimensioned drawing |
| T3 | United, three bedrooms | 3 | 1 | 67.0 m² | Dimensioned drawing |
| CN | CLV North, three floors | 2 | 1.5 | 35.3 + 35.0 + 34.8 m² | Published room areas and photographs |
| CS | CLV South, two floors | 4 | 1 | 50.8 + 50.7 m² | Published room list and photographs |

The mirrored Eby kitchen makes the fourteenth plan. The wishlist asks for three-floor townhouses, but the university documents three floors only for CLV North, so CLV South has two.

### Floor plans

In the listing, x runs right and y runs down the page. `B1=0-3x0-3.8` is a room from x 0 to 3 and y 0 to 3.8. A plus sign joins rectangles into one room. A minus sign and brackets mark a closet inside the room. `B1>HA@x3:2.6-3.4` is a doorway from B1 to the hall on the wall at x 3, between y 2.6 and 3.4. Windows use the same form. Partitions are 0.10 thick in the listing, a chosen thickness. `OUT` is the front door or, in CNm, also the patio door.

B is bedroom, C closet, ST and S storage, HA, HW and HE halls, BA and W bath, HB half bath, MA the joined living, dining and cooking room, LI living, KI kitchen, DI dining, EN entry, SB study bay, SU study, CC coat closet, LO lobby, RM basement room, LA laundry, US under-stair store, SR stair, and SH and SG shafts.

```text
U3
 rooms B1=3.48-6.45x0-3.55-(5-6.45x0-0.62) B2=3.48-6.45x3.65-6.55 C2=5.05-6.45x6.65-7.2 ST=3.48-4.95x6.65-7.2 B3=6.55-9.5x0-2.6 C3=7.75-9.5x2.7-3.25 HA=6.55-7.65x2.7-6.65 BA=7.75-9.5x3.35-6.05 SH=7.75-9.5x6.15-6.55 MA=0-3.38x6.65-10.05+3.38-9.5x7.3-10.05+6.55-9.5x6.65-7.3
 doors B1>HA@x6.45:2.75-3.51 B2>HA@x6.45:3.75-4.51 B3>HA@y2.6:6.72-7.48 BA>HA@x7.65:4.2-4.96 MA>OUT@y10.05:5.4-6.3 HA>MA@y6.65:6.55-7.65 ST>MA@y7.2:3.8-4.56 C2>B2@y6.55:5.2-6.3 C3>B3@y2.6:7.9-9.1
 windows B1@x3.48:0.8-2.6 B2@x3.48:4.2-6 B3@y0:7.2-8.9 BA@x9.5:4.6-5.2 MA@y6.65:0.8-2.8
U4
 rooms B1=0-3.05x0-4.05-(0-0.7x1.6-3.1) B2=3.15-5.95x0-3.1-(5.25-5.95x1.55-3.1) B3=0-3.05x4.15-6.55 C4=0-1.45x6.65-7.2 C3=1.55-3.05x6.65-7.2 B4=0-3.05x7.3-9.9 HA=3.15-4.15x3.2-9.9 W1=4.25-5.95x3.2-5 W2=4.25-5.95x5.1-6.9 MA=6.3-9.3x4.6-7+4.25-9.3x7-9.9-(4.25-5x9.2-9.9)
 doors B1>HA@x3.05:3.26-4.02 B2>HA@y3.1:3.2-3.96 B3>HA@x3.05:5-5.76 B4>HA@x3.05:7.5-8.26 W1>HA@x4.15:3.7-4.46 W2>HA@x4.15:5.6-6.36 MA>HA@x4.15:7.05-8.2 HA>OUT@y9.9:3.2-4.06 C3>B3@y6.55:1.7-2.9 C4>B4@y7.2:0.1-1.3
 windows B1@y0:0.8-2.4 B2@y0:3.8-5.3 B3@x0:4.5-6.1 B4@x0:7.8-9.4 MA@y4.6:6.8-8.8
UE
 rooms B1=0-2.85x0-4.6 B2=2.95-5.75x0-2.8+2.95-3.95x2.8-4.6-(5.1-5.75x1.7-2.8) B3=5.85-7.5x0-2.9+4.05-7.5x2.9-4.6+7.5-9.45x2.05-4.6-(5-6.4x3.95-4.6) MA=0-5x4.7-6.6+0-3.65x6.6-9.8 ST=3.75-4.8x6.7-8.3 BA=5.1-7.5x4.7-6.4
 doors ST>MA@x3.65:7-7.76 BA>MA@x5:4.95-5.71 B1>MA@y4.6:1.9-2.66 B2>MA@y4.6:3.05-3.81 B3>MA@y4.6:4.15-4.91 MA>OUT@y9.8:2.6-3.5
 windows B1@y0:0.6-2.2 B2@y0:3.5-5.1 B3@y0:6-7.3 B3@x9.45:2.6-4.2
UB
 rooms B1=0-3x0-3.8-(0-1x3.2-3.8) B2=3.1-6.25x0-3.8-(4.2-6x3.2-3.8) SB=6.35-7.9x1.75-3.8 MA=0-4.1x3.9-5.9+0-3.2x5.9-8.2 ST=3.3-4.1x6.4-7.7 BA=4.2-6.25x3.9-5.45
 doors SB>B2@x6.25:2-2.76 ST>MA@x3.2:6.5-7.26 BA>MA@x4.1:4-4.76 B1>MA@y3.8:2.2-2.96 B2>MA@y3.8:3.2-3.96 MA>OUT@y8.2:2.3-3.16
 windows B1@y0:0.7-2.3 B2@y0:3.9-5.5 SB@x7.9:2.2-3.4 MA@x0:4.1-5.5
M4
 rooms B1=0-2.4x0-3.3 B2=2.5-4.9x0-3.3 B3=8.9-11.3x0-3.3 B4=11.4-13.8x0-3.3 MA=5-8.8x0-8 HW=0-4.9x3.4-4.4 HE=8.9-13.8x3.4-4.4 W1=0-2.7x4.5-6.6 S1=2.8-3.9x4.5-6.6 SH=4-4.9x4.5-6.6 W2=11.1-13.8x4.5-6.6 S2=9.9-11x4.5-6.6 SG=8.9-9.8x4.5-6.6
 doors B1>HW@y3.3:1.5-2.26 B2>HW@y3.3:2.6-3.36 B3>HE@y3.3:10.44-11.2 B4>HE@y3.3:11.54-12.3 HW>MA@x4.9:3.4-4.4 HE>MA@x8.8:3.4-4.4 W1>HW@y4.4:1.7-2.46 S1>HW@y4.4:2.95-3.71 W2>HE@y4.4:11.34-12.1 S2>HE@y4.4:10.09-10.85 MA>OUT@y8:7.3-8.16
 windows B1@y0:0.5-1.9 B2@y0:3-4.4 B3@y0:9.4-10.8 B4@y0:11.9-13.3 MA@y0:5.8-8
N2
 rooms BA=0-2.48x0-2.36 MA=0-4.11x2.46-4.74+2.58-4.11x0-2.46 B1=4.21-7.44x0-2.29 B2=4.21-7.44x2.39-4.74
 doors B1>MA@x4.11:1.4-2.16 B2>MA@x4.11:2.6-3.36 BA>MA@x2.48:0.8-1.56 MA>OUT@y0:2.9-3.76
 windows B1@x7.44:0.5-1.8 B2@x7.44:2.9-4.2 B2@y4.74:5.2-6.6 MA@y4.74:1.8-3.4
G4
 rooms B1=0-3x0-3.5 BA=0-3x3.6-5.3 B2=0-3x5.4-8.9 MA=3.1-7.5x0-8.9 B3=7.6-10.6x0-3.5 HB=7.6-8.9x3.6-5.3 ST=9-10.6x3.6-5.3 B4=7.6-10.6x5.4-8.9
 doors B1>MA@x3:2.6-3.36 BA>MA@x3:4.1-4.86 B2>MA@x3:5.5-6.26 B3>MA@x7.5:2.6-3.36 HB>MA@x7.5:4.1-4.86 B4>MA@x7.5:5.5-6.26 ST>B4@y5.3:9.4-10.16 MA>OUT@y8.9:5.9-6.76
 windows B1@y0:0.6-2.4 B3@y0:8.2-10 MA@y0:3.8-6.8 B2@y8.9:0.6-2.4 B4@y8.9:8.2-10
T1
 rooms MA=0-3.1x0-6.68+3.1-4.45x0-1.55 CC=3.2-4.45x1.65-3.3 BA=4.55-6.3x0-2.35 C1=4.55-6.3x2.45-3.3 B1=3.2-6.3x3.4-6.68
 doors B1>MA@x3.1:3.5-4.26 BA>MA@x4.45:0.4-1.16 CC>MA@x3.1:2-2.76 C1>B1@y3.3:4.8-6 MA>OUT@y0:3.35-4.21
 windows MA@y6.68:0.6-2.6 B1@y6.68:3.8-5.6
TE
 rooms MA=0-3.1x0-2.62+3.1-4.45x0-3.33 B1=0-3.1x2.72-6.71 B2=3.2-6.3x3.43-6.71 BA=4.55-6.3x0-2.4 C2=4.55-6.3x2.5-3.33
 doors B1>MA@y2.62:1.6-2.36 B2>MA@y3.33:3.45-4.21 BA>MA@x4.45:0.9-1.66 C2>B2@y3.33:4.8-6 MA>OUT@y0:3.35-4.21
 windows B1@y6.71:0.6-2.4 B2@y6.71:3.8-5.6
T2
 rooms MA=6.22-9.57x0-6.61+5.1-6.22x0-1.67 HA=1.7-6.22x1.67-2.65 BA=0-1.6x0-2.65 SU=1.7-3.68x0-1.57 ST=3.78-5x0-1.57 B1=0-3.3x3.31-6.61+2.4-3.3x2.75-3.31 C1=0-2.3x2.75-3.21 B2=3.4-6.12x2.75-6.61-(4.4-6.12x2.75-3.41)
 doors BA>HA@x1.6:1.75-2.51 SU>HA@y1.57:2.3-3.06 ST>HA@y1.57:4-4.76 B1>HA@y2.65:2.45-3.21 B2>HA@y2.65:3.5-4.26 HA>MA@x6.22:1.67-2.65 C1>B1@y3.21:0.4-1.6 MA>OUT@y0:5.2-6.06
 windows B1@y6.61:0.8-2.6 B2@y6.61:3.9-5.6 MA@y6.61:6.8-9
T3
 rooms MA=3.4-6.45x0-7.77+1.6-3.4x0-1.55 CC=1.6-3.3x1.65-2.2 BA=0-3.3x2.3-4.06 B1=0-3.3x4.16-7.77 LO=6.45-7.9x2.74-4.62 B2=6.55-9.57x0-2.64 C2=8-9.57x2.74-3.4 B3=6.83-9.57x4.72-7.77 C3=8-9.57x3.5-4.62
 doors BA>MA@x3.3:3-3.76 CC>MA@x3.3:1.65-2.2 B1>MA@x3.3:4.3-5.06 LO>MA@x6.45:2.74-4.62 B2>LO@y2.64:6.9-7.66 B3>LO@y4.62:6.9-7.66 C2>B2@y2.64:8.2-9.4 C3>B3@y4.62:8.2-9.4 MA>OUT@y0:2-2.86
 windows B1@y7.77:0.8-2.6 MA@y7.77:3.9-5.9 B3@y7.77:7.2-9.2 B2@y0:7.2-9
CNm
 rooms LI=0-4.4x0-4.05 KI=0-2.04x4.15-8.3 HA=2.14-3.35x4.15-8.3+3.35-4.4x7.465-8.3 SR=3.45-4.4x4.15-7.465
 doors LI>OUT@y0:2.5-4 HA>OUT@y8.3:2.35-3.26 LI>HA@y4.05:2.3-3.2 KI>HA@x2.04:4.3-5.2 SR>LI@y4.05:3.5-4.26
 windows LI@y0:0.4-2 KI@y8.3:0.4-1.6
CNu
 rooms B1=0-4.4x0-3.18-(0-1.8x2.58-3.18) BA=0-2.2x3.28-5.68 HA=2.3-3.35x3.28-5.68+3.35-4.4x3.28-4.15 B2=0-3.35x5.78-8.3 SR=3.45-4.4x4.15-7.465 C2=3.45-4.4x7.565-8.3
 doors B1>HA@y3.18:2.4-3.16 BA>HA@x2.2:3.6-4.36 B2>HA@y5.68:2.45-3.21 C2>B2@x3.35:7.6-8.25
 windows B1@y0:1.2-3.2 B2@y8.3:0.7-2.6
CNb
 rooms RM=0-4.4x0-2.95 HB=0-2.2x3.05-4.7 LA=0-2.2x4.8-8.3 HA=2.3-3.35x3.05-8.3+3.35-4.4x7.465-8.3 US=3.45-4.4x3.05-4.05 SR=3.45-4.4x4.15-7.465
 doors RM>HA@y2.95:2.4-3.2 HB>HA@x2.2:3.4-4.16 LA>HA@x2.2:5.2-5.96 US>HA@x3.35:3.2-3.96
 windows RM@y0:1.4-2.4
CSg
 rooms LI=0-3.2x0-6 KI=3.3-5.5x0-3.45 DI=5.6-8.8x0-3.45 EN=5.6-7.3x3.55-6 ST=7.4-8.8x3.55-6 SR=3.3-5.5x3.55-6
 doors KI>LI@x3.2:1.2-2.1 KI>DI@x5.5:1.2-2.1 DI>EN@y3.45:5.9-6.8 EN>OUT@y6:6-6.9 ST>EN@x7.3:4.2-4.96 KI>SR@y3.45:4.45-5.45
 windows LI@y0:0.6-2.6 DI@y0:6.2-8.2 LI@y6:0.6-2.6
CSu
 rooms B1=0-3.2x0-2.6-(0-1.2x2-2.6) B2=0-3.2x2.7-6-(0-1.2x2.7-3.3) BA=3.3-5.5x0-1.65 HA=3.3-5.5x1.75-3.55 SR=3.3-5.5x3.55-6 B3=5.6-8.8x0-2.6-(7.6-8.8x2-2.6) B4=5.6-8.8x2.7-6-(7.6-8.8x2.7-3.3)
 doors B1>HA@x3.2:1.8-2.56 B2>HA@x3.2:2.76-3.52 B3>HA@x5.5:1.8-2.56 B4>HA@x5.5:2.76-3.52 BA>HA@y1.65:4-4.76
 windows B1@y0:0.8-2.4 B2@y6:0.8-2.4 BA@y0:4-4.8 B3@y0:6.4-8 B4@y6:6.4-8
```

A script on 24 December 2026 checked this listing for overlaps, doorways off a room edge, blocked windows, unreachable rooms and passage doors under 0.76, and found none. In every bedroom it also placed one twin bed, one desk with 0.60 of chair space and one dresser with 0.40 in front, per person, without blocking the door. UB's B2 took two of each. The CS stair doorway was later moved to the kitchen, because the entry met the stair under its half landing.

**Walls and doors in interior-shell-kit.** One kit `Plan` is a single wall edge with an optional floor and ceiling, so a room needs one call per edge. Its drywall partition is 114.4 mm thick, not 100. Centre it on the listed gap, so each face stands 7.2 mm inside the listed room. Areas in this spec are of the listing.

The kit makes openings only 768, 818.8 or 812.8 mm wide, and hangs a leaf only at its standard heights. Use the 768 mm opening, centred, for every listed 0.76 doorway. The kit needs 57 mm of wall on each side, measured on that wall edge, so shift a door by up to 35 mm where needed. The B1 doors of U3 and U4 and the four bedroom doors of CSu have only 41 mm each side where the rooms meet. Omit the casing leg there. Every other width, including closet fronts, is a `wallCuts` gap with no leaf, which is chosen. Front doors belong to the building item, and the stage uses a plain leaf.

E does nothing at a kit door today. It moves only through `sampleDoor`, and door-handling binds only exterior doors. Milestone 1 registers one interaction-arbitration offer for each suite door, with a reach of 1.2 m, and calls `sampleDoor` with the bodies nearby as `obstacles`. Bedroom, closet and bath doors swing into the smaller room, and the CN basement door swings into the living room.

Clear height is 2.40, except 2.60 in N2 and 2.50 in G4. These are chosen to fit the mapped storeys: 37.44 ÷ 12 = 3.12 in the towers, about 8.69 ÷ 3 = 2.90 in the courts and (39.44 − 6.976) ÷ 10 = 3.246 in NRB.

**Stairs.** CN has 2.65 between floors, with 14 risers of 0.1893 and 13 treads of 0.255, so each flight is 3.315 long. The upper flight climbs from y 7.465 to y 4.15. The basement flight lies directly under it, behind the door from the living room, and descends the other way, from y 4.15 to y 7.465. Clear height between the two flights is 2.65 less 0.20 of structure, or 2.45. CS has a U-shaped stair with two flights of six treads and seven risers. Each flight is 1.05 wide and the landing is 0.86 deep, from y 5.14 to y 6.00. Treads are 0.265, so the depth is 6 × 0.265 + 0.86 = 2.45, exactly the space. The lower flight runs from the kitchen doorway down the page at x 4.45 to 5.50, and the upper flight returns at x 3.30 to 4.35 to the upper hall. These sizes are chosen.

Register each flight as a `Flight` in `src/physics.ts`. The player controller refuses a flight steeper than 40° or with `rise / treads` above 0.20 m, and there `treads` must hold the number of risers. CN uses 14, or 0.1893 m, at atan(2.65 ÷ 3.315) = 38.6°. CS uses 7 for each flight, at atan(1.325 ÷ 1.59) = 39.8°.
**Kitchen places.** Each kitchen gets one fridge, one range, one sink and one counter run. The aisle is at least 0.90.

| Plan | Cooking area | Run |
|---|---|---|
| U3 | 6.9-9.5 × 6.65-10.05 | Right wall, with a short return at y 10.05 |
| U4 | 4.25-9.3 × 7.9-9.9 | Bottom wall from x 5.1 to 9.2, fridge at the left |
| UE | 0-2.4 × 6.9-9.8 | U shape. The variant swaps fridge and sink |
| UB | 0-2.2 × 5.7-8.2 | U shape. 2.20 − 2 × 0.635 leaves a 0.93 aisle |
| M4 | 5.0-6.9 × 4.5-7.9 | Left wall, with a pantry cabinet at the end |
| N2 | 0-1.7 × 2.46-4.74 | Left wall, in the order fridge, sink, stove |
| G4 | 3.1-5.6 × 5.9-8.9 | L shape with a pass-through to the living room |
| T1 and TE | 0-3.1 × 0-2.62 | L shape on the left and top walls |
| T2 | 6.22-9.57 × 0-3.5 | L shape on the right and top walls |
| T3 | 3.4-6.45 × 0-3.43 | Top wall from x 4.3, which keeps the way in from the entry clear |
| CNm | 0-2.04 × 4.15-8.3 | Left wall, with the sink under the window at y 8.3 |
| CSg | 3.3-5.5 × 0-3.45 | Top wall and both side returns up to y 1.1. All three openings stay clear |

**Fitting a real building.** The building item supplies outlines, windows and doors, and its positions win. A plan may be mirrored or turned by quarter turns. Never scale it. Only the living side may grow or shrink, by up to a chosen 0.30 that keeps the drawing's proportions. Move a window along its wall to meet the facade, but keep 0.10 between glass and any partition. If the plan still does not fit, refuse the unit and list it as unplaced.

### Furniture

Every student bedroom has a twin bed, desk, desk chair, dresser, closet, lamp and waste basket per person, as on the UW Place list. The common rooms are as follows.

| Home | Common furniture supplied by the residence |
|---|---|
| UW Place | One sofa, two lounge chairs, two end tables, one table and one dining chair per person |
| MKV | One love seat, two lounge chairs, two end tables, one table and four chairs, bookshelves |
| NRB | One table and two chairs. The living area is too small for a sofa beside the 1.7 kitchen strip |
| Grebel | One sofa, two lounge chairs, one low table, one table and four chairs |
| United suites, TE | One table and two chairs in the kitchen |
| CLV North graduate | One sofa, two end tables, one low table, one table and two chairs |
| CLV South | One sofa, one low table, two end tables, one table and four chairs |

The NRB and TE counts are chosen to fit. The rest come from the pages and photographs.

Place furniture in this order: beds, desks, dressers, sofa, table, chairs, then small tables. A bed stands with one long side or its head against a wall. A desk goes under or beside a window when one is free. Keep a route 0.75 wide from every door to every bed, seat and appliance, for a body 0.60 wide. Pick a valid layout from the unit's seed. Two units of one plan on the same floor must differ if a second valid layout exists.

**Unfurnished homes.** The 82 CLV North family units, and T1, T2 and T3 apartments, start with only a fridge, a stove and window coverings. CLV North units also have a washer and dryer. The furniture belongs to the household, comes from room-furnishing-generator, and arrives and leaves with it. In United apartments, a chosen 25% of households rent the residence furniture instead, because the page offers rental without a count. Indoor furniture never stands on a patio.

**Between tenancies.** Residence furniture stays, mattresses are bare, closets are empty and the fridge is empty with its door shut. An unfurnished unit is empty apart from its appliances and coverings.

### Cooking habits

Each student gets one habit from the resident's stable ID. Weights are chosen. First-year students at MKV get more of the last two.

| Habit | UW Place, NRB, Grebel, United, CLV | MKV | Traces in the kitchen |
|---|---|---|---|
| Cooks | 30% | 15% | Spice rack, oil bottle beside the hob, own knife and pan, used range |
| Batch | 20% | 10% | Rice cooker, stack of three to six tubs on the shelf |
| Quick | 30% | 40% | Noodle packets, cereal, a bowl and spoon in the sink |
| Orders | 20% | 35% | One to six delivery bags folded by the bin, sauce packets, a nearly empty shelf |

A family has one habit for the whole home, 60% cooks and 40% batch, chosen because families have more shared meals. When a student's culture preferences are available, they pick which spices and staples appear. They never change the habit.

The kitchen's condition is tidy, used or neglected, with chosen weights 25, 50 and 25 for students and 60, 40 and 0 for families. The kitchens item turns it into dirty dishes: the smaller of 24 and residents × 1, 2 or 4. Four students in a neglected suite have 4 × 4 = 16. Dish number i belongs to student i mod n, so the player can work out whose pan it is.

In 40% of student suites a one-page agreement hangs beside the fridge. The share is chosen. It lists shared items, shelf names and "Clean: Sunday. Bin: at 80%". It is a small sheet, 216 × 279 mm.

### Shared fridges

A fridge follows one of three rules.

- **Pooled.** Everything belongs to everyone. Families and couples always use it, and so does a suite where every pair are friends. `Relationships.read(a, b)` works in one direction, so a pair are friends when both directions give the stage `friend`, `close friend` or `partner`. A pair is not known when either direction is undefined or has `met` false.
- **Shelves and shared basics.** Each person has a shelf. Milk, eggs and condiments in the door are common.
- **Shelves.** Everything has one owner.

When any pair is not known, use weights 10, 25 and 65 in that order. They are chosen so that most suites can argue. A fresh compartment 1,000 mm high gives four people 250 mm each, three people 333 mm and two people 500 mm.

On the first day of a student household:

- 40% of residents label their food, from the Collegian summary. A label is a strip of masking tape 60 × 18 mm with a first name.
- 65% of residents have one item past its date, and the same share have leftovers over two days old.
- 37% have one uncovered item.
- The last two rules need hooks that do not exist. Container-contents never issues food past its date, and food-and-drink-items has no uncovered state. Ask container-contents for an issue age and food-and-drink-items for an uncovered look. Until then list the chosen items in `kitchen(unit)` and draw them as ordinary food.
- Container-contents fixes the quantity. Four people have 2 cartons, 2 tubs, 5 produce items, 1 cold box and 4 drinks, 14 units in all.

**Borrowing.** Each resident has a 0.52 chance of being a borrower, from the Collegian summary. A borrower takes at most one unit in seven days, a chosen limit. They take from the fullest shelf that is not their own when they next open the fridge. Nothing is taken from a pooled fridge.

**What happens when food goes missing.** Owners notice at the fridge looks of container-contents, at 07:30, 12:30 and 18:00. That item's `missed` event cannot drive these steps, because it is not sent when a present housemate admits to the borrowing and its classes B and C ignore many losses. This item compares for itself. At each look of an owner who is at home by container-contents' rule, count that owner's food on their shelf by kind. A loss is a kind whose count has fallen since their last look by more than the units the owner took, read from the `actor` of Inventory's commit events. Several items missing at one look are one loss. Container-contents still decides its own event, memories and questions, and this item writes no resident memory.

Nothing can lift an object out of a fridge today. Until pick-up-and-hold and container-contents allow it, only the test control moves food, by a real Inventory commit. Each affected resident moves along these steps.

| Step | When | What the player sees |
|---|---|---|
| 0, calm | Start | Shelves as set |
| 1, labels | First loss | All of this person's food has tape labels |
| 2, note | Second loss within 14 days of the last | A handwritten note, 76 × 76 mm, on the fridge door |
| 3, locked box | Third loss within 14 days of the last | A clear box, 300 × 200 × 180 mm, with a small padlock on their shelf. The note is replaced by a rules sheet |

After 14 days without a loss, a person moves down one step. The 14 days (20,160 game minutes) and three steps are chosen, so that a player who returns weekly sees progress. Changes happen only when no one can see the fridge interior or door, except that a resident may put the note up by hand in view.

The player's thefts count like a housemate's. Putting the item back before the next look prevents the loss. So does a replacement of the same kind on the owner's shelf, whoever owns it. The owner blames a person only on evidence supplied by container-contents, which has no named thief in its loss record today. Without it the note is addressed to "whoever". Notes come from a list of at least 24 lines in localized text, with the item's name filled in, such as "To whoever ate my yoghurt: I counted." A suite uses them in seeded order, so none repeats until all have been used.

Pressing E at a note, rules sheet or agreement shows it close up. Pressing E again puts it back.

This item reports the step through `on` and `kitchen`. Gossip carries only the station shove story, so no neighbour hears of it. It does not change friendships or start arguments.

## States and edge cases

| State | What happens |
|---|---|
| Planned | The unit has rooms, doors, windows and bed keys, but no visible objects |
| Preparing | Shell, furniture and contents load. The front door stays shut and the window keeps its earlier view |
| Ready | Everything is published together in one update |
| Lived in | Traces, food and fridge steps follow the household |
| Between tenancies | Furnished or bare, as described above |
| Released | Nothing remains loaded. Changed facts are saved |

- **Part of the load fails.** If any wall, stair, door or collision part fails, publish nothing and keep the front door locked. None of this may throw from `setup`, because one feature that fails there stops every feature and the map. Load models and saves after setup, inside `prepare`. If one furniture model fails, use a plain box-built version with the same size and collision, count it in `audit()` and retry on the next preparation. If a trace or note fails, leave it out and continue.
- **Cancelled or restarted.** Every preparation has a generation number. A result from an older generation is thrown away and its memory released once.
- **Two requests for one unit** share one preparation. It is cancelled only when both have been withdrawn.
- **The player is inside when the household changes.** Keep the old objects until the player has left and no camera sees in. Then change them in one update. Never move furniture that the player stands or sits on.
- **The player lives in a suite.** Their shelf and cupboard hold only what they own. Housemates may borrow from it at the same rate, and nothing labels it for them.
- **A resident moves out.** Their dishes, food, labels, note and box leave. A new resident starts at step 0.
- **One person remains.** The fridge becomes pooled, and labels go at the next unseen change.
- **Two people reach step 2.** The door holds at most three notes, newest on top.- **Food box damaged or stolen.** The box is an ordinary owned object. Breaking it or taking it whole counts as one loss.
- **Power cut or fridge unplugged.** Food ages under its own item. Fridge rules do not change.
- **Clock jumps.** After sleep or a time change, process at most the last 14 days of looks, in order.- **NRB before opening.** It is a building site in the 2026 map. Its 40 suites stay planned but unavailable until the new-residence-building item reports the 2027 opening.
- **Reload.** The same seed and household give the same layout, habits and fridge rule. Save only changed units, as JSON in this item's own record: each resident's step, last loss time and note line, each moved piece of furniture, and the last receipt number of each reporting source. The chosen limit is 48 bytes for the unit key, 40 × 4 residents, 32 × 26 moved pieces and 24 × 4 sources, or 48 + 160 + 832 + 96 = 1,136 bytes. The host's `checkpoint` writes the whole record and does nothing while the host is starting or paused, so call it once per change. Staged units and test households vanish on reload, so stage the same input again. If the save is unreadable, start from the seed and report it once.
- **A second player or resident takes the same unit at once.** Inventory accepts one commit. The other gets nothing and causes no loss.

## Interfaces

Put code in `src/things/residence-suites-and-townhouses/`, Blender sources in `tools/things/residence-suites-and-townhouses/` and exports in `public/assets/things/residence-suites-and-townhouses/`. The descriptor has version 1 and world scope.

A missing, repeated or circular ID in `requires` stops the feature host, and `ctx.get` throws for an ID that is not listed. List only items that have code: `material-library`, `interior-shell-kit`, `inventory-and-ownership`, `food-and-drink-items`, `relationships`, `resident-model`, `game-clock`, `save-state`, `level-of-detail`, `localized-text-system`, `interaction-arbitration` and `physics-and-ragdoll`. Catch and report errors in this item's own `setup` and `update`. Asset-pipeline returns no service, so import its functions. An item built later lists this one in its own `requires` and calls `Suites.connect`.

Resident commits take 150 to 300 ms today, as the container-contents spec measured, so this item makes none. Inventory registrations also run listeners, so register at most one suite per frame, before `ready`.

### What this item provides

The service is `Suites`.

- `types()` returns the plans with rooms, doors, windows, kitchen area, beds and basis.
- `programme(building)` returns the units with plan, floor, bed keys, and whether each fact is published, inferred, chosen or unknown.
- `supply(building, revision, units)` takes real outlines, windows, doors, floors and orientation from a building item. It replaces that building's fallback as a whole. An older revision is ignored.
- `prepare(unit, signal)` returns a lease with `ready` and `release`.
- `furnish(unit, mode)` accepts `furnished`, `unfurnished` or `bare`.
- `kitchen(unit)` returns condition, habits, fridge rule and each resident's step.
- `report(unit, event)` accepts `cooked`, `cleaned`, `ordered` and `agreement` from later items, each with a receipt made of a source name and a rising whole number. A number at or below that source's saved one changes nothing.
- `connect(role, service)` joins an item that was installed later, and returns a function that disconnects it. The roles are `runtime`, `housing`, `layout`, `kitchens`, `bathrooms`, `laundry`, `contents`, `beds`, `furnishings`, and one for each trace prop.
- `on(event, listener)` sends `ready`, `changed`, `step`, `failed` and `released`, after the new state can be read. Call each listener in its own `try` and never wait for one.
- An unknown plan, mode, event, role or unit throws with its name.
- `audit()` lists units, beds, refused and unplaced units, and substitutes. `stats()` gives leases, listeners and memory.

### What this item uses

| Item | Use | Until it exists |
|---|---|---|
| enterable-interior-runtime | `register` with the authored plans, `prepare`, `apply` and `on`. It decides when a unit is loaded: requested at 74 m, ready by 60 m, released past 87 m | Real doors stay as they are. The test stage builds one unit at a time |
| housing-registry | `building`, `unit`, `occupants`, `door` and `subscribe` | Fixed test households |
| asset-pipeline | `readAsset`, `loadLevel`, `partsFor`, `shapesFor` and `socketsFor` | Has code |
| material-library | `describe` and `bind` for wood, metal, plastic, fabric and stone, in clean, used and worn states | Has code |
| inventory-and-ownership | `register`, `preview`, `commit` and `subscribe`. Residence furniture belongs to the residence, personal items to the resident | Has code |
| interior-layout-generator | Pass fixed rooms as an `anchors` list. Its spec has no such field, so request it. Otherwise call only `validate` on the plan | Use this item's own checks |
| kitchens-generator | `plan` with the cooking area, residents and condition, then `setDishes` | A plain run: fridge 762 × 1,681 mm, range and base units 0.635 deep |
| bathrooms-generator | It lists this item in its `requires` and calls our `connect('bathrooms')`. We pass each listed bath to its layout request, and read `rooms` and `room`. Its `connect` has no role for suites, so never call it | Plain toilet, sink and bath or shower |
| entries-halls-and-laundry | Washer and dryer in CLV North | Plain boxes 0.69 wide, 0.80 deep and 0.98 high, a chosen common size |
| container-contents | Its issued food and `restocked`. It already gives copy j to member j mod n. Its `register` takes definitions and role rows, not a fridge rule or owners, so request a rule field for pooled and shared-basics fridges | Milestone 5 registers its own test food in Inventory. No resident borrows |
| beds-and-bedroom-furniture | `place` and `setBedding` for beds | This item's own twin bed, deleted when that item arrives |
| room-furnishing-generator | Furniture for unfurnished homes. Register furnished suites as authored, so that it never adds to them | Unfurnished homes stay bare |
| furniture-asset-contract | Seat, sleep and storage points on each model | Collision only |
| interior-shell-kit | `planShell`, `planRooms`, `request`, `openShell` and `sampleDoor` | Has code. No other source file uses it yet |
| level-of-detail | `registerPart` and `registerOpening` | Has code |
| relationships and resident-model | `read`, and household members | Has code. No residence has a household today, so use the test households |
| physics-and-ragdoll | Fixed floors, walls and furniture bodies | Has code |
| interaction-arbitration | `register` one provider for doors, fridges, notes and sheets | Has code |

The kitchens spec leaves residence kitchens out of its coverage, so this item makes the request and registers the result. It asks for the top-freezer, coil-range fixtures in most residences and the bottom-freezer, smooth-top set in NRB. If `plan` returns a rejection such as `kitchen-too-small`, which has not been tried on these areas, use the plain run and count it in `audit()`.

The traditional rooms spec lists footprints 145078340, 145078401, 145078448 and 145078454 as Ron Eydt Village. In `campus.json` they are Wilmot, Wellesley, Waterloo and Woolwich Courts of UW Place. Until that list is corrected, this item's claim wins and a second claim is logged.

### What dependents get

- **uw-place, mackenzie-king-village, new-residence-building, united-college, conrad-grebel and columbia-lake-village** call `programme` and then `supply`. They own shells, corridors, front doors, windows and the number of each plan per floor.
- **student-house-life** owns when people cook, clean and order, and calls `report`.
- **social-roommates and quest-roommate-dispute** listen for `step` and read `kitchen`. They own arguments, blame and settlement. To end a dispute they call `report` with `agreement`, which sets every resident to step 0.
- **kitchenware-and-pantry, kitchen-appliances and hobby-cooking** replace the plain trace items by role through `connect`.
- **residence-common-spaces** owns shared laundry, floor lounges and Don doors. **residence-traditional-rooms** owns NRB's and United's ordinary bedrooms.

### Existing code

Keep all of it.

- `src/city-residence.ts`, `src/city-mkv-plan.ts`, `src/city-mkv-room.ts`, `src/city-mkv-shell.ts`, `src/west-grebel-apts.ts`, `src/west-grebel-plan.ts` and `src/west-united.ts` draw shells and common rooms and hold no suites.
- `src/interiors.ts`, `src/room.ts` and `src/layout.ts` stay in use. Do not set `visit` on a residence block, because that would load a generic interior. Interior-shell-kit also refuses a block that has `visit`, `shop` or a live room.

## Coverage

| Block | ID | Plans | Units | Beds |
|---|---|---|---|---|
| Beck Hall | 143668849 | UB | 106, from a search summary of the suite-style page | 318 |
| Eby Hall | 45845764 | UE and its variant | Unknown | Unknown |
| Wilmot, Waterloo and Woolwich Courts | 145078340, 145078448, 145078454 | U3 | Unknown | Unknown |
| Wellesley Court | 145078401 | U3 and U4 | Unknown | Unknown |
| Mackenzie King Village | 148285604 | M4 | 80 = 2 wings × 4 floors × 10 | 320 |
| New Residence Building | 1581001101 | N2 | 40 = 4 × 10 floors, 3 to 12 | 80 |
| Conrad Grebel Apartments | 130345096 | G4 | 8 | 32 |
| United Graduate Apartments | 102691857 | TE, T1, T2, T3 | Unknown | Unknown |
| CLV North, blocks 4601 to 4635 | No map block | CN | 249 = 167 furnished + 82 family | 334 student beds |
| CLV South, blocks 43A to 43Q, without I and O | No map block | CS | 100 | 400 |

Known units are 106 + 80 + 40 + 8 + 249 + 100 = 583. Known student beds are 318 + 320 + 80 + 32 + 334 + 400 = 1,484, with 82 family homes besides. `programme` labels these four facts as unsettled.

- **UW Place mix.** The pages give 1,650 residents but no count of each suite type. The uw-place item supplies it. The fallback adds only Beck Hall.
- **United counts.** No page gives them. The united-college item supplies them.
- **Grebel.** The mapped shell has two wings of three storeys, or six wing-floors for eight apartments. The conrad-grebel item places them, and any that do not fit are listed as unplaced.
- **Columbia Lake.** The campus map has no blocks for it. The building survey has 35 north and 15 south. When the building item gives no split, use 4 × 8 + 31 × 7 = 249 for the north and 10 × 7 + 5 × 6 = 100 for the south, a chosen even split. Until columbia-lake-village supplies shells, they exist only on the test stage.

## Art direction

**Look.** The kitchen and sofa alone should identify the residence. Colours are chosen by eye from the photographs, in sRGB.

| Residence | Kitchen | Living room |
|---|---|---|
| UW Place | Golden oak arched fronts #B8813F, dark bow pulls, brown-grey counter #7D7268, pale vinyl tile with scattered dark purple and green tiles | Navy sofa #26304A with dark wood arms, dark square table, black shell chairs, rough ceiling |
| MKV | Oak arched fronts #B07A3C, white fridge and range, tall pantry cabinet, cream tile #E4DCC6 | Dark carpet #3E3C3B, navy settee in a wood frame, low maple table with a dark top |
| NRB | Flat pale fronts #D8CDB8, white counter, chosen because only a drawing exists | Pale wood table, grey plank floor |
| Grebel | Pale maple slab fronts #D9BE93, dark blue counter #2F405C, tan tile laid diagonally | Painted block walls #B9C4CC, pine frames with purple cushions #5B3F66, grey carpet |
| United | White fronts and grey counter, chosen from weak photographs | Off-white walls #EAE4D6. Rented or own furniture |
| CLV North | Cream raised fronts #EDE4D0, nickel pulls, brown speckled counter, white coil range and hood | Cream walls, grey-brown planks #6A5D52, navy sofa on a metal frame |
| CLV South | Light oak slab fronts #C49A62 with ornate dark pulls, beige speckled counter, tiled drop ceiling | Brown carpet #6B5344, black metal and wood tables, baseboard heater, roller blind |

**Furniture.** This item makes ten models, each with one frame and swappable finishes: twin bed, desk, desk chair, dresser, sofa, lounge chair, low table, end table, dining table and dining chair. The sofa has four frames, for UW Place, MKV, Grebel and CLV. It also makes five props: rice cooker, spice rack, delivery bag, locked food box and paper sheet. Shapes are plain and sturdy, with 4 to 10 mm rounded edges and gaps between cushions.

**Wear.** Sofa seats, desk fronts and the counter near the hob are used or worn. Drawer pulls and door edges are used. Wear follows contact and differs between neighbouring suites.

**Text.** Labels, notes and the agreement are written on their own sheet, never floating. Shelf names and packet brands are invented. Suite numbers belong to room-plates.

**Light.** Kitchens have one ceiling light: a globe at UW Place and a flat lens panel at MKV. Coverings follow the household's day.
**Levels of detail.** L0 is used in the occupied suite. Level-of-detail chooses the others by projected size and proof, never by distance. Each reduced level is registered with a `limit` in pixels and a `proof` that its picture matches L0. The aim is L1 at 25 m and L2 at 25.1 m, both chosen. Set each `limit` from the size measured there, and move it farther if check 13 fails. Sofas, tables, beds and window coverings remain in every level.

**Budgets.** Full triangle counts are bed 2,400, desk 1,000, desk chair 1,800, dresser 900, sofa 2,600, lounge chair 2,000, low table 700, end table 500, table 900 and dining chair 1,500. The largest furnished suite has 4 × 6,100 = 24,400 in bedrooms and 2,600 + 2 × 2,000 + 700 + 2 × 500 + 900 + 4 × 1,500 = 15,200 in common furniture, or 39,600.

Trace props are at most one rice cooker of 800, four food boxes of 400, two spice racks of 500, six bags of 200 and eight sheets of 4, or 4,632 per kitchen. L1 is 25% of L0, which gives 9,900 + 1,158 = 11,058 per suite. L2 is at most 1,600 per suite with its traces.

UW Place is the densest place. Its 1,650 residents at a chosen average of three per suite make 550 suites, and a camera sees at most half, or 275. Allow one at L0, 12 at L1 and 262 at L2, or 44,232 + 132,696 + 419,200 = 596,128 triangles. That is 11.9% of the laptop limit of 5,000,000 and 14.9% of the phone limit of 4,000,000. With instancing, draws are at most 10 models × 3 levels × 2 materials + 5 props × 2 levels = 70.

These limits are chosen, not measured, and cover only this item's furniture and props. Report kitchens, baths and shells separately. The kit allows each shell 16, 8 or 4 draws and 32,000, 8,000 or 2,000 triangles by level. At 4 draws each, 262 distant shells need 1,048 draws, so Milestone 6 must measure shells first and merge distant ones if the frame limit fails.

This item owns one 1,024-pixel set for furniture and one 512-pixel set for props, each with three maps. In KTX2 transcoded to BC7 or ASTC 4×4, with mipmaps, they take 4,194,384 + 1,048,656 = 5,243,040 bytes, or 5.24 MB. Kitchens, baths, bedding, food and library materials are charged to their owners.

**Reference asset.** Render the sofa and desk beside `campus-bench` under the same light. Edge softness, material contrast and texture density must match.

## Milestones

```json
[
 {"title":"Plan checker, test stage, UW Place and NRB suites","goal":"Store the plans, validate them, and build U3, U4, UE with its variant, UB and N2 as walkable empty suites with plain kitchens and baths on an isolated test stage. Deliver the service, doors that open with E, the test control, the capture adapter, cancellation and failure handling."},
 {"title":"MKV, Grebel and United plans","goal":"Add M4, G4, TE, T1, T2 and T3 to the same planner and stage, and fit supplied outlines and windows by mirroring, turning and a living-side change of at most 0.30 m, refusing any unit that does not fit."},
 {"title":"Columbia Lake townhouses on two and three floors","goal":"Build the CLV North home with its basement, main and upper floors and the CLV South home with two floors, joined by stairs that the player can climb and descend without a loading step."},
 {"title":"Residence furniture, furnished and unfurnished homes","goal":"Make the ten furniture models with their residence finishes and reduced levels, furnish student homes from the unit seed, and support unfurnished family homes and bare rooms between tenancies."},
 {"title":"Cooking habits and shared-fridge politics","goal":"Give every kitchen traces of its residents' cooking habits, owned dishes and a fridge rule, and turn missing food into labels, notes and a locked box, with saved steps and hooks for roommate items."},
 {"title":"Every university suite and townhouse","goal":"Register the programme of all residences in the coverage table, accept building items' real units as they arrive, report every unknown or unplaced unit, and meet the frame and memory budgets at UW Place."}
]
```

## Acceptance checks

None of these checks has been run. Every pose and number was worked out from code, map data and the plan listing. Run them on Ralph in Chrome.

**Setup.** Unless stated, use the [capture harness](capture-harness.md) with device `desktop`, viewport 1,440 × 900, `when` `2026-10-06T13:00:00-04:00`, sky `Clear`, seed 37 and 60 ticks per second. Wait for `game`, `fonts`, `terrain`, `pose` and `residence-suites-and-townhouses/ready`. The harness refuses a take if the player is over 0.1 m from the case `pose`, so give each case the east, south, yaw and pitch of its standing point. The adapter's `prepare(fixtures, seed)` builds the stage and lifts the player to its floor. The harness sends keys only. Put other operations in the fixture as `[tick, operation, arguments]`, and let the adapter's `observe(tick)` run them. After an operation that loads something, start a new case. Checks that reload use an ordinary Playwright page, because a reload ends a take. The player camera follows from behind and closes to first person near walls.

From rest, W reaches 1.93 m/s in 0.30 s, which loses 0.29 m, and stopping adds 0.19 m. W for 1.0 s therefore gives 1.64 m at release and 1.83 m at rest.

**Test stage.** It stands alone in the air above UW Place. A plain slab reaches 3 m beyond the front door, and also fills the plan while no suite is loaded there. Plan point (x, y) is at east 540 + x and south −130 + y, and the floor is 60.00 m high. The highest roof there is 37.44 + 4.96 = 42.40 m. CN has floors at 57.35, 60.00 and 62.65. The adapter adds fixed physics-and-ragdoll bodies for floors, walls and ceilings and registers the flights. It removes them after each check and restores any value of `phys.interiorHeight` it changed.

**Test control.** Milestone 1 delivers `window.residenceQA`, on localhost with `?qa` only, and a capture adapter when `'__take' in window`. Its operations are `stage(plan, variant)`, `stand(x, y, yaw, pitch)`, `turn(yaw)`, `person(x, y)`, `view(eye, target)`, `cutaway(on)`, `household(name, condition)`, `move(piece, x, y)`, `hold(step)`, `fail(step)`, `late()`, `lose(person)`, `restore(person)`, `replace(person)`, `advance(minutes)`, `level(n)`, `crowd()`, `release()`, `trace()` and `clear()`. An operation whose milestone has not landed throws by name. `cutaway` hides the ceiling and higher floors. `lose` moves one of the person's items out of the fridge by an Inventory commit, `restore` returns it and `replace` adds one of the same kind. `advance` moves this item's own clock, not the game's, and runs each look on the way.

**Test households.** `four` has Ana, who cooks, Bo, who batch-cooks, Cy, who eats quick food, and Dee, who orders. They use shelves, the used condition, and no first-day labels. All four are at home for every look. Ana owns a carton, a tub, two produce items, the cold box and a drink, Bo a carton, a tub, a produce item and a drink, and Cy and Dee a produce item and a drink each. `family` has two parents and two children, a pooled fridge and the tidy condition. `none` is empty.

Yaw 0 looks north, which is up the plan. Positive yaw turns west and positive pitch looks down. The poses below are for `stand`, with pitch 0.05. A script confirmed that each line of sight stays inside rooms or doorways.

| Pose | Plan and point | East, south | Yaw | Looks at |
|---|---|---|---|---|
| A | U3 (6.60, 9.40) | 546.60, −120.60 | 1.2627 | Living end |
| B | UE (3.05, 9.20) | 543.05, −120.80 | 0.8391 | Kitchen |
| C | UB (2.70, 7.70) | 542.70, −122.30 | 0.4993 | Living window |
| D | U4 (7.60, 7.60) | 547.60, −122.40 | 2.4669 | Kitchen run |
| E | N2 (3.60, 0.50) | 543.60, −129.50 | 2.7969 | Whole common room |
| F | M4 (7.70, 7.50) | 547.70, −122.50 | 0.3976 | Living window |
| G | G4 (6.30, 8.40) | 546.30, −121.60 | 0.2687 | Living window |
| H | T2 (5.60, 0.60) | 545.60, −129.40 | −2.5253 | Living window |
| I | CN main (2.75, 7.95) | 542.75, −122.05 | 0 | Hall to living room |
| J | CS ground (1.00, 1.65) | 541.00, −128.35 | −1.5708 | Kitchen and dining room |
| K | M4 (6.90, 6.20) | 546.90, −123.80 | 1.5708 | Kitchen run |

1. Milestone 1, plan data. Run `node tools/things/residence-suites-and-townhouses/check.mjs --case plans`. It repeats the script described under Floor plans on U3, U4, UE, UB and N2. Expect zero overlaps, unreachable rooms, blocked windows and narrow doors, and clear areas of 69.4, 72.6, 65.3, 46.3 and 34.0 m², each within 0.1. Bedrooms number 3, 4, 3, 2 and 2, and beds 3, 4, 3, 3 and 2.

2. Milestone 1, player views. Stage each plan and capture A, B, C, D and E. The kitchen, main room and windows are where the listing puts them. No gap, overlap or outside sky shows at a wall joint. From E, hold W for 1.0 s. The player rests 1.83 ± 0.05 m away with no contact and feet stay at 60.00 m within 2 mm.

3. Milestone 1, wide views. With `cutaway(true)`, view U3 from eye (4.75, 8.00) at height 71 to target (4.75, 5.00) at 60, which is yaw 0 and pitch 1.3045. View N2 from (3.70, 5.00) at 69 to (3.70, 2.40) at 60, which is yaw 0 and pitch 1.2896. All rooms are in frame, and the U3 image matches the published court drawing for room order, door sides and closets.

4. Milestone 1, failure, cancel and restart. At A, run `fail('collision')`. Expect one `failed` event, a locked door and nothing visible. Run `fail('model')`. Expect a plain substitute and one entry in `audit()`. Then `hold('shell')`, release, stage again, let it finish and call `late()`. Expect one `ready` for the newer generation, one set of rooms and one disposal. After `release()`, `stats()` equals its values before staging.

5. Milestone 2, player views. Capture F, G and H, then hold W for 1.0 s from G. The MKV main room has a hall on each side, Grebel has two bedrooms on each side, and T2 opens from its entry into the kitchen. The player rests 1.83 ± 0.05 m away without contact. Two washrooms exist in M4, and one full and one half bath in G4.

6. Milestone 2, wide view. With `cutaway(true)`, view M4 from (6.90, 7.00) at 72 to (6.90, 4.00) at 60, which is yaw 0 and pitch 1.3258. The width in view at 12 m is about 2 × 12 × tan(28°) × 1.6 = 20.4 m, enough for 13.80. Capture TE, T1, T2 and T3 with the same eye. Their areas are 40.8, 40.6, 60.7 and 67.0 m² within 0.1, and each matches its United drawing for room order.

7. Milestone 2, fitting edge case. Supply M4 with total widths of 13.49, 13.50, 14.10 and 14.11. The plan is 13.80, so 13.50 and 14.10 are accepted with a main room of 3.50 and 4.10, and the other two are refused and listed as unplaced. Supply a B1 window from x 1.90 to 2.35. The room ends at 2.40, so the window moves 0.05 and ends at 2.30. Send revision 2 and then revision 1. Revision 2 remains.

8. Milestone 3, player on the stairs. Capture I. Then `stand(3.92, 7.90, 0, 0.05)`, which is east 543.92 and south −122.10, and hold W for 2.7 s. The controller scales speed on a slope by its cosine, so the flight takes 3.315 ÷ (1.93 × 0.781) = 2.20 s, after 0.37 s to reach it. The player rests near y 3.72 in the upper hall, and feet rise from 60.00 to 62.65 m. In a second case, `stand(3.88, 3.00, 3.1416, 0.05)`, which is east 543.88 and south −127.00 and clear of the door's swing. Press E, wait until the basement door is open, and hold W for 3.0 s. The flight starts after 0.75 s and ends after 2.95 s. The player rests near y 7.76 with feet at 57.35 m. No loading step, fall or head contact occurs.

9. Milestone 3, wide views. With `cutaway(true)`, capture each CN floor from (4.40, 8.00) at 9 m above that floor to (4.40, 3.00) at the floor, which is yaw 0 and pitch 1.0637. Expect a living room of 17.8 m² against the published 192 sq ft, or 17.84. The kitchen is 8.5 against 91 sq ft, or 8.45. The second bedroom is 8.4 against 8.45, and the basement room 13.0 against 140 sq ft, or 13.01. Main bedroom plus closet is 4.40 × 3.18 = 13.99 against 151 sq ft, or 14.03. CS has two floors and no basement.

10. Milestone 3, stair edge cases. Stop half way up the CN stair, turn and walk down. Feet return to 60.00 m. Place a test body with `person(3.70, 3.60)`, inside the basement door's swing, and press E from (3.88, 2.90). The door stops at the body, which does not move. In CS, capture J. Then `stand(4.975, 2.90, 3.1416, 0.05)`, hold W for 1.68 s to rest near y 5.57 on the landing, `turn(1.5708)` and hold W for 0.65 s to rest near x 3.82, then `turn(0)` and hold W for 1.6 s. Feet pass 61.325 on the landing and end at 62.65. Call `release()` while the player is on the stair. The home stays until the player leaves it.

11. Milestone 4, player views of furnished homes. Capture A, D, F, G, I and J furnished with `household('four')` where there are four beds. Expect one bed, desk, chair and dresser per person and the common furniture in the table. In U4 that is 16 bedroom pieces, 1 sofa, 2 lounge chairs, 2 end tables, 1 table and 4 dining chairs, or 26. Finishes match the residence table. A 0.60 body can reach every bed, seat and appliance.

12. Milestone 4, wide comparison of tenancy. Repeat the views of check 9 on CN `furnished`, `unfurnished` with `none`, and `bare`. Furnished shows residence furniture and two beds. Unfurnished shows only fridge, stove, washer, dryer and window coverings. Bare shows residence furniture with bare mattresses and empty closets. No furniture stands on the patio.

13. Milestone 4, full and reduced detail. Stage furnished U3 and freeze it. The fixed eye is outside the living window at plan (1.80, −18.35), which is east 541.80, south −148.35, height 61.60, looking along yaw 3.1416. The distance to the glass is 6.65 + 18.35 = 25.00 m. Capture `level(0)` and `level(1)`. Move the eye 0.10 farther back and capture `level(1)` and `level(2)`. In each pair no colour channel of any pixel differs by more than 1 out of 255, which is the limit in the level-of-detail spec. Triangles are at most 39,600 at L0 and 9,900 at L1 for U4, and 1,600 at L2.

14. Milestone 4, household change edge case. At A, change the household to `none` while the player stands beside the sofa. Nothing changes. Leave the suite and look away. The change appears once, in one update. Fail one lounge chair model. A plain chair with the same size stands in its place, and the audit counts one substitute.

15. Milestone 5, shares. Run `check.mjs --case habits` on 10,000 generated students outside MKV, in 2,500 suites of four with unknown friendships. Expect 3,000 ± 140 who cook, 2,000 ± 120 batch, 3,000 ± 140 quick and 2,000 ± 120 order. Expect 5,200 ± 150 borrowers and 4,000 ± 150 who label. The margins are three standard errors, such as 3 × √(10,000 × 0.3 × 0.7) = 137. Repeating the run gives identical residents.

16. Milestone 5, player view of the shared fridge. Stage M4 with `four` and capture K. The sink area has 4 × 2 = 8 dishes, two per person. The counter has one rice cooker, one spice rack and one to six delivery bags. K is too far to reach the fridge, so start a case at the point 0.70 m in front of its door that `stage` returns, facing it, and press E. Four shelves of 250 mm hold 14 units, each with one owner. Ana has 6, Bo 4, and Cy and Dee 2 each. Three times, call `lose('Bo')`, turn away, advance and turn back. The clock starts at 13:00, so `advance(300)` ends at the 18:00 look, and then `advance(810)` ends at 07:30 and `advance(300)` at 12:30. After the first look Bo's food is labelled. After the second there is one note on the door. After the third Bo's one remaining item is in a locked box and a rules sheet replaces the note. Press E at the sheet. Its text is readable.

17. Milestone 5, wide views of three kitchens. From the eye of check 6, with `cutaway(true)`, capture M4 with `four` in the tidy and neglected conditions. Dishes number 4 and 16. Capture CN with `family`. Its fridge has no labels, no note and no named shelf, and `lose` changes nothing.

18. Milestone 5, edge cases. In an ordinary page, repeat check 16 to its end, where Bo reached step 3 at that minute. `advance(20159)` leaves step 3 and one more minute gives step 2, because 14 × 1,440 = 20,160. Two more periods give step 0. Call `lose('Ana')`, `restore('Ana')` and `advance(1440)`. No step changes. Repeat with `replace('Ana')`. No step changes. Send the same receipt twice. It counts once. Bring Bo to step 2, save, reload and stage the same input again. The step, note text, habits, furniture and shelf order are the same, and the unit's saved JSON is at most 1,136 bytes. Corrupt the save. The suite starts from its seed with one reported error.

19. Milestone 6, coverage. Run `check.mjs --case audit`. Expect 583 known units, 1,484 known student beds and 82 family homes. Eby Hall, the four courts and the United graduate building are listed as unknown, the 40 NRB units as unavailable and CLV units as stage only. A supplied Grebel building with six places lists 2 of its 8 apartments as unplaced. No block is claimed by both this item and residence-traditional-rooms without a logged conflict.

20. Milestone 6, player and outside views of real suites. This needs uw-place and the interior runtime, which do not exist today. Until they do, record the outside views as blocked and run the last steps on the stage with UB, using `release()` and `stage` in place of the walk. Fix the eye at east 561.40, height 6.70, south −106.80, looking at (578.50, 12.00, −93.03), which is yaw −2.2487 and pitch −0.2369, 22.0 m from the front of Beck Hall. Capture with suites off and on, in two takes with the same seed and tick, because no harness control hides passers-by. The shell and windows are unchanged and rooms show behind the glass. Enter one suite, `move` a lounge chair into the study bay, walk 700 m away and return. The chair is still there, and `stats()` shows no extra lease or listener.

21. Milestone 6, performance. Use `tools/things/performance-budget`, not the capture harness, whose clock is fake. It has two cases today, so this milestone adds a `suites-crowd` case. It fails if any web worker starts, so `crowd()` prepares on the main thread before recording. `crowd()` builds 25 × 11 = 275 furnished U4 suites at a spacing of 10.00 × 3.12 m, one at L0, 12 at L1 and 262 at L2. The fixed eye is at east 665, height 77, south −290, yaw 3.1416 and pitch 0, 160 m from the windows. Record 300 frames after 60 warm-up frames in three new runs, with the crowd hidden and then shown. The median run's 95th percentile frame time may rise by at most 1 ms. This item's furniture and props add at most 596,128 triangles, 70 draws and 5.24 MB of textures. Report shells, kitchens and baths beside them. In an ordinary page, time 20 suites with `performance.now()`. Preparing one takes at most 50 ms in the worker, and publishing takes at most 1 ms in any frame. These time limits are chosen, not measured.

22. Milestone 6, late and competing owners. Supply Grebel at revision 3 while its fallback is loading. Expect one `ready`, for revision 3. Connect a stand-in kitchens service, supplied by the check, after the suites are ready. The plain kitchens change only when nobody can see them, and food, dishes, labels and Bo's step stay. Throw an error from a connected service. This item reports it once and the map keeps running.

## Out of scope

- Shells, roofs, corridors, lifts, windows and front doors belong to the building items.
- Dorm rooms belong to residence-traditional-rooms. Floor lounges, shared laundry and Don doors belong to residence-common-spaces.
- When residents cook, clean, sleep and go out belongs to student-house-life and the daily schedules.
- Arguments, blame, friendship changes and dispute quests belong to social-roommates and quest-roommate-dispute.
- Cooking, stove fires, appliance use and recipes belong to kitchen-appliances and the cooking items. Leaks and clogs belong to plumbing-fixtures.
- Rent, contracts, room selection and move-in day belong to housing-registry and event-move-in.
- Private student towers, lodging houses and Wilfrid Laurier residences have their own items.
