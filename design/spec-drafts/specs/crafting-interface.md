# Workbench screen

## Summary

Pressing E at any registered crafting station opens a screen beside the character that lists what can be made there. For each result it shows the stock it would use and where that stock is, what is missing and where such things are found, the time, the likely quality and the risk. A model of the selected result turns slowly at the top of the screen. Pressing Make closes the screen at once and the character does the work at the bench in the world, with a tool in hand and a small progress bar beside the prompt area. A recipe the player has not learned stays hidden until they have seen something like its result, and then it appears as a dark silhouette without a name. The screen uses the job rules of crafting-system and the panels of ui-framework, and it changes no crafting outcome.

## References

All web pages were read on 24 December 2026. No video was played and no footage was timed for this spec.

- [Animal Crossing: New Horizons 3.0 update history](https://nookipedia.com/wiki/Animal_Crossing:_New_Horizons/Update_history/3.0), update released 14 January 2026. Crafting now draws on materials in storage as well as in the pockets, and a player can choose up to ten copies. Take the first idea: the screen counts everything the bench can reach, and the player never has to move stock into a pocket first. The second idea is left out because crafting-system starts exactly one job per choice.
- [Animal Crossing workbench recording](https://tenor.com/view/acnh-animal-crossing-nintendo-switch-nintendo-crafting-gif-17651664), 28 June 2020, 37 frames at 20 fps. The author of [crafting-system](crafting-system.md) counted it: frames 21 to 28 (00:01.050 to 00:01.400) from the arm swinging out to the tool high is 0.35 s, frames 28 to 31 (to 00:01.550) to contact is 0.15 s, and frames 31 to 33 (to 00:01.650) to settled is 0.10 s. This spec inherits those counts and did not repeat them. The clip shows no menu and no input latency.
- [GamesRadar on The Last of Us Part II](https://gamesradar.com/uk/the-last-of-us-2-details), 24 June 2020. Take the principle that the character does the bench work on the actual object and that it agrees with the inventory. Gun work is excluded by the game direction.
- [Minecraft Wiki, Recipe book](https://minecraft.wiki/w/Recipe_book), no date shown on the fetched text. Recipes without their materials are marked, one button switches between all recipes and craftable ones, and a search field narrows the list. Take all three.
- [VeiledRecipes](https://github.com/sighsorry1029/VeiledRecipes), a Valheim mod, no release date shown. Unknown recipes use silhouettes in place of icons while names, descriptions and requirements stay hidden. Take that division of what is shown and hidden.
- [Sedra Student Design Centre facilities](https://uwaterloo.ca/sedra-student-design-centre/facilities), page dated November 2025. It places the student machine shop in E5-1101 and the Rapid Prototyping Centre in E5-2002, with separate electronics and paint rooms. Take the fact that one building has several stations with different tools, so the screen always names the station it belongs to.
- [Crafting-system](crafting-system.md), [ui-framework](ui-framework.md), [crafting-materials](crafting-materials.md) and the code in `src/things/crafting-system/` and `src/things/ui-framework/`, read 24 December 2026. Only milestone 1 of crafting-system is built: one product, the wooden spoon, with the routes `blank` and `rail`. A search of `src/` found no production call to `registerStations`; the only bench is the test bench in `tools/things/crafting-system/probe.mjs`.

## Player experience

The player walks up to a wood bench. The prompt reads "Use the wood bench". They press E and the screen is there, on the right side of the picture, while the character and the bench remain visible on the left. The world keeps running behind it.

The result the player made last at this kind of bench is already selected, or otherwise the first thing they can make now. Its model turns at the top. Under its name is one line with the quality, the time and the risk. Below that, the list of results starts with the ones that are ready. The selected row opens to show the available ways to make it and each piece of stock: "hardwood blank, with you", "on the bench" or "nearby". If something is missing, the line under the name says what it is and where such things turn up: "Missing: reclaimed hardwood rail. Broken chairs and reuse stores."

Pressing E again, or clicking Make, closes the screen. In the same moment the character turns to the bench, takes up the saw and begins. The camera stays under the player's control. A small bar near the action area shows the remaining time. Walking away stops the work and nothing is lost. At the last stroke the finished spoon lies on the bench and the prompt offers to pick it up.

Some rows show only a dark shape. The player held a toy car at a friend's house, so the list at the print station now has a car-shaped silhouette called "Something you have seen". It turns like the others, but it has no name, no materials and no way to start it.

A good version answers "can I make this, and if not, why not" without any scrolling for the selected result. It opens and closes instantly, rows never move under the pointer, and the numbers on the screen match what happens. A bad version covers the character, lists greyed rows without a reason, shows a spinning generic cube for a spoon, plays a loading bar over a motionless character, needs a second confirmation, or tells the player the name of a recipe they do not know.

## Behaviour and numbers

### Opening

Register an interaction provider named `crafting-interface`. `crafting.near(view.feet)` returns every station in the same 12 m index cell, so keep only those within reach and height. For each, publish one offer with the slot `interact`, intent `openMenu`, kind `menu`, priority 161 and the same space as the crafting offer: aim at the station's work point, 1.20 m reach, 0.45 m height allowance and 0.12 m control radius. Priority 161 is chosen because it is one above the crafting offer at 160, so the screen wins at the same bench and loses to any operated control that an owner ranks higher. The resolver already rejects a wall, floor, intact glass or shut door between the player and the bench, so the screen adds no second test.

Withhold the offer in these cases, checked in this order:

1. `crafting.waiting('player',station)` returns a finished piece. The existing "Pick up the …" offer wins.
2. The player has an attended job in progress, or is seated, riding, driving, swimming or airborne. Activity refuses `openMenu` during another action but allows it in those body states, so test `activity.read().body` here. The crafting service has no list of running jobs; follow the player's job from its events.
3. A station item has selected a route for the player and `crafting.offer` returns a plan for it. E then starts that route directly, as crafting-system requires. If the selected route cannot start, this screen opens instead and explains why.

The label is "Use the" followed by the station name in lower case. The offer exists even when nothing can be made. Today such a bench gives no prompt at all.

`begin` returns `true` and queues the opening in a microtask, because `present` cancels the current interaction handle. Register the activity owner once with `activity.register('crafting-interface',{openMenu:0,menuChoice:0,closeMenu:0})`. Without `openMenu` in those rules, activity rejects the focus, and `menuChoice` is refused until a focus exists.

The microtask first checks that the station still exists and that `ui.read().owner` is `play`. It then sets the activity focus with `activity.sync('crafting-interface',{focus:{owner:'crafting-interface',page:'bench'}})` and calls `present`. If `present` returns `false`, which it does while another panel, the map, the lift or a flight is active, clear the focus and leave everything as it was. The panel's close handler clears the focus for every reason: `back` (Escape), `close` (×), `interrupted`, `removed` or the reason given to `dismiss`. A focus left behind would block the phone, the map and all work. The screen appears in the frame that handles the press, with no opening animation and zero added milliseconds. This follows the ui-framework rule that accepted commands add no frames.

### Layout

Register one definition `{id:'bench',kind:'menu',slot:'menu',capture:'blocking',columns:1}`. The panel keeps the framework's colours, type and 44 px targets. Lengths below are CSS pixels.

| Viewport | Position and size | Preview |
|---|---|---|
| Width 800 or more, height 400 or more | Right edge at `--right`, vertically centred, 390 wide | Full content width, 140 high |
| Width under 800, height 400 or more | Framework centre position, up to 390 wide | Full content width, 88 high |
| Height under 400 | Framework centre position, up to 390 wide | 104 wide and 66 high, with the text to its right |

The insets are the `--left`, `--right`, `--top` and `--bottom` values in `src/main.css`. With no device safe area, `--right` is 36 px on a large window, 22 px at widths up to 960 or heights up to 680, and 16 px for touch or widths up to 620. The 800 px limit is chosen because the panel then starts at 800 − 22 − 390 = 388 px with a mouse or 394 px with touch, which leaves the character near the screen centre partly visible. At 844 px with touch it starts at 438 px, beyond the centre at 422 px. At 960 px with a mouse it starts at 960 − 22 − 390 = 548 px and the centre is at 480 px. How much of the figure stays visible has not been seen in the game.

The framework inserts the preview after the text, before the list. Place it above the text with CSS order, scoped to this panel. Title, text and preview stay fixed and only the list scrolls. `.ui-list` already scrolls, with a height limit that allows only 112 px for everything else, so override that limit here. The Make button sticks to the bottom of the list. When the text size setting, which runs from 1 to 2, is above 1.25, the whole panel scrolls instead, because fixed parts could fill a small screen.

At 480 × 320 with touch the panel is at most 320 − 20 − 32 = 268 px high, or 236 px inside its padding. The title takes 44 px, the preview and four 22 px text lines beside it 88 px, and the list's top padding 8 px. That leaves 96 px: one 44 px row, an 8 px gap and the 44 px Make button. To stay within four lines at this size, show the name, quality, time and risk percentage and the first line of the reason. Move the lost material, the practice line and the rest of the reason into the list as text rows.

The list contains, in this order:

1. A toggle "Only what I can make now", when more than 8 results are listed.
2. A search field "Find", when more than 24 results are listed. It matches any part of the name, ignoring case and accents. It never matches a silhouette, which would reveal its name.
3. One row per result. The selected row is followed by its own detail rows.
4. The Make button, bound to `KeyE`. E typed in the search field is text and never activates Make.

The framework also lets digits 1 to 9 press the panel's first nine buttons in order, including toggles and Make. Keep that behaviour and show no digits.

The limits 8 and 24 are chosen. At 960 × 540 the list shows about two rows above Make, so they are about four and twelve screens of rows.

### Rows and order

Group the previews from `crafting.list('player',station)` by product, so two ways to make a spoon are one row. A row shows a picture from milestone 2 on (48 px, or 28 px when the height is under 400 so that the row stays 44 px high), the name and one of these details: "Ready"; "Missing 1", with the number of empty slots; "Needs a better tool"; or "Not now" for every other block.

Sort ready rows first, then rows with missing stock by ascending number of empty slots, then rows with missing tools, then other blocked rows, then silhouettes. Within a group sort by name, and sort silhouettes by product ID. Compute the order when the screen opens and when the filter changes. While the screen is open, changes update a row's detail but never move it. This rule is chosen so that a row cannot slide away under a press.

Select at opening the product last started at this station family, if it is listed. Otherwise select the first row. Within a product select the way last started, then the first ready way, then the way with the fewest empty slots, with ties resolved by catalogue order.

### Details of the selected result

The text under the title has these lines:

1. The product name.
2. Quality, time and risk from the preview: "Rough, quality 45. 2.4 s. 10% risk of losing the hardwood blank." Use `grade`, `quality`, `seconds`, `failure` and `loss`. At zero risk write "No risk".
3. The practice line "Woodwork level 0 of 10", from `practice(actor,discipline)`. The preview has no discipline; read it from the route in `crafting.result(product).routes`.
4. The block reason, only when there is one, from the table below.

For the first spoon on a level 1 bench, difficulty D is 1, skill S is 0 and tool surplus B is 0. Risk is 10 × 1 − 4 × 0 − 5 × 0 = 10% and quality is 50 + 0 + 0 − 5 × 1 = 45, which is rough. The screen always reads these values from `preview` and never calculates them.

The detail rows under the selected result are:

- One `toggle` item per way to make it, when there are two or more: "Carve a blank", "Saw and carve a chair rail". A framework panel has one `selected` ID, which the result row uses, so a `tab` could not show its own state. The way in use is pressed and its detail reads "In use".
- One row per stock slot: the unit's name, its mass and where it is. "With you" means the unit's holder is the player. "On the bench" means it is inside the station's input store. "Nearby" covers the remaining loose stock, which crafting-system finds only under the station's own `place.anchor`. A piece dropped beside the bench by another owner has a different anchor and does not count. An empty slot reads "Missing" with its source text.
- One row per missing tool: "Needs a saw, level 1".

A stock row becomes a button when more than one unit fits. Each activation chooses the next compatible unit in the crafting-system order and pins it. Pins last until the screen closes or the way changes. If a pinned unit disappears, remove the pin and use the automatic choice.

Find compatible units by calling `preview` with a pin for each candidate from `inventory.held`, `inventory.contents` and `inventory.at` that passes the catalogue's `fits`. Keep a candidate only if the returned `units` contains it. Do this for the selected way only, and test at most 24 candidates per slot, chosen to bound the work beside a full rack.

### What is missing and where to find it

| Preview reason | Line shown |
|---|---|
| stock | "Missing:" and each empty slot's name and source text |
| tools | "Needs" and each capability and level |
| hands | "Put down what you are holding first" |
| actor | "Stand still at the bench first" |
| reach, floor, blocked | "You cannot reach the bench from here" |
| closed | "This bench is closed now" |
| permission | "You need permission to use this bench" |
| authority | "The" with the slot name, then "here belongs to someone else". Fitting stock is present without a `convert` grant for the player |
| busy | "You are already working" when the player has a job at any station. Otherwise "Someone is using this", which also covers full places and tools in use. For the player's own machine job here, "Working on it:" with the name and remaining time |
| station | "This bench has changed", then close. `list` already leaves out other families, so this appears only after a replacement |
| mass | "There is not enough material". The chosen stock weighs less than the product |
| output | "Clear the finished work off the bench first" |
| unavailable | "This bench is out of order" |
| any other | "This cannot be started now", with one console warning that names the reason |

The preview returns only the first reason it meets: position, station state, busy, tools, stock, hands, mass, then output. A missing tool can therefore hide missing stock, so always list the empty slots and missing tools as well.

If the player owns a fitting unit that is outside the bench's reach, add "You own one, but not here". Search `inventory.owned('player')` once when the selected way changes. This hint is chosen because the most useful place to look is the player's own things. Do not say where another person's property is.

The source text comes from the recipe slot today. When crafting-materials provides source classes, use its classes and name at most three, with the most common first.

### Making

Make is enabled only when the selected preview contains a `plan`. Its label is the route's verb and the time, for example "Carve, 2.4 s". One activation runs this sequence in a single call:

1. Keep the plan that is on the screen.
2. Dismiss the panel and clear the activity focus. Activity refuses work while a focus is set.
3. Call `crafting.start(plan,crafting.nextStart('player'))`.
4. On `started`, remember the product and way for this station family.
5. On `refused`, present the screen again in the same turn, with a fresh preview and the reason for the refusal. Show `stale`, `conflict`, `gap` and `missing` as "Something on the bench changed", `save` as "The game cannot save right now" and `activity` as "You cannot do that now". Use the table above for the preview reasons `start` can also return, and its last row for inventory reasons.

There is no confirmation and no wait between Make and the start of the job. If a plan contains stock that the inventory marks as disputed or stolen, the text shows "Uses stock taken from" and the owner's name before the player presses Make. No extra press is added. Today crafting-system excludes that stock altogether, so the line cannot appear until it admits such stock.

Relative to Make at 0 s, a 4-stroke job has its first peak at 0.35 s, first contact at 0.50 s, last contact and commit at 3 × 0.60 + 0.50 = 2.30 s and its end at 2.40 s. Moving, jumping, closing the window or another interruption before 2.30 s cancels without loss. After 2.30 s the result is final. If a contact is missed, crafting-system sends `miss`, then `finish` with status `missed` 0.10 s later. The stock stays and nothing is made. Crafting-system decides all of these.

### Turning preview

The preview draws the full model of the result with the game's own renderer into an offscreen target. It copies the pixels to one persistent 2D canvas. This avoids a second graphics context, which would need its own copy of every material. The feature context has no renderer: read it from the `graphics` map in `src/things/material-library/bridge.ts` with `ctx.gfx`, and show the panel without a preview if it is absent. Draw in `update`, before the game's own frame, and restore the render target, viewport, scissor, clear and shadow settings. The framework recreates the preview mount on each `present`, so the callback puts the same canvas back and its cleanup only detaches it.

- The model turns about the vertical axis at 36° per second, one turn in 10 s, chosen so that the shape reads within 3 s without drawing the eye from the list. It starts at 35° and restarts there when the selection changes. Take t from the sum of `frame.dt`, so a test that steps the game also steps the model: angle = 35° + 36° × t, modulo 360°.
- The camera has a vertical field of 30° and looks down at 20°, both chosen to show the top and side together.
- Fit the model by the cylinder it sweeps. For length w, depth d and height h, the half width is r = √(w² + d²)/2 and the half height is (h/2)·cos 20° + r·sin 20°. Scale so that the larger of the two uses 84% of its side. For the spoon at 300 × 45 × 16 mm, r is 151.7 mm and the half height is 7.5 + 51.9 = 59.4 mm. In a 358 × 140 px area the scales are 0.84 × 179/151.7 = 0.991 and 0.84 × 70/59.4 = 0.990 px per mm. The smaller one, 0.990, makes the spoon 297 px long. Because the size follows the swept cylinder, no angle clips or changes the scale.
- Light the model with one key light from the upper left at 45° and an even fill at 35% of its strength, both chosen for readable form. Use the tone curve of exposure-and-tonemapping at a fixed exposure of 1 and encode the output as sRGB. That curve exists only inside the `display` shader text in its `shaders.ts`; milestone 2 moves the curve lines into one exported string that both shaders include, with no change to the game's picture. Time of day does not change it.
- The background is `#3a4a49`, chosen to separate both light wood and the silhouette from the panel.
- Draw at most once per game frame and keep at most one asynchronous pixel read outstanding. If a read is late, keep showing the last picture. Stop drawing when the page is hidden or the panel is closed.
- With `prefers-reduced-motion`, draw once at 35° and stop. The game has no reduced motion setting of its own today.

Row pictures use the same drawing at 35° in a 96 × 96 target, one picture per frame, starting with visible rows. Keep the 64 most recently used pictures.

Resolve a model in this order: a loader registered with `registerModel` for the product ID; the owner's normal world model for that object kind, once an owner offers one (none does for crafted products today); a plain bevelled box with the product's real dimensions and its main material's colour. The box is a stand-in, and the audit lists every product that uses it. This item supplies `wooden-spoon.glb`, so nothing in today's catalogue uses the box.

### Known, seen and hidden recipes

Each product has one state for the player:

- **Known** shows everything.
- **Seen** shows one silhouette row called "Something you have seen", the dark turning model, and the line "You have not worked out how to make this." It never shows a name, material, tool, time or number of ways. The Make button reads only "Make" and is disabled.
- **Hidden** is not listed, and it is not counted anywhere on the screen.

Decide the state in this order: known if the knowledge provider says known; seen if this item has recorded a sighting or the provider says seen; otherwise hidden. If no provider is installed, everything is known. That is the case until recipe-discovery is built.

A sighting is "something like" a product when the object's `def.kind` is the product's ID, or is the ID of another registered product with the same `use`. Do not compare the unit's own `def.use`: crafted units carry `crafting-system` there, not `stir`. All of these must hold for 0.50 s without a break, chosen to ignore a glance in passing:

- The object's centre is within the player camera's view and at least 10% of the picture's width and height from its edges.
- Its longest side divided by its distance from the player's head is at least 0.03, and the distance is at most 12 m. The head is 1.60 m above the feet. A 300 mm spoon counts to 0.3/0.03 = 10 m, a 20 mm ring to 0.67 m and a 1.8 m kart to the 12 m limit instead of 60 m. The ratio is chosen as about 1.7°, a size at which a shape is recognisable.
- The segment from the head to the object's centre is clear. Walls, floors, shut opaque doors and closed containers block it. Glass does not, so shop windows teach the player something. The `clear` function in `interaction-arbitration/geometry.ts` stops at glass, and so do perception's wall layers. Write a separate test over the same barrier lists with `intersects`, skipping barriers whose `camera` is `false`, and include `physics.viewCast`. Whether `viewCast` passes real shop glass must be checked in the game first.

An object in the player's hand counts at once. Check four times per second, chosen to resolve the 0.50 s dwell in two steps, over at most 32 objects per check, in rotation. `inventory.at` needs an exact anchor name and cannot list a room, so take candidates from the anchors and output stores of stations returned by `near`. The position of a stored unit is its station's work point. Owners that show other objects, such as a shop window or a friend's shelf, call `sighted(kind,point,size)` and pass through the same test. Skip products already seen or known. A sighting shows no notice and interrupts nothing; the player finds the shape at the next bench.

### Work shown in the world

On the `started` event for the player, this item presents the work until `finish` or `cancel`. After `miss`, lift the tool away and leave the stock whole. When crafting-system is torn down it drops its jobs without an event, so also end the presentation when `job(id)` is gone. A station item can register its own presentation, which then replaces everything in this subsection for its family.

The character turns to the work point by the shortest arc at 11 rad/s, chosen to match the eased turning limit in `src/physics.ts`. That code turns the body only while it walks, so this item changes `ctx.player.heading` itself in `update`, and stops as soon as the job ends. A half turn takes π/11 = 0.286 s, plus one frame, and ends before the first peak at 0.35 s. The feet do not move. The player still controls the camera.

The arms play a `held` layer on the `upper` mask, sampled from `job(id).elapsed`, so the picture cannot drift from the job. Set `loop: true` so that the layer never ends before the job, and stop it at the end. The layer's blend in and out follows the game's pose clock, not the job. If `playLayer` refuses with `occupied`, or `ctx.avatar.body` is missing, the job runs without arm motion and the tool stays hidden. Every stroke has its peak at 0.35 s, contact at 0.50 s and settles at 0.60 s. All travel distances are chosen to fit in front of a 1.10 m bench.

| Motion | Used for | Hand travel in each stroke | Object in hand |
|---|---|---|---|
| Saw | capability `saw` | Drawn back 0.28 m at the peak, pushed forward through contact | Handsaw |
| Carve | `carving`, other wood tools | Back 0.12 m and up 0.03 m, then a forward cut | Gouge |
| Hammer | metal, except welding | Up 0.30 m, down to the work at contact | Ball-peen hammer |
| Weld | capability `welding` | Along the seam 0.015 m, steady | Torch |
| Solder | electronics | Down 0.04 m, touching at contact | Soldering iron |
| Stitch | textiles | Up 0.18 m, down to the cloth at contact | Needle and thread |
| Stir | cooking | One circle of 0.06 m radius per stroke | Spoon |
| Press | printing and digital | One 0.06 m press of a control at contact | None |

If a route needs several tools, divide the strokes among them in the order of its needs: stroke i of n uses need floor(i × k/n) of k. The rail route has 4 strokes and 2 needs, so strokes 0 and 1 saw and strokes 2 and 3 carve. With more needs than strokes, some tools are not shown.

The other hand steadies the work. Do not use the layer's `targets`: they need a sweep test, and an `unreachable` or `blocked` result stops the layer. Compute the hand point in `sample`, and move a point beyond the arm's length to the nearest one it can reach. The job continues. The presentation never cancels or changes a job. The hand and tool do not push people or objects; contact between bodies stays with physics.

The first stock unit lies at the work point as its own model, or as a box of its real size and colour. Hide that unit's ordinary world model for the same period, so that it is never drawn twice. At commit, replace it with the result's model in the same frame. If the job failed, remove the lost unit instead. At `finish`, hand over to the owner of the result's world model. If the result has no such owner yet, which is true of the spoon today, keep the model on the bench until the piece is collected. Rebuild these models from `inventory.contents` of each nearby station's output store after a reload or restart, because the unit is saved and the model is not. No owner draws loose crafting stock today either, so the hiding step has nothing to do until one exists.

Welding shows a steady arc light from the first peak to the last contact: colour `#cfe4ff`, range 3 m, brightness varying by at most 10%. It does not flash, which protects photosensitive players. Station items own sparks, masks, smoke and every work sound. Until they exist the work is silent.

A `display` in the `action` slot, with `capture:'passive'`, shows the verb and name, the remaining time to 0.1 s and a bar. Call `present` once, then update the time and bar ten times per second in this item's own nodes, supplied through the display's `preview` mount. Calling `present` ten times per second would lay out every display and call every framework listener each time. Remove it at `finish` or `cancel`. Crafting-system already announces the result, so this item adds no second message.

For a machine job the character makes the single setup press, with contact at 0.50 s, and is free at 0.60 s. The progress display then closes. At the station the machine's own model shows the rest. Opening the screen there shows the running job's name, the remaining time and a "Stop this job" button that calls `cancel`.

## States and edge cases

- **States.** Closed, open, starting, working and, for machines, running. Open goes to closed by Escape, the × button or an interruption, and to starting by Make. Starting lasts within one call and ends in working, running or open again.
- **Press timeline.** E down opens the screen. Holding E does nothing more, because the framework ignores repeats, so one long press cannot open the screen and also start a job. A release has no effect. A second E press activates Make. Nothing is buffered across the closing of the panel.
- **Held movement.** Opening clears held movement. The body may need a moment to stop, and the preview then reports `actor`. Refresh when the activity state changes, so Make becomes available without another press.
- **Refresh.** Rebuild when a crafting event names this station, when the inventory changes a unit at this place or held by the player, and when the activity state changes. Subscribe to the inventory with an empty filter and test the changed IDs: a `place` filter compares the outermost anchor and misses the bench's own store. Listeners run inside the inventory commit, so they only set a flag. Combine all changes in one frame into one rebuild in `update`, and call `present` only if a visible value changed. Each `present` remounts the preview and drops a press in progress, so while a pointer is down wait for its release. Station power, opening and permission have no events, so also preview the selected way every 0.50 s and rebuild if its reason changed. In the same poll compare `crafting.station(id)` with the object seen at opening, since removal and replacement have no event either. The interval is chosen to feel prompt in a menu without testing every recipe repeatedly. Never rebuild on every frame.
- **Interruption.** Being incapacitated or detained clears the activity focus, so watch `activity.subscribe` and close with reason `interrupted` in that call. For other knockdowns, which leave the focus alone, close on the first `update` in which `ctx.physics.bodies?.falls?.player` is set. The 0.50 s poll closes the screen if the player has been moved out of the 1.20 m stance reach or the station is gone or replaced. No signal was found for a hit without a fall; it leaves the screen open, and Escape closes it. A notice does not close it.
- **Other panels.** The player cannot open the map, lift or phone over the screen, and this screen cannot open over them. The game itself can open a phone page, which closes this panel with reason `interrupted`.
- **Two users.** Residents can use the same station. If one starts first, the row details and Make update through the event. If both act in the same frame, crafting-system decides and the player sees "Someone is using this".
- **Late models.** Tag each load with the selection's serial number. If the player selects another result, a late model goes to the cache and never onto the canvas. Until a model arrives, show the empty background. Do not show the box and then swap it.
- **Failed models.** After a failed load use the box, log one warning per product and try again when the screen is next opened.
- **Graphics context loss.** Drop the targets and pictures, keep the panel working and recreate them when the renderer is restored.
- **Teardown and restart.** Dismiss the panel, clear the focus, stop layers, restore hidden world models, dispose of targets and unregister. A job in progress belongs to crafting-system, which cancels or recovers it. After a restart, look for a job through the event stream only and never replay an old start. An error thrown in any feature's setup stops every feature and the map. Setup must therefore not load models or read stations, and a missing renderer, body or saved product must be handled where it is used.
- **Reload.** The screen is always closed after a reload. Save version 1 of `{seen:string[],last:Record<family,{product,route}>,onlyReady:boolean}`. Product IDs that are no longer registered are kept in `seen` and ignored, so a producer that loads later still works. Stop adding at 1,000 IDs, chosen above the 300-product target because retired IDs are kept.
- **Time and weather.** They have no effect, except that a station can close at its own hours.
- **Empty station.** If nothing is listed, show "Nothing you know how to make here". If the filter hides everything, show "Nothing here is ready to make" and keep the toggle visible.

## Interfaces

### Provided

Put the code in `src/things/crafting-interface/`, the Blender sources and checks in `tools/things/crafting-interface/` and exports in `public/assets/things/crafting-interface/`. The service `crafting-interface` provides:

- `open(station):boolean` and `close(reason)`. `open` uses the same tests as the prompt.
- `read()`, returning the station, product, way, state and rows, for checks and other interfaces.
- `registerModel(owner,productId,loader)`, returning an unregister function. A duplicate or unknown product ID keeps the first loader, logs one warning, appears in `audit()` and returns a function that does nothing. It must not throw, because the caller is another feature's setup. The next two methods follow the same rule for a family.
- `registerStationName(owner,family,name)`. Without a name use "wood bench" for `wood-bench` and "workbench" for any other family.
- `registerWork(owner,family,{begin(job),end(job,reason)})`, by which a station item replaces the general motions, tools and arc light.
- `sighted(kind,point,size)` and `state(productId)`.
- `audit()`, returning the stations, the products without a model and the families without their own work presentation.
- Events `open`, `select`, `make`, `close` and `sighting`, each with a serial number.

No wishlist item names crafting-interface as a dependency. The items that will use these hooks are the seven station items, home-workshops, campus-maker-spaces and recipe-discovery.

### Used from crafting-system

`near`, `station`, `list`, `preview`, `offer`, `start`, `nextStart`, `cancel`, `job`, `practice`, `waiting`, `result`, `material` and `subscribe` exist and are used as they are. This item never calls `select`, which belongs to stations that present one fixed way.

| Missing today | Fallback now | Owner |
|---|---|---|
| A reader for the selected route | Add the read-only method `selected(actor,station)` to the crafting service in milestone 1; without it treat no route as selected | crafting-system |
| `registerKnowledge` and `observe` | Accept the same provider shape on this service; with no provider everything is known | crafting-system, recipe-discovery |
| Model key | Use the product ID | crafting-system |
| Events for station removal, replacement and changed state | Poll every 0.50 s while the screen is open | crafting-system |
| Capability names for display | Replace hyphens with spaces and use the capability ID | crafting-system |
| Where a unit came from | Read the unit's holder and place from the inventory | crafting-system |
| Disputed stock in a preview | Leave the line out | crafting-system |
| Machine jobs | Test their display with a stub event stream | crafting-system milestone 2 |

### Used from ui-framework

Use `register`, `present`, `dismiss`, `read` and `subscribe`. Milestone 1 adds one backward-compatible attribute: the panel receives `data-owner` with the registering owner, so that this item's CSS applies only to its own panel. Milestone 2 adds an optional `picture` string to `Item`, an image address drawn before the label of a button. Items without it are painted as before. The `content` function in `src/things/localized-text-system/presentation.ts` replaces a button's children and keeps only `img[data-map-icon]`, so it must also keep the new picture. Add the messages to the list in `src/things/localized-text-system/messages.ts`. Text goes through localized-text-system, with `crafting-interface` messages in Canadian English and French, in the pattern of `src/things/crafting-system/messages.ts`. Product, stock and source names remain in their registered language.

### Other owners

- Interaction-arbitration chooses between offers. Player-activity-state holds the focus and the job token.
- Character-animation provides `playLayer`, `stopLayer` and `masks` as exports of its `layers.ts`, not as service methods. The player's body is `ctx.avatar.body`, which can be missing. The tool is attached to the hand joint as part of the layer and is not an inventory unit, so it does not use the grip service.
- Interface-sound-set provides panel sounds through the framework's events.
- Action-progress-indicators will own the progress display. It has no code or spec yet. When it registers, this item stops presenting its own and passes `job(id)` to it.

### Existing callers and checks

The crafting offer stays registered. It wins only for a route that a station has selected. `tools/things/crafting-system/check.mjs` selects a route before each press, so its ready cases would still start directly. Its blocked cases expect no prompt, and this item would offer the screen there. Its `overlay` function in `probe.mjs` must therefore also leave out the entry whose ID is `crafting-interface`. No assertion in that file changes. Run it again after the change. After each framework addition run `node tools/things/ui-framework/check.mjs 3 OUT`, which calls `panel-check.mjs`; that file cannot run alone. Nothing is deleted and no existing save changes.

## Coverage

The screen appears at every station registered with crafting-system, in both cities and on every floor. It places no benches. On 24 December 2026 the count of production stations in the source is 0, because the station items and workshops are not built. The test bench is the only place to use it until then.

The catalogue has 1 product and 2 ways today. The crafting-system target is 300 products and at least 600 ways. Its ten groups of 30 spread over seven disciplines, so an average family lists about 300/7 = 43 products. The largest case tested here is 120 products with 240 ways at one station, chosen as almost three times the average.

There is one screen, one preview and one work presentation for the player at a time. Residents who work at a station are presented by their own activity owner. Every registered product must have a model or appear in the audit's list of stand-ins. Every family must have one of the eight motions or its own presentation. Any capability without a row in the motion table uses its discipline's motion, so no family is left without one.

## Art direction

The screen uses the framework's panel `#172222f5`, white text, gold `#ffcf36` for the selection and Inter type. It has no ornament, bench texture or handwritten type. A ready row is at full strength. A blocked row uses the framework's muted detail text and always states a reason in words, so colour is never the only signal.

A silhouette is the real model in flat `#0b1013`, without light or texture, on the `#3a4a49` background. The outline must have no holes that the model does not have. It uses the same angle and speed as a known result.

Make these assets in Blender at real size, in metres, with materials from the material library, and export them as GLB:

| Asset | Size in mm | Triangles at most | Look |
|---|---|---|---|
| wooden-spoon | 300 × 45 × 16 | 1,500 | Hardwood with visible grain, carved bowl, slightly uneven edge |
| handsaw | 560 × 130 × 25 | 1,500 | Steel blade with light scratches, worn wooden handle |
| gouge | 250 × 30 × 30 | 800 | Curved steel edge, turned handle |
| ball-peen hammer | 330 × 110 × 30 | 800 | Dull steel head, ash handle |
| welding torch | 220 × 120 × 40 | 1,500 | Black grip, brass nozzle, 0.6 m of cable |
| soldering iron | 210 × 25 × 25 | 800 | Blue grip, dark tip |
| needle and thread | 60 × 2 × 2 | 200 | Steel needle, 0.3 m of thread |

The sizes are chosen from common hand tools. The cooking motion uses the spoon. The tools have no brand marks or text. The seven assets total at most 7,100 triangles and share the material library's textures, so they add no texture files. When tools-and-yard-equipment supplies its own handsaw or hammer, use that model and delete the copy.

There are no reduced models. The preview, the row pictures and the work in the world all use the full model, so there is no visible change of detail at any distance.

Budgets for the single preview, which is also the worst case. All are chosen limits; nothing has been drawn or timed. Milestone 2 measures the finished spoon preview before these limits are used to accept other products:

- One model of at most 20,000 triangles in 8 draw calls, plus one output triangle in 1 call: 20,001 triangles and 9 calls per game frame. A result with a heavier world model must register a preview model whose picture passes the comparison in check 9.
- A row picture has the same limit. In a frame that draws one, skip the turning preview, so the total stays the same.
- Targets are limited to 768 × 320 = 245,760 px with 4 samples. Half-float colour takes 245,760 × 8 × 4 = 7.86 MB, depth 245,760 × 4 × 4 = 3.93 MB, resolved colour 1.97 MB and the 8-bit output 0.98 MB, for 14.75 MB. These are uncompressed render targets. The 64 row pictures take 64 × 96 × 96 × 4 = 2.36 MB. The total limit is 18 MB.
- During the work, allow one tool, one workpiece and one light: at most 10 draw calls and 21,500 triangles. The preview is already closed then.

Render the preview of the spoon beside the approved wood sample in the material library to compare the grain and colour.

## Milestones

```json
[
  {
    "title": "Open the bench, see what can be made and start it",
    "goal": "Add the prompt, the screen beside the character, result rows, ways, stock with its location, missing stock with sources, pins, reasons and live refresh. Make starts the job at once, and refusals and interruptions recover."
  },
  {
    "title": "Turn the result and show unknown recipes as silhouettes",
    "goal": "Add the persistent preview canvas, the spoon model, row pictures, model loading and stand-ins, the sighting rule, saved sightings and the known, seen and hidden states with a test knowledge provider."
  },
  {
    "title": "Show the work at the bench",
    "goal": "Add the turn to the bench, the eight work motions tied to the job clock, tools, the workpiece and result, the arc light, the progress display, machine setup and the station override."
  },
  {
    "title": "Serve every station in both cities",
    "goal": "Connect all registered families and products, the search and filter at full catalogue size, touch layouts and both languages. Pass the performance limits and report stand-ins and families without their own presentation."
  }
]
```

## Acceptance checks

Provide `node tools/things/crafting-interface/check.mjs N OUT`, where N is the milestone and OUT is a new folder outside the source. Build it in the pattern of the crafting-system checker, with its isolated bench, fixed random numbers and capture harness. It does not exist yet, and no check below has been run. The places were traced in code and data only.

**Setup B.** Use Chrome on Ralph with Metal, 960 × 540 at scale 1 and `?qa`. As the existing checker does, call `page.clock.setFixedTime(1797699600000)`, which is 19 December 2026 at 17:00 UTC and minute 720 in Toronto, store that minute and Clear weather, seed `Math.random` with 12345, and call `walk.clockQA.pin(1797699600000,'Clear')` after loading. Load Dana Porter Library level 2 and call `walk.go(-22.71,39.35,1.54,.14)`, which puts the feet at 22.71 m west, 39.35 m south and height 6.788 m. The test bench has its base at (−23.51, 6.788, 39.35), its work point at height 7.888 m, a level 1 gouge and a level 1 handsaw. Unless a check says otherwise, one 200 g hardwood blank is in the bench's input store and skill is 0. Wait for `walk.things.ready` and then for the named event.

The page is frozen, as in the existing checker. `walk.update(0,true)` refreshes the prompt but does not run any feature's `update`. The existing control `to(ms)` advances only the job. Use `to` in check 3 only. Everywhere else advance with `walk.step(0.01)`, which runs one 10 ms game step, all feature updates and a drawing. Read job times from the events' `elapsed`, not from the probe's `ms`. In this checker never call the probe's `select` unless a check says so, because a selected route bypasses the screen.

**Cameras.** The normal view is the player's camera at yaw 1.54 and pitch 0.14 rad. The wide view is an independent camera at (−19.7, 9.2, 37.9) looking at (−24.45, 8.15, 38.69) with a 76° vertical field. Interface captures use the page, and world captures use the harness.

The existing probe supplies `seed`, `barrier`, `contact` (station open, power and permission), `replace`, `select`, `stage` and `to`. `seed` clears old stock and takes `stock`, `draw`, `barriers`, `points`, `tips` and `powered`. The new controls are `knowledge(map)`, `look(point,size,seconds,options)`, `failModel(id)` and `slowModel(id)` in milestone 2, `machine(events)` and `motion(name)` in milestone 3, and `catalogue(count)` in milestone 4. `failModel` rejects inside the loader, because a failed network request would log a console error and fail the visit. Test products must pass the catalogue's present rules: `use` is `stir`, and each has at least two routes with different needs or slots.

1. Milestone 1, normal view. At B require the prompt "Use the wood bench". Press E. Before any game step require one panel whose right edge is at 938 ± 1 px and left edge at 548 ± 1 px, the row "wooden spoon" selected, two ways, the stock row "hardwood blank, 200 g, on the bench" and Make enabled. The stock row may need scrolling; Make and the text may not. The text must contain "quality 45", "2.4 s" and "10%", from 50 − 5 = 45, 4 × 0.60 = 2.4 and 10 × 1 = 10. The character's head must be visible to the left of the panel.
2. Milestone 1, wide view. Capture the wide view before E, with the screen open and after Escape. Take all three without a game step between them. The world outside the panel must show the same pose, and `inventory.audit().sequence` must not change. After Escape, `walk.ui.read().owner` is `play`, the activity focus is empty, and W held through 50 calls of `walk.step(0.01)` moves the player.
3. Milestone 1, making. Open with E and release it. Press E again with the job clock at 0. Require the events begin and started at 0 ms and the panel absent before any step. Advance with `to` and require the first contact at 500 ms, the commit at 2,300 ms and the finish at 2,400 ms. Repeat with E held down from the first press for 2 s: require an open screen and no job.
4. Milestone 1, missing things. Seed no stock. Require an open screen with "Missing: hardwood blank. Lumber retailers and workshop offcuts." and a disabled Make. Choose the second way and require "reclaimed hardwood rail" and "Broken chairs and reuse stores". Return to the first way and supply a blank with `crafting.supply` while the screen is open; the probe's `seed` would replace the station and close the screen. After one `walk.step(0.01)` require Make enabled, unchanged row order and unchanged focus.
5. Milestone 1, edge cases. In separate runs: move the blank away with an inventory commit and press E without a game step, and require the screen to return in the same turn with the current reason; give the player an unrelated unit with a grip, and require "Put down what you are holding first"; give two blanks, choose the second and require that exact unit in the plan; call `activity.sync('world',{status:{down:true}})`, and require the screen to close at once with reason `interrupted` and an empty focus; call the probe's `replace`, and require it to close within 0.50 s of game steps; supply a blank owned by `p0001` as the only stock, and require the "belongs to someone else" line; place each of the barriers wall, glass, door and slab, and require no prompt; leave a finished spoon on the bench, and require the "Pick up the wooden spoon" prompt. Select a route through the crafting service, and require E to start it without the screen.
6. Milestone 1, regression. Run `node tools/things/crafting-system/check.mjs 1 OUT` and `node tools/things/ui-framework/check.mjs 3 OUT`. Both must pass with only the overlay filter changed.
7. Milestone 2, normal view. Open at B and wait for the event that the spoon model is ready. Capture the preview at 0 s and after 250 calls of `walk.step(0.01)`, which is 2.5 s. The angles must be 35° and 35 + 36 × 2.5 = 125°. No model pixel may touch the canvas edge at any of 36 angles spaced 10° apart. Update the inventory 20 times: the canvas element must stay the same and the angle must continue. With `page.emulateMedia({reducedMotion:'reduce'})` the two captures must be identical.
8. Milestone 2, silhouette. Use `knowledge` to make the spoon unknown. With no sighting require the text "Nothing you know how to make here". Then record a sighting and reopen. Require one row "Something you have seen", no occurrence of "spoon", "hardwood" or "carve" in the panel's text, titles or accessibility labels, and a disabled Make. At 35° every fully covered model pixel must be `#0b1013` within 2 levels per channel, and its covered area must equal that of the known model at the same angle.
9. Milestone 2, model fidelity. For each product with a separate preview model, draw it and the world model at 35°, 125°, 215° and 305° at the preview size. Require a maximum difference of 2 of 255 levels in every channel of every pixel. If no product has one, report "none".
10. Milestone 2, sightings. Test sizes and distances with `look` and its option `isolated`, which puts the object on the camera's centre line and leaves out the building, because a clear 12 m line at B has not been confirmed. The dwell starts at a check, and distances compare within 0.000001 m. For a 300 mm object at 10.000 m for 0.50 s require seen, since 0.3/10 = 0.03. At 10.001 m, or for 0.49 s, require not seen. Test a 1.8 m object at 12.000 m for success and at 12.001 m for failure. Next use the real building with a 300 mm object at the work point. With `barrier('wall')`, which stands at 23.10 m west between the player and the bench, require not seen. With `barrier('glass')` require seen. With no barrier, a spoon lies at the work point at B. Its distance from the head is √(0.80² + 0.50²) = 0.943 m. Require a sighting within 0.75 s, which is the 0.50 s dwell plus one 0.25 s interval. Reload and require it to remain.
11. Milestone 2, wide view and failures. With the screen open, require that the wide world image does not differ by more than 2 levels in any pixel between the preview enabled and disabled. Fail the model load and require the box at the spoon's proportions, one warning and a working Make. Register a second test product, change the selection during a `slowModel` load and require that the late model never appears.
12. Milestone 3, normal view. Supply a chair rail and choose the rail way at B. Capture at 0, 350, 500, 1,100, 1,700, 2,300 and 2,400 ms. The handsaw is in the hand for strokes 0 and 1 and the gouge for strokes 2 and 3. The hand is farthest back at 350 ms and at the work at 500 ms. By 350 ms the character faces west with a heading of π/2 = 1.571 ± 0.02 rad. The rail is visible until 2,300 ms and the spoon from that frame. The progress display reads 2.4 s at the start and 0.1 s at 2,300 ms.
13. Milestone 3, wide view. Record the same job from the wide camera while the player's view turns by 1 rad between 500 and 1,500 ms. The job must finish, the feet must stay within 0.01 m, and the tool and workpiece must not pass through the character's body in any captured frame.
14. Milestone 3, edge cases. Move at 2,290 ms: require cancel, the unharmed blank visible again, no tool, no progress display and full movement. Seed `tips:[0,0,0,0.03]`, above the 0.02 m contact limit: require `miss` at 2,300 ms, `finish` with `missed` at 2,400 ms, the blank whole and no spoon. Seed `powered:true` and turn power off with `contact({power:false})` at 1,000 ms: require cancel with `power` at the next marker and the blank whole. Finish a spoon and reload: require its model still on the bench. Force a failure with `draw`: require the workpiece to vanish at 2,300 ms and no spoon. Send a stub machine job: require one press with contact at 500 ms, freedom at 600 ms and the remaining time when the screen is opened again. Tear the feature down at 1,000 ms and restart: require no leftover tool, layer, light or hidden object.
15. Milestone 3, motions. Use `motion` to play a stub 4-stroke job for each of the eight motions, because the catalogue has only the wood routes. Compare the measured hand travel with the table within 0.02 m. For welding require one arc light with a brightness range of at most ±10% and no interval of darkness between 350 and 2,300 ms.
16. Milestone 4, normal and wide views at full size. Load 120 test products with 240 ways. Require the toggle and search field, 120 rows and correct order. Type "spoon" and require only matching known names. Opening must take at most 8 ms of script time at the median of 21 runs and one refresh at most 8 ms, both chosen as half of a 16.7 ms frame. Capture the normal view and the wide view.
17. Milestone 4, touch and language. Repeat checks 1, 3 and 4 at 320 × 480 and 480 × 320 with touch, with the panel centred in place of check 1's edges and head view, and in both languages at text sizes 1 and 2. Every button must be at least 44 px high, no text may be cut off, and Make must be reachable by touch alone. At text size 1 and 480 × 320, one complete result row and Make must be visible together.
18. Milestone 4, performance. At B with the spoon turning, record 600 frames with the preview and 600 with its drawing disabled. Measure calls and triangles as the change of `renderer.info.render` around the preview pass, because each `lens.draw` resets the counters. Time real frames with the page unfrozen. Require at most 9 calls, 20,001 triangles and 18 MB. The 95th percentile frame time may rise by at most 1.0 ms, chosen as 6% of a 60 Hz frame. Require the whole frame to stay within the performance-budget laptop limits of 1,500 calls and 5,000,000 triangles; the crafting-system spec records 389 calls and 2,694,867 triangles here, so measure a new baseline first. Check the work presentation against 10 calls and 21,500 triangles.
19. Milestone 4, coverage. List every station registered in Waterloo and Kitchener and open one of each family at its real place. Require a name, a list without errors and a motion for each. Run `audit()` and report stand-in models and families that use the general motions. If no production station exists, report the count 0 and run one test station for each of the seven disciplines instead. A missing later item is a reported line and not a failure.

## Out of scope

- Recipes, matching, time, quality, failure, practice and saving jobs belong to crafting-system.
- Material properties, rarity and source classes belong to crafting-materials.
- Learning, teaching, taking things apart and plans belong to recipe-discovery. This item only records what the player has seen.
- Machine controls, print queues, detailed motions, sparks, protective masks and work sounds belong to the seven station items.
- The placement of benches, tools and access rules belongs to home-workshops, campus-maker-spaces and makerspace-equipment.
- Marking a source on the map belongs to navigation. The screen describes sources in words only.
- Making several copies from one press needs a queue in crafting-system, which allows one job per choice.
- The final progress ring belongs to action-progress-indicators, and interface sounds belong to interface-sound-set.
- No recipe for a gun or gun part is ever listed, as a name or a silhouette. Crafting-system refuses to register one.
