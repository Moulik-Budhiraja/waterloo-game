# Walking parties, milestones 1 through 3

Use Node 24, Chrome, FFmpeg with libmp3lame and ffprobe. From the project root, choose a fresh directory outside the checkout.

```sh
node --test tests/group-walking-and-formations.test.mjs tools/things/group-walking-and-formations/contact.test.mjs
node tools/things/group-walking-and-formations/check.mjs --through 2 --out ../walk-proof
```

Use --through 1 for the first four checks. Value 2 adds checks 5 through 7. To fit a short render window, select one or more batches with GROUP_CASES=path,file,split,street,live,hands,carry,tour. The street batch exercises the forced grants under legacySignals. The live batch uses the ordinary junction controller. The checks reset actors between cases and start a fresh game when changing sites or signal modes. Inspect the paired chase and wide JPEGs as well as the event, motion, camera and audio JSON. A partial batch alone cannot establish a pass.

The replay bundles the running source and regenerates streaming and navigation pages in the output directory. Shared assets are read directly from public. GROUP_VIEW_ROOT may point at an existing view for missing packed resources. Report the revision of any fallback used. This replay does not verify a release build.

The private voice fixture uses the voice pipeline's original formant renderer, timing, decoder and audio service. The classroom and tour scores are synthetic rehearsals for timing and mouth binding only. Keep the output out of public. The shipping bank has no reviewed performance of these lines. In play an absent or declined recording leaves the walk quiet.

## Trip providers

Obtain WalkGroups from the group-walking-and-formations service. Call register for each bound resident or registerStroll for a willing walker who is already on their own ambient route. The movement owner supplies current availability, a body, the maximum walking pace and a release callback. Keep the returned remover until the handoff. A walk never infers permission from a nearby resident, a duplicate route seed or the player.

Request a shared ground leg with an owner key, a new serial and a Manifest. Use the roster's existing positions in metres along and right of the quoted track. Origin is the station at the start of the quote. For a crossing include the approach and enough outgoing pavement for the entire queue. Start in file outside the conflict. A gate traversal ends on the far pavement. For a longer trip, request the next common leg from the confirmed poses. Do not direct the same bodies with navigation.guide.

Wait for the receipt's ready promise. Read the current revision before amending a hold or talk preference. Use reserve to supply temporary centred openings by station range, and an empty list to release them. Listen for entered, cleared, together, arrived and ended. Cancellation during occupancy stays pending until the rear edge clears. A released ambient walk can return directly to its original line across a clear short lateral gap. A trip leaving that corridor needs an owner for its onward journey.

## Contact and guides

Declare independent hands and carry consent on each Member. Keep the caregiver immediately before the child, with dependentOn set to the caregiver ID. A walking escort that requires contact can set escort. Start an eligible pickup facing each other at 0.60 m spacing on the same clear surface. Supply the original town identity and parent edge. For the age-four fallback, await fitChild(city,id) after the town owner assigns a free alias and before first selection, then retain the returned outfit remover for the identity's lifetime. A dedicated body provider can instead load childModel(signal) and create one body with its original palette. Rebuild the fallback with Blender from the root.

```sh
blender -b --factory-startup --python-exit-code 1 --python tools/things/group-walking-and-formations/child.py
```

The manifest contact field requests hands or carry at departure. Otherwise the service draws independently for eligible pairs. For later resident decisions call contact(id,action) once per decision with hands, carry, lower or cancel. Amend consent through amend. Read contacts, transfer and carriedBy for the confirmed state. A passenger keeps their identity and has no independent slot. The movement owner can receive both pose samples and velocities via balanceLost. An owner of a non-walker must provide continued support. The ground transfer handles a walking child. A blocked landing retains the current support.

For an ordered tour use topic tour, a booking key and the resident guide first as leader. Start in file with the first visitor 1.20 m behind, then 1.00 m pitch. The service loads the walk library and uses back-cycle only during clear reverse travel. A replacement event asks the booking owner for a new authorised guide. The player never receives a forced turn or job credit.

## Demand and recovery

Use --through 3 for the complete run. The new GROUP_CASES names are demand, restore, cost and ambient. GROUP_FROM and GROUP_TO select a half-open range of the 57 exposures in demand. Every range independently rebuilds and checks the three allocations in both orders. The two-person, three-person and large-party quotas count people, including willing solo travellers in the denominator. The 75 percent target is a design choice.

Run these from the root, with the output outside the checkout.

```sh
node tools/world/findings/spec-group-walking-and-formations/audit.mjs
node tools/things/group-walking-and-formations/coverage.mjs ../walk-coverage.json
node --test tests/group-walking-and-formations.test.mjs tools/things/group-walking-and-formations/*.test.mjs
node tools/things/group-walking-and-formations/check.mjs --through 3 --out ../walk-proof
```

The coverage pass stages navigation pages in both orders over the game floor. It tests centred lanes on each segment with the real pedestrian clearance function. A crossing gets at most one column. Sky links require a separate support quote. A whole-record exclusion does not ban a clear subsegment. The runtime still checks turns, dynamic actors, gates, support and weather. Add --write after the output name to refresh the derived student roster and dated fallback dismissal windows from the local timetable and town records. This does not assign a course to anyone.

For already assembled trips use request as above. For a batch of willing travellers call depart with the provider name, producer serial, civil instant in milliseconds, OfferedTrip rows and, only for a class change, the actual dismissal instant. Include solo, busy and declining travellers. A common leg names an agreed route with the same origin and parting point. Supply a scheduled key for an indivisible party or a booking key and an explicit guide for a tour. Retain control of solos, declined trips, inaccessible routes and onward travel after the shared leg. A visitor owner can use registerBookings to suppress inferred departures. The resident model owns all body bindings.

Active walks use the host's version 1 world checkpoint. A provider may call stream on removal of its visible actors. Without a compatible offscreen owner the last confirmed cursor is held. Re-register the same IDs at their recorded poses and call resume on return. Supply consent on the movement owner to recheck any changes. The service re-quotes the leg and checks resident facts before installing guidance. It never saves an actor, speech token, gate handle or callback. An occupied crossing stays with its owner during streaming. After a cold restart, navigation must accept the saved crossing prefix before the replacement handle can move. A missing compatible support, revision or grant leaves the cursor pending.
