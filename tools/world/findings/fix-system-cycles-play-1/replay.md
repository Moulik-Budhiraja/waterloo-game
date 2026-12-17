# Plaza cycles

Build with `npm run build`. Run `node tests/cycle-geometry.mjs` and `CYCLE_OUT=/absolute/existing/output/directory node tests/cycle-ride.mjs` from the game root. CYCLE_DIST can point at a separate build. To rebuild the model, run `blender --background --factory-startup --python-exit-code 1 --python tools/cycle-models.py` from the same root.

With $45, press R at (273.649, -254.881). Before the fix, “Sale declined” followed the player to the bicycle. Walk with W through (276.531, -249.606) and (257.034, -238.955) to the bicycle. Rent, fasten, return and retrace the walk. Neither bay should repeat the other vehicle’s message. The replay then supplies a $6,000 test wallet. It uses a temporary pedestrian at the rental and an invalid licence for the eligibility checks. The helmet choice, interruptions and retries use player controls.

At (254.153, -244.229), press R to rent, R to fasten the helmet and R to mount. Use W or the touch stick and steer with A/D within the surveyed corridor. Stop, recover with R and ride the loop. Dismount with R and return with F. Retry F to check the single charge.

At (273.649, -254.881), F declines. Press R to reach for the key beside the right grip. R again before contact cancels without payment. Retry and wait for the hand to touch the key. The wallet drops by $5,500 once. Press R to fasten the helmet and again to mount. F starts the conversation and another F offers a ride. Keep the spare with R to hear Maya refuse. Offer again, then press F to pass the helmet. R before contact cancels. After contact Maya keeps it. Press F separately to invite her aboard. Interrupt with R and retry with F.

At the station let Maya off with F and dismount with R. Approach (203.266, -774.187). F takes the nozzle, inserts it, starts dispensing, stops and replaces it on separate presses. The replay also interrupts dispensing by losing focus and checks the partial payment on reload. Return solo and reload again.

The [2026 Honda manual](https://cdn.powersports.honda.com/documentum/MWOM/ml.remawmom.amlh2626omen.pdf#page=133) gives 2,205 mm overall and 1,490 mm between axles. The mesh measures 2,204 mm and 1,490 mm. Engine, tread and rider joints are simplified. The white step-through and green basket follow [Lime](https://www.li.me/vehicles/electric-bike). Bicycle dimensions and bay placement are inferred. The walking samples come from the system-cycles survey.

[Honda Canada’s 2026 specifications](https://powersports.honda.ca/en/cruiser/specifications?trim=rebel_500_13435) list a 150 mm rear tire, a 296 mm front disc and a 240 mm rear disc. The original export measured 160, 270 and 270 mm respectively. The geometry test measures the corrected meshes in world units. The game price and key location are inferred.
