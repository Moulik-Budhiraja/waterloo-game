# UW Station | Which 30?

Research only, 18 December 2026. A rider asking for “the 30” needs a destination before a direction. The two signed stops in the game are 88.3 m apart even in a straight line. The best place to ask is near the west approach, before someone walks to the wrong end.

## Site evidence

The task pin (40, −427) is at the rail end of Transit Plaza Road on UW East Campus between Ring Road and Phillip. The [UW bulletin of 24 January 2022](https://uwaterloo.ca/daily-bulletin/2022-01-24) records all bus platforms entering service. Its temporary GO boarding advice is historical. Use the [GRT plan](https://www.grt.ca/media/z1vbothz/uw-station.pdf) (PDF created 4 May 2026) for this comparison. The north arrow points upper left. These world X,Z values in metres are game sign positions from terminal-plan.ts and busway.world, rounded to 0.1 m.

| Stop | X,Z | Decision |
| --- | --- | --- |
| 1260 | 46.5, −428.0 | First stop by pin, 31 and 201 |
| 1262 | 83.9, −447.8 | 13 toward The Boardwalk |
| 1264 | 160.2, −488.5 | GRT 30 Ring Road or activated 301R, platform 5 |
| 1078 | 208.3, −488.9 | 30 returns here, 9 toward Conestoga |
| 102800 | 246.0, −509.2 | GO 30 Bramalea, also GO 17 and 25, platform 6 |

The [City spring 2026 export](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537000,4813420,537340,4813670&bboxSR=26917&imageSR=26917&size=2720,2000&format=jpg&layers=show:44&f=image) shows two facing rows of roofs separated into pairs by a marked junction. From the red track crossing the island continues southeast while the terminal runs northeast. At 8 output pixels/m look near (610,1200) for the rails and (1510,690) for the junction. Roofs obscure waiting positions. The [30 March 2019 street photo](https://commons.wikimedia.org/wiki/File:University_of_Waterloo_Station_(40542700673).jpg) shows the fence, glass and blue emergency unit before bus opening. The [UW ground photo](https://cs.uwaterloo.ca/sites/default/files/uploads/images/waterloo-ion-station-near-dc.jpeg) shows a Fairway arrow, yellow edge and black door areas, date unknown. Use shelter ends as meeting cues. No photo establishes a staffing post or an accessible path. Game distances omit crossings, turns and waiting.

## Published service, Toronto time

* [GRT 301 p1](https://www.grt.ca/media/jy2hfijw/ptt_rt_301_20240422_revised.pdf), effective 5 January 2026, weekday Fairway column sequence. UW 6004 at 07:40, 07:50 and then every ten minutes in that morning band. Laurier–Waterloo Park 6005 one printed minute later. Return via 6119 to UW 6120. Use printed effective dates despite filenames.
* [GRT 30 p2](https://www.grt.ca/media/3izd3vm2/ptt_rt_030_20260907-web.pdf), effective 27 April 2026, weekdays 08:02, 08:32, 09:02 from 1264 via Davis Centre 1123 to 1078 at 08:12, 08:42, 09:12. [GRT 13 p2](https://www.grt.ca/media/42mpyrlq/ptt_rt_013_20260907-web.pdf), effective 7 September 2026, weekdays 08:17 and 08:49. Missing those first buses adds 30 or 32 scheduled minutes respectively, assuming normal service.
* [One GRT cancellation](https://www.grt.ca/alerts-and-detours/posts/trip-cancellation-on-route-30-legacy-news-1/) names the 14:29 loop on Tuesday 15 December 2026. Adjacent published departures 13:59 and 15:01 imply a 62-minute gap if both ran without substitution. The notice gives no cause. It cannot estimate incident rates, loading or actual wait. The [shuttle plan](https://www.grt.ca/schedules-and-maps/shuttle33/) and [single-track plan](https://www.grt.ca/schedules-and-maps/ion-disruption-21-rt-to-laurier-waterloo-park-one-track/) are contingency instructions, no evidence of an incident that day. Single-track operation can coexist with shuttles.

## Work to model, all encounters proposed

1. **Orientation volunteer.** [UW’s 2026 role](https://uwaterloo.ca/students/opportunities/orientation-volunteer-2026) covers welcoming, questions and logistics. September 5–6 move-in duties were at residences. Only propose a station visit with an arriving group during orientation. When a newcomer mentions “30”, ask campus or Bramalea. Offer directions or company after they answer. If declined, rejoin the group. If a second newcomer interrupts, arrange a meeting point before leaving so the group can continue. A 135 m straight line from pin to 1264 already takes about 113 s at an assumed 1.2 m/s. A group starting at 08:00 with a 20 s question misses 08:02 even before turns. Recheck 08:32 and notify the waiting lab partner with permission.
2. **Travel trainer and agency volunteer.** [GRT](https://www.grt.ca/rider-information/travel-training/) offers individual instruction over 1–3 sessions and workshops for service providers including volunteers. Model a requested session, one pair at a time. Have the learner identify the stop and return point. A cancelled trip interrupts the lesson. Let the learner choose to replan, wait or end it, update the person meeting them, then resume at the last confirmed stop. GRT describes mobility-device practice on an out-of-service vehicle. Keep training separate from regular boarding and never assume assistance is wanted.
3. **Customer service and temporary ambassadors.** [Region report TES-RTS-19-04, 8 May 2019, pp4–6](https://calendar.regionofwaterloo.ca/Council/Detail/2019-05-08-1900-Council/0159d068-4e36-4832-b34b-aa4800e85377#page=12) planned station education and launch ambassadors. [GRT phone support](https://www.grt.ca/about-grt/contact-us/) is available 24/7 for routing. Neither establishes a daily UW shift. On a confirmed disruption, check the affected segment and destination. Both directions share 1264 for 301R here. Confirm the vehicle destination before directing a queue. A second caller may wait while a rider checks the sign. At Laurier split northbound 4007 from southbound 4006. On restoration, withdraw stale directions, recheck rail and follow up with anyone still waiting. Do not infer a bus diversion from one closed train door.

## Implementation and replay

Run from the repository root with Node 24 and the project's Playwright Chromium.

```sh
node tools/world/findings/contributor-activity-1/replay.mjs
node --test --test-concurrency=1 tests/transit.test.mjs tests/ion-shift.test.mjs tests/bus-duty.test.mjs tests/terminal.test.mjs tests/city-life.test.mjs
```

The script intercepts localhost requests in a fresh browser, bundles main.ts in memory and uses the ordinary ?qa game. Setup freezes automatic frames, sets train phase and places the player per trial. Movement, boarding and conversations use normal inputs. No route between test starts is implied. It measures this baseline and should be revisited if dialogue changes.

* **Trigger.** At UW (53.841, −376.385) facing Fairway and adjoining Laurier (598.764, 112.449) facing Conestoga, start 12 s into the first dwell at car index 1. W for 30 frames at 48 Hz boards both. S for 30 then release for 12 leaves both before departure.
* **Alternative.** Repeat at 20.5 s. Door fraction starts near 0.103. Both walks stop outside, retreat releases the threshold and both trains leave. transit.ts runs two vehicles per direction at half-cycle spacing with 21.244 s dwell and an obstruction hold. Free roam does not apply real headways.
* **Aftermath.** E at (50.254, −381.879) then “What are you up to?” reveals Dani’s dead phone. Decline the relay. At (591.814, 110.879) Sam waits for a friend. With no job, E then “Ask directions” points to food 260 and 477 m away respectively. Return and accept Dani’s request. Repeat the same inputs. Both point to Dani, 1 and 731 m away, until collection. The message persists across relocation. Platform 5 control (185.737, −501.606) also gives food directions at 275 m. At the west contact approach (53.639, −431.343) sitting takes priority.
* crowd.ts seeds waiting poses. life.ts prioritizes activities over talk. connections.ts selects a terminal contact and uses generic errands and bearings. No transfer-specific dialogue appeared. terminal-plan.ts signs 301R but has no layover at 1264. main.ts offers J near platform 5 for a separate Route 30 duty. duty.ts already handles requests, Jo’s ramp, reader retry, obstructions, relief and Imani’s missed feeder versus a hold. The optional ion.ts Shift tracks a round trip, five-minute transfer allowance and capacity or cancellation at 1262. These scenarios do not run in the replay. Preserve existing consequences when adding help. A future check should keep refusal penalty-free, revalidate on return and avoid sending a Laurier rider to UW’s shuttle stop.
