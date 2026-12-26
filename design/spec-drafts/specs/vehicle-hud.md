# Speedometer, fuel and vehicle status display

## Summary

When the player drives, one small panel appears at the upper right, under the pause and sound buttons. It shows the speed in km/h, the gear, the fuel or charge when the vehicle meters it, and the vehicle's damage when there is some to report. Warning marks appear in the same panel for low fuel or charge, soft and flat tyres, engine trouble and a failed lamp, with a few words for the first seconds. The panel disappears on the frame the player starts to get out. It uses the type, colours and opaque background of the existing health and money readouts, never moves while the player drives in one view, and takes no input. Any vehicle in either city that the player drives uses the same panel, and other items supply their readings through one small interface.

## References

No footage was timed for this spec, because the computer that wrote it cannot play video. The frame counts below were made by the authors of three other specs in this folder and are credited to them. Every other timing here is marked chosen.

- [GTA V driving clip](https://media.tenor.com/SiELem3QRocAAAAM/gta5-gta-v.gif), file dated 26 June 2021, 10 fps. The [body readout spec](hud-core-readouts.md) counted the vehicle labels as readable from frame 0 (00:00.000) through frame 32 (00:03.200), a lower bound of 3.2 s. The [touch layout spec](touch-hud-layout.md) counted that the radar stayed in place through 58 frames (5.8 s) of driving. Take two rules: words stay about 3.2 s, and driving information stays in one corner.
- [GTA drift clip with a speed display](https://tenor.com/view/grand-theft-auto-drift-gta-car-drive-gif-17582486), 22 June 2020, 120 frames of 0.06 s. The [handling spec](vehicle-handling-physics.md) read 113 mph at frame 5 and 86 mph at frame 13 (0.48 s), then 72 mph at frame 24 and 27 mph at frame 64 (2.4 s). The display is an addition to the clip and its delay is unknown. Take only that whole digits stay readable while speed falls by (113 − 86) / 0.48 = 56 mph per second.
- [How Fortnite's new cars work](https://kotaku.com/heres-how-fortnites-new-cars-work-1844616396), Kotaku, 5 August 2020. It says the player sees the speed on a speedometer on the HUD, that cars use fuel, and that each car model has its own health. Take one HUD group for speed, fuel and vehicle health.
- [Fortnite vehicle health bars](https://fortniteinsider.com/?p=12937), Fortnite Insider, 17 December 2018. Health bars for vehicles arrived in version 7.10 after players asked for them. Take that damage needs a visible level, not only smoke.
- [Vehicle damage in the GTA series](https://www.grandtheftwiki.com/Vehicle_Damage), Grand Theft Wiki, edited 2 July 2015. In GTA V a damaged tank can leak, the car keeps working until the fuel runs out, and wheels can break off. Take fuel and wheel loss as separate warnings from engine damage. The page gives no thresholds that this spec relies on.
- [United States standard 101, controls and displays](https://www.law.cornell.edu/cfr/text/49/571.101), text as amended on 3 January 2025, paragraphs S5.5.3 to S5.5.6, and the matching [Transport Canada document 101, revision 0](https://webarchiveweb.wayback.bac-lac.canada.ca/web/20160804164123/http://www.tc.gc.ca/media/documents/roadsafety/101_TSD_rev0.pdf), in effect 11 February 2015. A warning lights when its condition begins. When several share one space they must be cycled or selectable, and a low tyre warning cannot be cancelled while the condition lasts. Take: show every active mark at once, never cycle and offer no dismissal.
- [Canadian standard 101, version of 14 June 2017](https://laws-lois.justice.gc.ca/eng/regulations/c.r.c.,_c._1038/section-sched479060-20170614.html). I could read only the search result, which says that the speedometer shows km/h, alone or with mph, with its unit marked. Take km/h with a visible unit.
- [United States standard 138, tyre pressure monitoring](https://www.law.cornell.edu/cfr/text/49/571.138), read December 2026. The warning lights at 25 percent or more below the recommended pressure and stays lit. Take 75 percent as the low tyre threshold.
- [Mazda CX-50 2023 owner's manual, warning lights](https://www.mazdausa.com/static/manuals/2023/cx-50/contents/08070328.html). The low fuel light comes on at about 9 L or 50 km of range. Listings for that car give a tank of 15.8 to 15.9 US gallons, about 60 L, and 9 / 60 = 0.15. Take 15 percent as low fuel.
- [Hyundai electric car manual, 2024](https://ownersmanual.hyundai.com/full_webhelp/NE1/2024/en_US/id21643bd096a.html). It warns of a low battery below about 10 percent and of limited power below about 5 percent. Take both levels for charge.
- [Response time limits](https://www.nngroup.com/articles/response-times-3-important-limits/), Nielsen Norman Group, 1 January 1993. A result within 0.1 s feels immediate. Take 100 ms as the longest wait for new digits.
- Existing game at `89bf1f55`: the [core readouts](../../src/things/hud-core-readouts), [placement code](../../src/things/ui-framework/index.ts), [driving](../../src/driving.ts), [cabins](../../src/cabins.ts) and [cycles](../../src/cycles.ts). I read this code and did not run it.

## Player experience

The player opens a car door and sits down. As the car becomes theirs, a dark panel with white digits appears at the upper right, where the sky or far background usually is. It reads 0 km/h and D. It does not slide in. The player presses W and the digits climb. A glance is enough, because the digits keep equal widths and the unit does not move. In reverse the letter is R. In a car with several gears the number changes as the gear engages.

Below the speed is one bar for fuel or charge with a percentage. At 15 percent fuel the bar turns gold with a notch and an exclamation mark, and "Low fuel" replaces the bar for 3.2 seconds. Then the bar returns and stays gold. When the tank is dry, "Out of fuel" stays.

An undamaged car shows no damage bar. When the engine is hurt, the bar appears for 3.2 seconds so the player can see how much is left. It stays once the engine is weak enough to lose power. In the game as it is now a crash hurts only the bumper, body, windscreen or side glass, never the engine. Players will therefore first see this bar when `vehicle-damage-and-deformation` or `tyres-wheels-and-mechanical-damage` is built. A burst tyre adds a flat tyre mark and names the wheel. An overheating engine adds its own mark. All active marks stay visible until the fault is gone.

When the player presses E to brake, the prompt says "Brake". It no longer repeats the speed, because the panel shows it. When the car has stopped and the player presses E to leave, the panel disappears as the door starts to open. Passengers, bus riders and walkers never see it.

In a good version the player looks at the road and catches the speed at the edge of vision. A bad version covers the road, jumps when money appears, flickers between 49 and 50, shows a full tank in a car that measures no fuel, blinks, or hides a flat tyre behind an engine fault. A bad version also shows wheel speed, so the digits read 90 while the car spins its wheels in the snow at walking pace.

This item adds no sound. The vehicle and interface sound items can later subscribe to its warnings. It adds no key, press or wait.

## Behaviour and numbers

### When it is visible

The panel is visible when all three conditions hold:

1. The local player controls a vehicle. This means that `cabins.exiting` is not set, and that `drive.car` is set, or `cycles.mounted` is true, or an attached `vehicle` provider returns a vehicle. `cabins.exiting` always wins, whatever any provider returns.
2. `HudReadouts.read().suppressed` is false. That service already covers the map, blocking menus, phone focus, travel, lifts, flight, bus duty, a hidden HUD and a hidden browser tab, so this item must not add a second list. Photo mode is not built. It will use the same service's `suppress()`.
3. A placement exists.

The first condition is read in each host update. The panel appears in the first host update in which all three hold, and it is removed in the first host update in which the first condition fails. The second condition needs its own path, because `frame()` in `src/main.ts` runs no update while the map, a lift, travel or a hidden tab is active. Subscribe to `HudReadouts` and hide or show the panel inside its `visibility` event, without waiting for an update. That service drops a listener that throws, so this listener must catch its own errors. There is no fade (chosen, to match the core readouts and because a fade delays the first reading). The camera choice does not matter. Near, far, hood and cabin cameras show the same panel. Walls, glass, tunnels and floors do not affect it, because it depends on control of the vehicle and not on sight. It has no collision.

It is not shown for passengers, transit trips, `fleet` rides, plain pedal bicycles, or shared e-scooters and e-bikes that carry their own dashboard. The motorcycle and the plaza rental e-bike are shown.

### Speed

- Use speed over the ground. For cars take `drive.exitSpeed`, which is the larger of the absolute controller speed and the horizontal body speed. For cycles take the absolute value of `cycles.speed`. Never use wheel rotation, because wheels spin and lock.
- Let `v = 3.6 × speed` in km/h.
- If `v < 0.5`, the target is 0. Otherwise, keep the shown number while `|v − shown| ≤ 0.6`, and take `round(v)` when the difference is larger. The 0.6 km/h margin is chosen. It is 0.1 more than rounding needs, which stops flicker at a half and leaves an error of at most 0.6 km/h.
- Write new digits at most once every 100 ms, measured from the last digit write. Three changes are exempt and are written at once: the first number after entry, a change to 0, and a change of vehicle.
- Clamp the number to 999.

`drive.exitSpeed` includes the speed along the car's nose, so a car that drops nose first reads part of its fall. This is accepted, because the exit rule uses the same value.

Evaluation: 0 m/s gives 0. At rest, 0.166 m/s is 0.598 km/h and stays 0, and 0.17 m/s is 0.612 and becomes 1. A shown 1 stays at 0.5 km/h and becomes 0 at 0.49. The fastest planned car reaches 324 km/h, which is three digits. 300 m/s is 1,080 and shows 999. A car that gains 100 km/h in 3.2 s gains 3.1 km/h in 100 ms, so its digits step by about 3 and never lag by more than 100 ms plus one update.

### Gear

- With `vehicle-handling-physics`, show the gear number for a vehicle with two or more forward gears. Show D for a vehicle with one gear, R for reverse, and N when the engine does not drive the gearbox (power off, starting, stalled or disabled).
- During a shift show the target gear from the first update of the shift. This is chosen, because the player hears and feels the shift begin at that moment.
- Without that item, show R after the signed `drive.speed` falls below −0.10 m/s and D after it rises above −0.03 m/s. Both limits are chosen, so that a parked car does not flicker. A new vehicle starts at D.
- For cycles and any vehicle that reports no gear, leave the cell empty.
- There is no P and no rev counter. The reference games do not ask the player to park the gearbox, and the wanted line does not include engine speed.

Gear changes are written at once and are not limited to 100 ms.

### Fuel and charge

- Show one row for each propulsion store that the vehicle reports with a fill port, with liquid fuel first and at most two rows. A plug-in hybrid has two. A 12 V battery is not a propulsion store.
- Let `f = amount / capacity`, clamped to 0 through 1. Show 0 percent only when the amount is exactly 0. Otherwise show `max(1, round(100 × f))` percent. The bar length is that percentage of its track.
- A vehicle with no store data has no row. Never show a made-up level. Today no car has a store, so cars show no row until `vehicle-framework` or `fuel-and-refuelling` supplies one. Neither is built. The motorcycle has litres and the rental e-bike has charge today.
- A store that `vehicle-framework` marks as inferred is shown the same way, because the game treats its amount as real.

|Level|Liquid fuel|Charge|Clears when|Words|
|---|---|---|---|---|
|Low|f ≤ 0.15|f ≤ 0.10|f ≥ 0.17 for fuel, f ≥ 0.12 for charge|Low fuel, Low charge|
|Critical|f ≤ 0.05|f ≤ 0.05|f ≥ 0.07|the same words|
|Empty|amount = 0|amount = 0|amount > 0|Out of fuel, Battery empty|

The low limits come from the Mazda and Hyundai manuals, and 0.05 for charge also comes from Hyundai. The liquid critical limit of 0.05 is chosen to match it. The 0.02 margin is chosen so that fuel moving in the tank cannot toggle the warning. Write 0.17 and 0.12 as constants. In JavaScript `0.10 + 0.02` is slightly more than 0.12, so a sum would keep the charge warning at exactly 12 percent. On a hybrid, the charge row gives no warning while liquid fuel is above its low limit, because the car can still go.

At low the symbol, percentage and bar are gold. At critical and empty the symbol is dark on a solid gold tile. When the level gets worse, the words replace the bar for 3,200 ms while the symbol and the percentage stay, so the notch and exclamation mark on the bar are seen when the words end. The words for empty stay as long as the store is empty. When the level improves, no words appear.

Boundaries: the motorcycle starts at 1.2 / 11.2 = 10.7 percent and is therefore low from the first ride. A fleet tank of 5,000 mL out of 46,900 is also 10.7 percent. 9 L of 60 is exactly 15 percent and is low.

### Damage

- The level is the smallest condition, in percent, of the parts that can stop the vehicle: `engine`, and `front-structure` when the damage item defines it. An empty bar therefore always means that the car cannot drive. Dented doors and broken glass do not lower it, because the player can see them and they do not stop the car.
- Use condition points (CP) from [damage-model](../../src/things/damage-model/parts.ts), where 100 is sound. The engine mark below uses the engine's own CP, not this smallest value. Show `max(1, round(CP))`, and 0 only when CP is 0.
- Below 100, show the row for 3,200 ms after each change and after entry. Below 75, keep it visible. 75 is the first value that the damage model still calls marked; 74 is damaged. Today only an engine at 0 changes driving, through `drive.operable`. Loss of power between 74 and 1 belongs to `tyres-wheels-and-mechanical-damage`.
- Below 25 the bar is gold with a notch and an exclamation mark. 25 is where the damage model changes to failing.
- At 100 the row is hidden. A repair to 100 shows 100 percent for 3,200 ms so that the player sees the repair.
- A vehicle without part data has no row. Cycles have none today.

### Warning marks

Three marks share one row, always in this order: engine, tyre, lamp. Fuel and charge warn inside their own row, so nothing is shown twice. At most three marks exist, so there is no overflow and no cycling.

|Mark|State|Trigger|Severity|Words in en-CA|Words in fr-CA|
|---|---|---|---|---|---|
|Engine|check|engine CP below 75, or a reported fault|caution|Check engine|Moteur à vérifier|
|Engine|hot|provider reports overheating|critical|Engine hot|Surchauffe|
|Engine|failing|engine CP from above 0 to below 25|critical|Engine failing|Moteur défaillant|
|Engine|start|provider reports that it cannot start|critical|Won't start|Ne démarre pas|
|Engine|stalled|power state is stalled|critical|Engine stalled|Moteur calé|
|Engine|dead|engine CP is 0 or drive is disabled|critical|Engine dead|Moteur hors service|
|Tyre|low|pressure at or below 75 percent of recommended|caution|Tyre low|Pneu mou|
|Tyre|flat|puncture or burst|critical|Flat tyre, front left|Pneu crevé, avant gauche|
|Tyre|missing|wheel not attached|critical|Wheel missing|Roue manquante|
|Lamp|failed|a requested lamp does not light|caution|Light out|Feu grillé|

- Within one mark show only the worst state. The table lists states from mildest to worst. The engine mark compares the state from the engine's condition points with the state that a provider reports.
- With two or more tyres in the worst state, use a count: "2 flat tyres", "2 pneus crevés", and the same pattern for low tyres and missing wheels.
- When every propulsion store is empty, do not show the engine as stalled, because "Out of fuel" already gives the reason.
- A caution mark is a gold symbol on the panel. A critical mark is a dark symbol on a solid gold tile. The symbols differ in shape for each state group, so the meaning does not depend on colour.
- A new or worse state shows its words for 3,200 ms. After that, a caution keeps only its symbol. The words of the highest critical mark in engine, tyre, lamp order stay visible. If two states start in one update, that order also decides which words appear first. A later state replaces the words at once, and its own 3,200 ms begins.
- A mark is removed in the update that reports the repair. There is no sound, blink, shake or dismissal.

All words use the hold `[start, start + 3,200 ms)`. The value matches the core readouts, which took it from the GTA V clip.

### Clock

Use one monotonic clock in real milliseconds, with the same injectable `{now, after}` shape as the core readouts. Slow motion and game time do not change it. Read the providers once in each host update. Use one timer for the earliest hold to end, so that words also expire while updates are paused.

## States and edge cases

|From|Event|Result|
|---|---|---|
|Hidden|control of a vehicle begins|Read all providers, show speed, gear and rows, raise existing warnings once with words.|
|Shown|exit door sequence begins|Hide in the next update. Pressing E sets `cabins.exiting` at once, before that update. This includes a car that rolled below 0.55 m/s.|
|Hidden, exiting|`cabins.exiting` clears but `drive.car` remains|Show again in the next update, with no replayed words.|
|Shown|the vehicle ID changes|Clear holds, gear memory and digits, then treat as entry.|
|Shown|map, menu, phone focus, lift, travel or a `suppress()` token|Hide in the `visibility` event. Holds keep running on the real clock. Read the providers once on return. Faults found then raise their words.|
|Shown|the player is knocked out, arrested or thrown out|Control ends, so the panel hides in the same update.|
|Shown|vehicle destroyed while the player is inside|Keep 0 percent and "Engine dead" until control ends.|
|Any|item stops|Remove the panel, message, hooks, timer, observers, provider list and test feeds. A restart begins with none of the old providers or feeds.|

- **Bad data.** A value that is not finite, a capacity of 0 or less, or an unknown state counts as no data for that provider. The next provider in order is used. If none remains, the row or mark is absent. Report the owner once in `review()`.
- **Provider error.** If a provider throws, detach it, report it once and continue with the others in the same update.
- **Late results.** Each attachment has a generation. A callback from an attachment that was released, or from before a restart, is ignored.
- **Setup error.** An error thrown from any feature's `setup` stops every feature and makes the whole game fail to start. This item must therefore catch its own errors in `setup`, release everything it registered, set no hook and return the service in an unavailable state. Then `read()` is hidden, `review().errors` holds the reason, and the old brake and cycle texts stay. `attach` returns an empty release function and lists the owner in `review().dropped`. It must not throw in this state, because that would make the owner's setup fail and stop the game. The other features start as usual. `walk.things.stop()` and `walk.things.restart()` try again. This does not help when a required feature fails: then the game does not start, with or without this item.
- **Update error.** The feature host already releases only the feature whose `update` throws, and those that require it. The cleanup must clear `drive.speedShown` and `cycles.energyShown`, so the old texts return.
- **Upside down or airborne.** Keep the speed rule. A level car that falls straight down reads 0. A car that falls nose first reads its speed along the nose.
- **Cycle panel in the way.** The centred cycle panel is an obstacle for placement. By its styles, at 320 by 480 it starts at y = 139, so the 68 pixel form, which ends at 132, leaves about 7 of the 8 pixels that placement needs, and the side column is used. At 480 by 320 it starts at about y = 93 and may be 432 wide, so it can block the home place. Then the framework's `position()` finds another place, as described under larger text.
- **Water.** The panel stays until control ends. The engine state comes from its provider.
- **Towed or pushed.** With the engine off, the digits follow the ground speed and the gear is N, or D or R by the fallback rule.
- **Reload.** Nothing is saved. After a reload the panel is built again from the live vehicle when the player drives.
- **Time, weather and season.** They do not change the panel. Its background is opaque, so snow, sun and headlights do not reduce contrast.
- **Language, text size and contrast change.** Redraw in the same update without a new announcement.

## Interfaces

### What this item provides

Register the thing `vehicle-hud` in `src/things/vehicle-hud/thing.ts`, where the feature catalogue finds it without a list. It requires `ui-framework`, `hud-core-readouts`, `localized-text-system`, `player-activity-state` and `damage-model`. These also place its update after the car physics, so it reads the speed of the same step. It returns this service. Another feature gets it with `ctx.get('vehicle-hud')` after it adds `vehicle-hud` to its own `requires`:

```ts
type Vehicle={id:string,kind:string}
type Values={
  vehicle:Vehicle
  motion:{speed:number,        // m/s, never negative
    gear?:number|'D'|'N'|'R'}
  energy:readonly {kind:'fuel'|'charge',amount:number,capacity:number}[]   // both in one unit, any unit
  condition:{cp:number,engine?:number}   // smallest CP, and the engine's own; engine defaults to cp
  engine:{state:'check'|'hot'|'failing'|'start'|'stalled'|'dead'}|{state:'ok'}
  tyres:readonly {wheel:string,state:'ok'|'low'|'flat'|'missing'}[]
  lamp:{failed:number}
}
interface VehicleHud{
  read():Readonly<State>      // vehicle, shown digits, gear, rows, marks, words, form, bounds
  subscribe(fn:(e:{previous:State,current:State,raised:readonly string[]})=>void):()=>void
  attach<K extends keyof Values>(owner:string,facet:K,priority:number,
    read:(v?:Vehicle)=>Values[K]|undefined):()=>void   // v is missing only for the vehicle facet
  review():Readonly<{form?:string,dropped:string[],errors:string[]}>
}
```

`raised` names each new or worse warning once, for example `engine.hot` or `energy.low`, so `vehicle-audio` or `interface-sound-set` can play a sound. A provider must be a plain read without side effects. For one facet the highest priority that returns a value wins. `attach` throws an error that names the owner for an unknown facet, an empty owner, or a facet and priority already in use. It never accepts a provider that it will not read. Built-in readers have priority 0, the `vehicle-framework` reader has 50, and the item that owns a facet uses 100.

Call subscribers after the panel has been written, one at a time in the order they joined. They run inside the host update, so a slow one delays the frame. A subscriber may only store or queue work. If one throws, remove it and record it in `review().errors`, as the core readouts do by removing it.

No wishlist entry lists `vehicle-hud` in its `deps`, so no other item needs a further hook.

### What this item uses

|Facet|Works now|When the owner is built|
|---|---|---|
|vehicle|`drive.car` with `parking.key`, and through the new `city.rides` hook `cabins.exiting` and `cycles.active` as `cycle-0` (rental) or `cycle-1` (motorcycle)|`VehicleService.occupant('player')` with the driver role|
|motion|`drive.exitSpeed`, `drive.speed`, `cycles.speed`|`read(handle).gear` and `shift` events from `vehicle-handling-physics`. The speed rule does not change.|
|energy|`cycles.fuel` in litres of 11.2, `cycles.charge` of 100|stores in mL or Wh from `vehicle-framework`, filled and drained by `fuel-and-refuelling`|
|condition, engine|new hook `drive.condition`|parts from `vehicle-framework` and `vehicle-damage-and-deformation`; hot, start and stalled from `tyres-wheels-and-mechanical-damage` and `vehicle-condition-and-wear`|
|tyres|no data, so no mark|puncture and attachment from `vehicle-framework`, pressure from `tyres-wheels-and-mechanical-damage`|
|lamp|no data, so no mark|requested and failed circuits from `vehicle-lights`|

None of the owners in the third column is built today. `vehicle-framework`, `vehicle-handling-physics` and `vehicle-lights` have specs, whose names are used here. The others have only wishlist entries. The feature host has no lookup for optional services: `ctx.get` throws for any ID that is not in `requires`, and an ID in `requires` that does not exist stops the game from starting. So use one of two ways. When `vehicle-framework`, `vehicle-handling-physics` or `vehicle-lights` is already in `src/things/` as this item is built, add its ID to `requires` and attach a reader here. For an owner that is built later, its builder either adds the ID here or adds `vehicle-hud` to the owner's `requires` and calls `attach`. Never do both for one owner, because that is a cycle. `driving-controls-and-camera` has no spec yet. This item needs only two things from its wishlist entry: its cameras must keep `drive.car` set, and its touch pedals must be reported through the existing control reservations, so that placement avoids them.

### Changes to shared code

Line numbers are for `89bf1f55`.

1. **Condition hook.** In `src/things/damage-model/world.ts`, set `drive.condition=(car)=>number|undefined` next to `drive.operable`. It returns the `engine` part's CP from `model.readPart`, using the same vehicle identity as `operable`. It returns undefined for a vehicle that the damage model does not know, such as a car in the body lab, which has its own physics. Clear it in the same cleanup, and only if it is still the same function. Declare the optional field in `src/driving.ts`.
2. **Brake prompt.** `src/main.ts` line 514 is the only use of `interaction.car.brake`, which reads `{speed} km/h · Brake`. Add the optional field `drive.speedShown?:()=>boolean`, which this item sets. When it returns true, use a new message `interaction.car.brake-short`, "Brake" and "Freiner". It returns true only while the panel is visible with a speed in it. Otherwise keep the old message, so the speed is always visible somewhere. The action, the 0.55 m/s limit, the intent and the key do not change.
3. **Cycle panel.** `src/cycles.ts` prints litres or charge in `cycle.panel.motor` and `cycle.panel.bike`. While this panel is visible with an energy row for the mounted cycle, use new messages without that last value. Keep action, money and the R and F controls. The mounted check comes from a `cycles.energyShown?:()=>boolean` field. Add that result to the signature that decides whether the panel text is stale.
4. **Slot order.** `layout()` in `src/things/ui-framework/thing.ts` places displays in the order of owner and ID, so `hud-core-readouts` would take the home place before `vehicle-hud`. Sort entries in the `driving` slot first and keep the existing order for all others. The driving panel then never moves when money changes. The balance strip already treats other occupied rectangles as obstacles and settles 8 pixels below. No feature uses the `driving` slot today, so the change moves nothing else. Do not use `reserve()`, because the touch layout would move controls away from it.
5. **Rides hook.** `cabins` and `cycles` are local constants in `src/main.ts` and a feature cannot reach them. Add the optional field `rides?:{cabins:Cabins,cycles:Cycles}` to `Connections` in `src/connections.ts`, and set `city.rides={cabins,cycles}` in `src/main.ts` before `createHost`. This item reads both and writes only `cycles.energyShown`.
6. **Registrations.** Put the messages in `src/things/vehicle-hud/messages.ts` and spread them into the list in `src/things/localized-text-system/messages.ts`, beside `bodyMessages` and `touchMessages`. Import `src/things/vehicle-hud/style.css` at the top of `src/main.css`. Add a `vehicleHudQA` getter to the `walk` object in `src/main.ts`, in the same way as `bodyLab`, which reads a `WeakMap` that the feature fills in setup and clears on cleanup.

When an old rule and a new rule both apply, the panel decides how speed is shown while it is visible, and the old text decides when it is not. `cabins` decides when an exit begins. `HudReadouts` decides suppression. `colour-and-contrast-options` may replace the colours but not the shapes.

Existing tests that touch this code are `tests/play.mjs`, `tests/ui-framework.test.mjs`, `tests/hud-core-readouts.test.mjs`, `tests/touch-hud-layout.test.mjs`, `tests/free-roam.test.mjs`, `tests/city-life.test.mjs`, `tests/driver-return.test.mjs`, `tests/contact.mjs`, `tests/cycle-ride.mjs`, `tests/localized-text-system.test.mjs`, `tests/languages.test.mjs` and the check scripts of the framework, core and touch items in `tools/things/`. Add `tests/vehicle-hud.test.mjs` for the digit, level and mark rules. `play.mjs` and `city-life.test.mjs` check state, not the speed text. `cycle-ride.mjs` reads `cycles.fuel` and the start of the panel text, "R · Rent" and similar, and both stay. Add the new messages in both languages so that the language tests pass. Search for `interaction.car.brake`, `cycle.panel.motor` and `cycle.panel.bike` again before merging.

### Test control

Milestone 1 adds `walk.vehicleHudQA`, only on localhost with `?qa`:

- `clock('manual')` stops the item's clock at 0 and `clock('real')` restores it.
- `await seek(ms)` moves the manual clock forward to that time, fires due timers, runs one read and one layout, and resolves after two animation frames. `tick(ms)` only adds to the manual clock and fires due timers, for use before a real update.
- `feed(facet,value)` sets a value above all providers and reads at once. It throws for an unknown facet, or one whose milestone is not built. Feeds end when the features stop or the page reloads. `null` means no data, and `undefined` releases the facet. `feed('vehicle',{id:'probe',kind:'car'})` shows the panel without a car.
- `attach` is the service's own `attach`, because `walk` does not expose services.
- `snapshot()` returns `read()`, `review()`, the panel text, the control bounds, the number of document writes, and the number of live timers and observers. A reference taken before a stop still reports these counts after it.
- `measure(n)` calls this item's update n times between two reads of the real clock and returns the total in milliseconds.
- `reset()` releases all feeds, clears counters and restores the real clock.

The check script is `tools/things/vehicle-hud/check.mjs`. Model it on [the core readout script](../../tools/things/hud-core-readouts/check.mjs) and its `game.mjs`, which already make a private build and start Chrome with Metal. That private build replaces the feature catalogue, so it can add a small probe feature. The probe is needed because `walk` exposes neither the economy nor the text service. It requires `economy` and `localized-text-system`, makes wallet transfers with `ledger.transfer` as `fixture.mjs` there does, and sets language and text size with `text.preview`. The same private build can leave out `vehicle-hud` or make its setup throw.

## Coverage

There is one panel for the local player, and it works anywhere on the map. It has no map placement and no random choice. It covers these vehicles:

- All four parked car families, which `src/connections.ts` names Sedan, SUV, Hatchback and Sports car for body 0 to 3, on every street, lot and deck where `drive.enter` succeeds. The map data gives 6,663 parked cars, 1,681, 1,673, 1,701 and 1,608 of body 0 to 3. The 110 without a parking key cannot be entered today. All use the same reader.
- Cars taken from traffic through a cabin door, which use `driver/N` keys.
- The motorcycle and the plaza rental e-bike.
- Every later vehicle that becomes `drive.car` or attaches a `vehicle` provider.

Buses in duty mode keep their own panel. Coverage does not change with distance, time, crowd size or season. Downtown Kitchener is outside the playable map at this commit, so the last milestone checks it only when travel there succeeds.

## Art direction

Render the panel beside the approved [body readout](../../src/things/hud-core-readouts/style.css) and the [Waterloo mark](../../public/mark.svg). It must look like part of the same set. No 3D material, texture, wear or baked lettering is used.

- Background: opaque #172222 with 8 pixel corners.
- Digits, unit, gear and percentages: white. Contrast on the panel is 16.30:1.
- Fuel fill: #f0a15a, chosen because orange separates fuel from the green health bar and blue stamina bar, at 7.72:1. Charge fill: #8cdafe at 10.54:1. Damage fill: #c9d2cf at 10.56:1, chosen as a neutral metal colour.
- Every warning: gold #ffcf36 at 11.05:1. Ink #192123 on a solid gold tile has 11.09:1.
- Each track has a 1 pixel white outline. A low bar adds the same notch and exclamation mark as the health bar.
- In forced colours use Canvas, CanvasText and Highlight, and keep all shapes.

Draw original flat symbols on a 16 by 16 grid with a 1 pixel inset and 2 pixel strokes: a fuel pump with a hose, a battery with a terminal and a bolt, a car seen from the side for damage, an engine block for check and failing, the block with a diagonal bar for start, stalled and dead, a thermometer over a wave for hot, a round tyre with an exclamation mark for low, a tyre with a flat base for flat, a hub with a diagonal bar for missing, and a lamp with a cross for a failed light. Symbols keep their size in every camera. There is no reduced version.

### Desktop form

Use it for a fine pointer and a window wider than 620 pixels. Sizes are CSS pixels at text size 1. The panel is 192 wide with 8 of side padding, so 176 are usable, and 6 above and below.

|Row|Height|Contents|
|---|---|---|
|Speed|32|digits 700 28/32, 4 gap, "km/h" 600 14/19 on the digits' baseline, gear 700 16/22 at the right edge|
|Fuel or charge, one or two|22|symbol 16, 4 gap, track 100 by 6, 4 gap, percentage in 52|
|Damage|22|the same as fuel|
|Marks|22|up to three 20 by 20 cells with 4 gaps, 4 gap, words|

Rows are 2 apart. I measured Inter with tabular digits outside the game, with the same typeface files. Three digits at 28 are 54.3 wide, "km/h" at 14 is 34.5 and "D10" at 16 is 32.2. The speed row needs 54.3 + 4 + 34.5 + 4 + 32.2 = 129.0 of 176. A meter row is 16 + 4 + 100 + 4 + 52 = 176. Three mark cells use 3 × 20 + 2 × 4 = 68, which leaves 176 − 68 − 4 = 104 for words. "Flat tyre, rear right" is 143.7 and fits beside one mark, where 176 − 20 − 4 = 152 remain.

Heights are 12 + 32 = 44 for speed alone, and 24 more for each row: 68, 92, 116, and 140 with all rows of a hybrid. The home place at 960 by 540 is (746, 73), measured for the balance strip in the core readout spec. The tallest panel ends at 73 + 140 = 213, above the aim square, which begins at 270 − 22 = 248.

### Compact form

Use it for a coarse pointer, a width of 620 or less, or when the desktop form does not fit. The panel is 118 wide with 4 of padding, so 110 are usable.

- Speed line, 22 high: digits 700 20/22, 3 gap, unit 600 12, gear 700 14 at the right edge. 38.8 + 3 + 29.5 + 4 + 28.2 = 103.5 of 110.
- Meter line, 19 high: one, two or three equal cells for fuel, charge and damage with 4 gaps. Each has a symbol of 16, a gap of 2 and a track. One cell leaves 110 − 18 = 92 of track, two leave 53 − 18 = 35, and three leave 34 − 18 = 16. There is no visible percentage. A low bar gives 8 of its track to the exclamation mark.
- Mark line, 19 high: up to three 18 by 18 cells with 4 gaps, then words at 14/19.

Heights are 4 + 22 + 4 = 30, 49 with the meter line and 68 with marks. At 320 by 480 the home place is x = 320 − 12 − 118 = 190, y = 64, and the panel ends at 132. The aim square ends at 182, so 190 − 182 = 8 pixels remain even beside it. At 480 by 320 the home place is x = 350, y = 64.

If the 68 pixel form does not fit at home, move the marks into a side column 58 wide on the left: three cells of 18 with 2 gaps make 58. The panel becomes 4 + 58 + 2 + 110 + 4 = 178 by 49. At 480 by 320 it begins at 480 − 12 − 178 = 290, which is 28 right of the aim square's edge at 262, and ends at y = 113. Words go under the marks and must fit in 58.

### Words and larger text

Words are chosen by measurement at the current size: the full words, then a short form ("Engine", "Flat tyre", "Tyre", "Low", "Empty", "Moteur", "Pneu crevé", "Pneu", "Bas", "Vide", trying the longer one first), then no visible words. The symbol always remains and the accessible text is always complete. For example, "Check engine" is 106.5 wide at 16 and does not fit in 104 beside three marks, so "Engine" at 52.9 is used. Never cut or shrink a word.

Multiply type and line height by the text size from 1 to 2. Symbols and tracks keep their size. Either form may grow in width and height to its measured content, always from its right edge. If a form does not fit, try in this order: desktop, compact, compact with the side column, compact without the gear, then without the damage cell, then without a bar that is not low. The speed, its unit, a low energy bar and the warning marks are never dropped alone. For each candidate accept only the home place, which is the first position that the framework's exported `position('driving',…)` tries: right edge of the safe area, 52 below its top. If no form fits at home, let the framework's `position()` place the smallest form. If that fails too, hide the panel, record it in `review()` and let `speedShown` return false.

Register one passive display, `{id:'readout',slot:'driving',kind:'hud',capture:'passive'}`. It has no focusable child and lets every pointer through. Give the meters the native meter role with localized values. Put new warnings into one polite live message with the full words and the wheel. Never announce digits, gears, expiry or a return from suppression.

### Budget

There is one panel. It adds 1 × 0 = 0 triangles, 0 draw calls and 0 MB of texture memory, so no compressed texture format is used. It makes no network request and uses the fonts that are already loaded. It writes nothing to the document while its content is unchanged. While driving it writes at most 10 digit updates a second. The host callback has a budget of 0.05 ms on average on Ralph. This limit is chosen and nothing was measured for this item. It is about 1 percent of the 4.467 ms median update that the vehicle framework spec measured at the plaza on an older commit. The builder must measure the plaza update again at the start of milestone 1, and the callback with `measure` at the end of each milestone. If the callback misses the limit, make it cheaper or report the result.

## Milestones

```json
[
  {"title":"Speed and gear while driving","goal":"Show the panel with stable speed digits and gear only while the player drives a car, in desktop and compact forms, placed first in its slot, with the rides hook, the short brake prompt and the test control."},
  {"title":"Fuel, charge and damage levels","goal":"Add the energy and damage rows with their thresholds, holds, providers and the engine condition hook, and hide every level that has no data."},
  {"title":"Warnings for engine, tyres and lamps","goal":"Add the three marks with severity, words, French, large text, the side column, announcements and recovery from bad providers."},
  {"title":"Every vehicle across the map","goal":"Cover all car families, traffic cars, the motorcycle and the rental e-bike, connect owners that are already built, and pass restart, coverage and performance checks."}
]
```

## Acceptance checks

### Common setup

No check below has been run, because this item is not built. The sequences were traced in the code at `89bf1f55`. Positions of parked cars, standing places and the open lot were tested against the map and collision data in Node, without the game.

Build privately and open `?qa` on localhost in Chrome with Metal, muted, at device scale 1 and with a fresh profile. Use the page setup of `tools/things/hud-core-readouts/game.mjs`. It answers `/conditions` with `{clock:epoch,report:null}`, where the epoch is 2026-12-19T17:00:00Z, fixes `Date.now` at the same value, seeds `Math.random` with 12345, and stores `{"sky":"Clear","minute":720}` under `waterloo.atmosphere.v1` before the page loads. Replacing `Date.now` alone does not set the game's date or time. Wait for `walk`, `walk.things.ready`, `walk.ui`, `document.fonts.ready` and the `ready` and `ui-ready` body classes, and await `walk.streaming.drain()`. That setup calls `walk.freeze()` as soon as `walk` exists, so nothing moves unless a check calls `walk.update`.

Positions are metres east and south. Angles are radians.

- **LOT** is `await walk.bodyLab.reset([-20,-952,-1.5708,0.31],138)`, an open asphalt lot. Place a car with `walk.bodyLab.place({car:'player',id:'hud-car',family:0,position:[0,0,0],yaw:-1.5708,speed:0})`. It is the player's car, but it has no damage parts and no fuel store. The player view is the following drive camera. The reset also sets Clear, minute 720 and hides traffic and residents.
- **LOT-WIDE** is a separate recording camera at [14, 34, −900] that looks at [14, 0, −945] with a 55 degree field of view. It does not move with the player's aim. The HUD is drawn over it. Set this camera after the update and before `walk.render()`.
- **PLAZA** is `await walk.go(258.817325,-246.919818,2.061,0.3)`, beside parked car `257.45/-246.19/1`.
- **PLAZA-WIDE** is a separate camera 8 m east, 9 m up and 8 m south of the player's feet at PLAZA, looking 0.7 m above the feet with a 72 degree field of view.
- **Desktop** is 960 by 540 with a fine pointer, **portrait** is 320 by 480 with touch and **landscape** is 480 by 320 with touch.

In lab checks, one step is `walk.bodyLab.advance(1/60,60)` alone. It already calls `walk.update` once, so a second call would make two steps. It does not render. Call `walk.render()` for a frame. Times such as "at 40" are milliseconds on the manual clock, set with `seek`. Positions may differ by 0.5 pixel.

### Checks

1. **Milestone 1, player view, digit rule.** LOT, desktop, player camera, manual clock. Feed `motion` with gear D. At 0 feed 0 m/s and expect 0. At 40 feed 13.9 (× 3.6 = 50.04) and expect 0 until 99 and 50 at 100. At 220 feed 14.05 (50.58, a difference of 0.58) and expect 50. At 240 feed 14.06 (50.616, a difference of 0.616) and expect 51 at once, because 140 ms have passed. At 320 feed 0.13 (0.468) and expect 0 at once. At 340 feed 0.17 (0.612) and expect 0 until 419 and 1 at 420. At 440 feed 8.33 with gear R (29.99) and expect R at 440 and 30 at 520. At 540 feed 300 (1,080) and expect 999 at 620. The left edge of the unit must be the same at every step.

2. **Milestone 1, wide view, real driving.** LOT, desktop, LOT-WIDE, manual clock. Before every step call `tick(1000/60)`. Call `walk.bodyLab.cars.input(1,0,false)` for 300 steps (5 s), then `input(0,0,true)` until the car stops, at most 600 steps, then `input(-1,0,false)` for 90 steps. At every step compute `v = 3.6 × drive.exitSpeed`. The shown number may differ from v by at most 0.6 plus the change of v during the previous 7 steps, because 100 ms is 6 steps and one more covers sampling. Expect D, then 0 in the same step in which v falls below 0.5, then R from the first step with `drive.speed` below −0.10. Record the digits, v and a frame every 0.5 s. The panel keeps one position. By the present handling numbers this car reaches about 16.6 m/s in 43 m and stops about 16 m later, near x = 39, and the map data shows clear asphalt to x = 60. The digits must therefore pass 50.

3. **Milestone 1, edge case, entry and exit.** PLAZA, desktop, real clock, with frames from the player camera and PLAZA-WIDE. There is no panel on foot. Press E and choose "Get keys". The money changes from $45 to 45 − 12 = $33. Expect the panel with 0 and D in the first update where `drive.car` is set and `HudReadouts` is not suppressed. The choice menu closes before the car is entered. Its place is (746, 73) and the balance strip is at y = 73 + 44 + 8 = 125. Hold S for 84 updates of 1/60 s, as `tests/play.mjs` does. Expect R, and a prompt that says "Brake" with no number while `exitSpeed` is above 0.55 m/s. Press E, advance 48 updates and expect 0. Press E again. In the first update with `cabins.exiting` set, the panel is absent although `drive.car` is still set. Advance 84 updates (1.4 s, past the 1.30 s exit) and expect the player on foot with no panel. Repeat the drive in a private build whose catalogue leaves out this item and expect the old prompt with its number, about 4.6 × 1.4 × 3.6 = 23 km/h.

4. **Milestone 1, edge case, placement.** Use the probe vehicle at LOT in all three sizes, on player and wide cameras. Expect these rectangles for speed alone: desktop (746, 73) 192 by 44, portrait (190, 64) 118 by 30, landscape (350, 64) 118 by 30. Make ten transfers of 125 cents between the wallet and the bank with the probe feature, one every 200 ms. The driving panel must not move and the balance strip must stay at least 8 pixels away or withdraw by its own rules. No rectangle may cross the aim square or a visible control. Open the map with M, then close it, without calling `walk.update` in between, because the game makes no updates while the map is open. The panel is absent while it is open and returns at the same place. `document.elementFromPoint` at the panel's centre must return the `#scene` canvas.

5. **Milestone 2, player view, fuel.** LOT with the probe vehicle, desktop, player camera, manual clock, motion 0 m/s. Feed one fuel store with capacity 60,000. At 0 feed 9,600 (16 percent) and expect 16 percent, a 16 pixel bar and height 68. At 40 feed 9,000 (15 percent) and expect a gold symbol, "Low fuel" in place of the bar, and 15 percent. At 100 feed 9,600 and expect the warning to stay, because 0.16 is below 0.17. At 140 feed 10,200 (17 percent) and expect no warning and a 17 pixel bar. At 200 feed 3,000 (5 percent) and expect a gold tile with words. At 240 feed 0 and expect "Out of fuel" and 0 percent. At 3,500 the words are still present, 3,260 ms later. At 3,540 feed 240 (0.4 percent) and expect 1 percent without words, still critical. Repeat with a charge store of capacity 1,000: 110 gives no warning and 100 gives "Low charge". At 3,200 ms after that the words are gone and a gold bar of 10 pixels shows the notch and the exclamation mark. Then 119 keeps the warning and 120 clears it.

6. **Milestone 2, wide view, damage.** The same setup with LOT-WIDE and no energy. Feed condition 100 at 0 and expect no row. At 40 feed 90 and expect 90 percent until 3,239 and no row at 3,240. At 3,300 feed 74 and expect the row still present at 7,000. At 7,040 feed 25 and expect a normal bar. At 7,080 feed 24 and expect gold with a notch. At 7,120 feed 0 and expect 0 percent. At 7,160 feed 100 and expect 100 percent at 10,359 and no row at 7,160 + 3,200 = 10,360. Then test the real reader, with a real car because the lab car has no parts. Reload, enter the car at PLAZA as in check 3 and keep the manual clock. `walk.city.drive.condition(walk.city.drive.car)` and `walk.city.damage.readPart('cars:257.45/-246.19/1/body/engine').cp` are both 100, and there is no row. Call `walk.city.damage.contact('cars:257.45/-246.19/1/body/engine','player','explicit',{dose:40})`. Steel loses 40 / 4 = 10, so after one update expect 90 percent for 3,200 ms. Repeat with a dose of 200, which removes 200 / 4 = 50, and expect 40 percent that stays. No crash can be used here, because crashes do not reach the engine today.

7. **Milestone 2, edge case, missing and bad data.** The same setup on the player camera. A lab car without a framework store has no energy row. Feed two stores, fuel at 50 percent and charge at 4 percent. Expect two rows, height 92 and no warning. Lower the fuel to 15 percent and expect both rows to warn. Then release the energy feed, because a feed hides every provider. With the test control's `attach`, attach a provider at priority 20 that returns fuel at 50 percent, and three bad ones at 30, 40 and 60: capacity 0, an amount of NaN, and one that throws. Expect 50 percent in the same update, one error for each bad owner in `review()`, the throwing provider detached and digits that continue. A second attachment at priority 20 throws, and so does an attachment to the facet `boost`.

8. **Milestone 3, player view, warnings.** LOT with the probe vehicle, desktop, player camera, manual clock. At 0 feed engine check and expect a gold outline mark with "Check engine" until 3,199. At 3,200 expect only the mark. At 3,240 feed one flat tyre at the front left. Expect the tyre mark as a solid tile to the right of the engine mark, with the short words, because 176 − 44 − 4 = 128 pixels are too few for 138.8, "Flat tyre". At 3,280 feed lamp 1 and expect three marks in the order engine, tyre, lamp with "Light out". At 3,280 + 3,200 = 6,480 expect the tyre's words to return, because it is the only critical state. At 6,520 feed engine hot and expect the thermometer and "Engine hot" (82.4 of 104). Expect one live message for each new state, four in total, with "front left" in the second. Repair all at 6,560 and expect no marks and no message. No symbol blinks: two frames 500 ms apart with no input are identical inside the panel.

9. **Milestone 3, wide view, French and small screens.** LOT-WIDE with fr-CA. Feed speed 27.78 (100.0, shown 100), gear 10, fuel at 15 percent, condition 24, engine failing, two flat tyres and one failed lamp. Capture desktop, portrait and landscape at text sizes 1, 1.5 and 2. At size 1 expect desktop height 116, portrait (190, 64) 118 by 68, and in landscape either 118 by 68 at (350, 64) or, when a control is in the way, 178 by 49 at (290, 64). At every size the speed, its unit, the low fuel bar and three marks are present, no word is cut and all rectangles stay 8 pixels from controls and the aim square. `review()` names what was dropped. The accessible text has the full French words. Set the language and the text sizes with the probe feature. Repeat once in forced colours and check that all shapes remain.

10. **Milestone 3, edge case, suppression and precedence.** PLAZA, after entering the car as in check 3, desktop, both cameras, real clock. Press M to open the map and make no update. The panel is absent. Feed engine stalled while it is hidden and close the map. Expect the mark and "Engine stalled" to appear on return and to be announced once. Feed fuel 0 as well and expect "Out of fuel" and no stalled mark. Feed fuel at 50 percent and expect the stalled mark again. Feed engine check together with condition 0 and expect "Engine dead". Then attach a tyre provider at priority 100 that reports a flat tyre, detach it, and attach another at the same priority that reports all tyres ok. Call the first release function again. The second provider must stay attached and no mark may appear.

11. **Milestone 4, player view, cycles.** Desktop, Clear, minute 780. As in `tests/cycle-ride.mjs`, call `walk.city.state.money.adjust(600000)` and `walk.cycles.save()`, which adds $6,000, and reload, because $45 does not buy the motorcycle. The two cycles stand in different places. For the rental go to `walk.go(254.153,-244.229,-2.64)` and press R three times, with an update after each, to rent, put on the helmet and mount. For the motorcycle, dismount, go to `walk.go(273.649,-254.881,-2.64)`, press R to buy, update for 1.2 s, then press R twice. On the motorcycle at 1.2 L expect round(100 × 1.2 / 11.2) = 11 percent, a low warning, no gear and no damage row. The cycle panel shows its action and money but no litres. Hold W. Within 32 m of its bay a cycle is limited to 1.66 m/s, so expect 6 km/h (5.98) at first. The first 32 m take about 32 / 1.66 = 19 s. Continue for up to 60 s of game time, or until the panel says that the rider must yield. After the limit ends expect the motorcycle to reach 36 km/h (10 m/s) and never more. The rental at 100 percent charge reaches 20 (5.55 × 3.6 = 19.98), with no charge in the cycle panel. To dismount, release W, wait for 0 and press R. In the middle of a route this returns the cycle to its bay. Expect no panel, and the litres or charge in the cycle panel whenever its own rules show them. An ordinary walk shows no panel. For a `fleet` trip follow the ride in `tests/fleet-play.mjs` until `walk.fleet.moving` is true, and for transit walk into an ION car that waits at a platform and update until one of `walk.transit.trains` has `boarded` true. Expect no panel in either, because `drive.car` stays empty.

12. **Milestone 4, wide view, every family and both cities.** At LOT, with LOT-WIDE, place each of the families 0 to 3 after a fresh reset and drive 120 steps. Expect the same panel for all. Then reload and step live updates. For a traffic car, copy the setup of `tests/driver-contact-play.mjs`: spawn a driver on `walk.traffic.lanes[9]` at the point nearest (849.425, −430.505), stop it, clear the other traffic within 85 m, and stand 1.93 m to the left of its centre, facing the car. That test only opens the door and retreats, so the rest is new. Press E and update for 1.92 s. Press E and update for 0.9 s, past the 0.84 s pull. Press E and update for 1.1 s, past the 1.05 s entry. Expect `drive.car.parking.key` to be `driver/` and the driver's number, and the panel with 0 and D. For the east side use `walk.go(1403.686,416.397,-2.548,0.3)`, beside the hatchback `1404.55/417.68/2`, press E, choose "Get keys" and expect the same panel. Use a fresh profile for this, because the theft leaves a report, and an open report blocks new keys. Last, call `walk.go(3840,2050,0,0.17)` for downtown Kitchener. Today that point is outside the world and the call throws a `RangeError` with "Unavailable destination". Report that and pass this part. When the call succeeds, repeat the parked car check there. Write a table with place, key, family, facets with data and facets without data. Facets whose owning item is not built are reported as waiting and do not fail the check.

13. **Milestone 4, edge case, stop and restart.** PLAZA, after entering the car as in check 3, both cameras, desktop. Feed low fuel and a flat tyre. Call `walk.things.stop()`, which stops every feature, not only this one. Keep the test control in a variable first. Expect no panel, no live message, no timer or observer of this item in its `snapshot()`, and undefined `drive.speedShown` and `cycles.energyShown`. `await walk.things.restart()`, make one update, and expect one panel with 0 and D and no warning, because the feeds ended with the old session. Feed the low fuel and the flat tyre again and expect one announcement for each. Now make this item's setup throw after it has registered its display, with a flag in the private build, and stop and restart again. Expect `walk.things.ready` to be true, no panel, the error in `review()`, the old prompt with its number while the car moves, and working core readouts. Clear the flag, stop and restart, and expect the panel. Repeat with an error thrown from the item's update. Only this item stops, and the old prompt returns. Reload the page and expect no storage key from this item.

14. **Milestone 4, performance.** LOT and PLAZA, player and wide cameras, desktop, after streaming settles. For each view call `walk.render()` and read `walk.info()` straight after it. Make no update between the readings. First read twice with the panel hidden, and go on only when both agree, so that shadows and loading have settled. Then read with the panel shown with all rows of check 9, and hidden again. Draw calls, triangles and textures must be equal in all readings. With constant feeds, call `measure(1000)` and expect 0 document writes and at most 1,000 × 0.05 = 50 ms. The updates are timed together because one is shorter than the step of the browser's clock. With speed fed as a ramp from 0 to 90 m/s over 10 s of manual clock, expect at most 10 × 10 + 1 = 101 digit writes. Expect no new network request and no page error.

## Out of scope

- Fuel use, refuelling, running dry and leaks belong to `fuel-and-refuelling`.
- Tyre pressure, punctures, steam, smoke, stalling and engine fires belong to `tyres-wheels-and-mechanical-damage`. Overheating wear, dead 12 V batteries and the odometer belong to `vehicle-condition-and-wear`.
- Forces, gears and speed belong to `vehicle-handling-physics`. Damage to parts belongs to `damage-model` and `vehicle-damage-and-deformation`.
- The dashboard inside the cabin belongs to `vehicle-interiors`, and lamp switches and turn signal arrows to `vehicle-lights`.
- Pedals, steering controls and driving cameras belong to `driving-controls-and-camera`.
- Warning sounds belong to `vehicle-audio` and `interface-sound-set`.
- Speed limits, police notices, routes and the radar belong to their own HUD items. Health, money and status rows belong to `hud-core-readouts`.
- The bus duty panel and the dashboards of shared e-scooters and e-bikes keep their present owners.
- A choice of mph, a rev counter and a movable panel are not part of this item.
