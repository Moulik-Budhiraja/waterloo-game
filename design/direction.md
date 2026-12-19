# Game direction

Every lister, curator, builder and grader reads this page first. When a spec and this page disagree, this page wins. Moulik edits it. Agents never do.

## The game

Waterloo Walk is an open-world sandbox set in a faithful copy of the cities of Waterloo and Kitchener, Ontario, played in third person in the browser. The benchmark is GTA V. The player can walk anywhere, enter public buildings, drive, ride transit, fight, steal, work, shop and talk to anyone, and the city reacts. The map starts at the University of Waterloo and grows outward until it covers both cities. "Waterloo" in a wishlist item means the whole map unless the item names a place, so a city-wide item such as street lights or house exteriors covers Kitchener too, from Kitchener's own data.

## What the player should feel

The city is busy with people who have their own lives. Each resident has a home, a job or a course schedule, friends, belongings, a personality and a memory. They do hundreds of different things at realistic rates and times: studying, typing, mowing the lawn, washing the car, walking the dog, doing dishes, going to a house party at night. A walk across campus at 10:00 on a Tuesday in October should look like the real one.

Actions use the ordinary controls and follow from the world state. Clicking throws a punch. The other person flees or fights back depending on who they are. If you win, you can pick up what they dropped, which might be a bag or might be their dog, and the dog might bite you. Witnesses call the police, the police drive over through traffic, and an arrest leads to custody, a lawyer, a court date or an escape. A conversation with a stranger can turn into a job because you asked what they were up to, never because a prompt offered "Help move books". No outcome is bound to a button.

Weapons and explosions come only from where they really are in Waterloo and Kitchener. Guns come from licensed retailers to a player with a licence, from ranges for use on site, from police officers and from the criminal market through contacts. Nothing lies on the street, and no shop sells guns over the counter. Explosions come from real sources: propane tanks, gas lines, transformers, fireworks and burning vehicles.

The player never has to manage hunger, thirst or sleep. As in GTA and Fortnite, eating and drinking give effects (food restores health, coffee gives a burst of stamina, alcohol makes you drunk), and sleeping passes time and saves.

The player never loses movement they did not choose. Injuries, exhaustion, cold and being drunk show on the body and can stagger or slow the player for a few seconds, but nothing leaves the player slow, limping or unable to sprint after the moment has passed. Residents can stay injured for days.

The player carries a small inventory of items that each do something when used, and left click uses the one in hand. Fists are an item like any other, as in GTA.

Systems connect across time and place. Money earned at a job pays for a car. A stolen car has an owner who reports it. A missed bus changes someone's afternoon. Damage to a wall stays until someone repairs it.

## What the world should look like

The place is true to life and uses the newest available data. Buildings have their real massing, materials, curves and details. Posters are where posters are. Rooms have small number plates instead of large labels. Text is part of the object it is printed on, never a flat sticker. Paths, roads and ground surfaces continue the way they do in the real place, with gradual transitions and no clipping, floating edges or abrupt texture changes. Textures do not visibly repeat or stretch. Grass has volume. Materials have normal and roughness detail. Interiors are visible through glass from a distance. Reduced detail must be indistinguishable from the full-detail render: a capture of the reduced version and a full-detail capture from the same viewpoint, including from the fast-travel flight, show no difference a player would see in silhouette, colour, lighting or texture. Detail scales down automatically with distance and device to save frame time and download size, and never as a visible step or a stand-in.

Effort follows what players see. Campus and public buildings get accurate exteriors and evidence-backed public interiors. Shops and restaurants get accurate exteriors, layouts, furnishings and interactions. Houses and apartments get accurate exteriors with the right floors and windows, and their interiors come from a procedural generator with high variety and high quality. Streets and parks get accurate layout, surfaces, vegetation and street furniture.

## Making things

Waterloo is a city of makers, so the player can make things. Where you can build depends on where you are and what tools are there: welders and the machine shop for metal, laser cutters and saws for wood, the 3D print room, electronics benches, sewing machines and any kitchen for food. The campus design bays and maker spaces have the best tools. Residents' homes have tools at realistic rates: woodworking is common, metalworking is rare, and people with metal tools usually have wood tools too. Materials come from the world: wood from trees, steel and wire from wrecked cars, parts from furniture and electronics, and anything bought or stolen. What the player makes is a normal object that works with everything else, from GTA-style toys to strange prototype gadgets. There are hundreds of things to make, several ways to make each one, and a deliberate mix of easy, common materials and rare ones that take real effort to find. Guns cannot be made.

## Scale

Never stop at the examples on this page. Wherever a real city has hundreds of variants, the game needs on the order of hundreds: activities, jobs, car makes and conditions, dog breeds, outfits, faces, shop types, conversations. Cars differ in top speed, acceleration, handling and condition. A rare sports car is fast, an old hatchback is slow, an electric car accelerates quickly and a light car handles well.

The world must support destruction at the level of GTA and Fortnite or more: breaking through walls and glass, fire, debris and persistent damage. Build every structure with separate materials and collision so it can be broken later.

## Reference games

Port mechanics, timing and feel from the games that do them best. Use our own art, characters, names, music and text. Never copy assets, logos or recognisable content.

- GTA V: open-world systems, traffic, police response and wanted levels, the phone, driving feel, pulling drivers out of cars, ragdoll and vehicle collisions, the character-switch camera used for our fast travel (the camera leaves the player, then makes three separate pulls up with a hold of about 0.6 s after each pull, loading while in the clouds, three steps down, no white flash).
- Fortnite: swimming, mantling and building destruction.
- Red Dead Redemption 2: resident routines, ambient conversation, reactions to the player and to other residents.
- The Sims: residents' needs and daily schedules, relationships and procedural home interiors. These are for residents only. The player has no needs meters.

## Controls

Desktop uses mouse look with a centred crosshair and no drag to turn, WASD to move, Shift to run, Space to jump, left click to punch or use the held item and E to interact. Swimming, mantling and climbing come from the same movement keys: walking into deep water starts swimming and pressing Space in the air near a ledge grabs it. Touch uses a stick, a camera drag and context buttons with the same rules.

## Tools

All 3D assets are made in Blender, from a reproducible script, and exported as GLB. Gameplay is TypeScript in this repository. Agents check their work in the running game before they finish.
