# Checkpoint 1 (run: npm install, npm run dev)
Changed: src/main.js only.
Done:
- Walks around the car to the driver door instead of through it
- Walk animation faces forward; idle/run lined up; smoother blend into get-in
- Camera swings into driving view; door (bZ4X only) stays open while climbing in
- Body moves on springs, tyres stay on road, contact shadow, Cybertruck lowered
- More rolling friction, faster wheel spin, one physics step per slice (less judder)
- Crashes bounce and scrape instead of stopping dead
Still to check: camera hand-off, getting out, bZ4X door, driving feel by hand.

## Checkpoint 2
- Frame rate: resolution drops automatically when slow; far pedestrians not drawn; one city block built per frame
- Pedestrians: run from gunfire, horn, hits and crashes; jump out of the way; step round you; sometimes stop
- Traffic: speeds off from gunfire; honks when you block it

## Checkpoint 3: shooting
Space = fire, hold right mouse = aim, R (on foot) = reload, Q = switch gun
- Your two animations on the upper body; pistol + rifle models (SMG and shotgun are the rifle resized)
- Recoil, spread, muzzle flash, tracers, shell casings, impact dust, hits on people and walls
- Draw/lower, reload and look-at-gun filler moves
Not tested: rifle in hand, reload, walking while aiming, touch controls.

## Checkpoint 4
- Smooth auto-aim while aiming/firing
- Cars: single, couple or family of four; all get out when carjacked
- E near a person: talk; people stop and chat in pairs
Not tested by hand: aim feel, passengers visibility, talk, carjack, touch.

## Checkpoint 5
HD: starts on HIGH, resolution up to 2x on every preset, auto-adjust off.

## Checkpoint 6
Speed: default MEDIUM (1.5x, no bloom/MSAA, less traffic); passengers only drawn within 35 m.

## Checkpoint 7
Wrecked car still drives (45% power); FIX touch button (G); more traffic, spawned closer; more passengers.

## Checkpoint 8
Performance: traffic car meshes merged by material, shadows PCF and refreshed every 2nd (MED) / 4th (LOW) frame, house casts no shadow and hides past 170 m, traffic models max 14 within 170 m.

## Checkpoint 9
No slow motion down to 10 fps (substeps); engine force 1.1->1.4; lower chase cam, stronger speed FOV; vignette/colour overlay.

## Checkpoint 11
Traffic cars copy the whole tilt node (wheels); walk 3.4 / run 7; high road-view camera (CAM: high, top, hood views).
Open: F-key jump not reproduced.

## Checkpoint 12
Touch: joystick on foot (full push = run), FIRE button, buttons switch between foot and car.

## Checkpoint 13
Models compressed (webp 1024 + meshopt): 35 MB -> 16 MB. Hosted build = npm run build (dist/).

## Checkpoint 14
Cameras lowered: normal 8 -> 5.8, top 24 -> 17.

## Checkpoint 15
House: slides round corners/door frames, eased stair height, smoother indoor camera, slower indoor pace.

## Checkpoint 16
Helicopters (arcade + sim), 6 rooftop pads with door/roof markers, ground pad at home.

## Checkpoint 17
Driving camera: lower, three-quarter angle so the car is in view.

## Checkpoint 18
Quadra and Cybertruck wheels cut into separate parts (steer + spin); body roll nearly flat. Cybertruck not checked by eye.
