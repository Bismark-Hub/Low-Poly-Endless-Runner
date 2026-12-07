ACCRA ENDLESS RUNNER
====================
Run:   cd into this folder, then   python3 -m http.server   and open http://localhost:8000/index.html
       (browsers block .glb / image loading from a double-clicked file)

Assets (all loaded automatically, any missing one falls back to the built-in shapes):
  character.glb   runner (5 parts: body, legL, legR, armL, armR - origins at the joints)
  trotro.glb      yellow/green bus          trotro2.glb  white van
  kiosk.glb       yellow mesh-cage kiosk    kiosk2.glb   wooden green/yellow/maroon kiosk
  bldgA/B/C.glb   buildings                 road.glb     24 m road tile with embedded texture
  sky.jpg         sky panorama

Rebuild an asset in Blender (blender -b -P blender/<script>.py, or Scripting tab > Run Script):
  build_character.py  build_vehicles.py  build_kiosks.py  build_road.py  build_buildings.py  build_sky.py
  Set OUT_DIR=<folder> to choose where the files are written. kit.py is the shared helper.

2 PLAYER SPLIT SCREEN
=====================
Open http://localhost:8000/index.html and press "2 PLAYERS" (or open multiplayer.html directly).
  Top half    = Player 1 (green hoodie)  : A / D lane, W jump, S slide
  Bottom half = Player 2 (blue hoodie, red shoes, blond hair) : arrow keys
  Phone: swipe in your own half.  P / Esc pauses both.
multiplayer.html runs the game twice (index.html?mp=1 and ?mp=2) with the same random seed, so both runners get
identical obstacles and coins. A crash never stops the other half: each runner plays until they crash, then the higher score wins.

NEW MODELS (built in code in index.html, press G in game to see their triangle counts / budgets)
  seller : drinks / pure-water seller with headscarf, plaid shirt, apron and a basin of bottles on her head (740 tris, LOD ~108)
  stall  : roadside kiosk with red umbrella, glass snack cabinet, posters, blue cooler on a table (672 tris, LOD ~96)

STRETCH GOALS
=============
Custom toon shader : press T in the game (or the TOON button in the menu / debug bar). Hooks into every lit material and posterises the
                     lighting into hard cel bands + a dark silhouette outline (GLSL in the "CUSTOM TOON SHADER" block). Works with shadows.
                     Add ?toon=1 to the URL to start with it on. The choice is remembered.
Online leaderboard : run   node server.js   (instead of python http.server) and open http://localhost:8000
                     - the server hosts the game AND the API (GET/POST /api/scores), scores are saved in scores.json
                     - phones on the same Wi-Fi open http://<laptop-ip>:8000 (printed at startup) -> class high-score challenge
                     - after a crash: type a name, SUBMIT SCORE; LEADERBOARD button is also on the menu
                     - no server running (e.g. python http.server): the game falls back to a local per-device board and says OFFLINE
                     - to use a server hosted elsewhere:  index.html?api=https://your-server.example.com
                     Note: scores are trusted from the client (fine for a class challenge, not cheat-proof).

30 FPS MODE
===========
Press K, or use the FPS button on the menu / "FPS cap" in the debug bar, to switch between 60 and 30 FPS (?fps=30 also works).
At 30 the game renders every other refresh; physics stays on a fixed step so gameplay is identical. The setting is remembered and also
applies to both halves in 2-player mode. The auto-quality watchdog uses a lower threshold while capped.

SOBOLO BOOST + NEW PALM
=======================
Sobolo (dark red bottle, white cap + label, pink halo) appears on the track every 90 s of running. Drinking it gives 15 s of:
  - x3 current speed (smooth acceleration, FOV widening, speed lines, pink trail) - score grows 3x as fast
  - ghost mode: you pass straight through trotros, hurdles and signs (pink aura around the runner, blinks in the last 3 s)
  - 1.2 s extra grace after the boost so you can never crash inside a bus as it ends
  The speed ramp itself uses normal-speed distance, so the boost does not skip you ahead to top speed. HUD shows SOBOLO BOOST: Ns.
  Testing: press B (or the "Sobolo" debug button) to spawn one on the next row; ?sob=10 in the URL makes it appear every 10 s.
Palm: Canary Island date palm like the reference photo - ringed diamond-scar trunk, swollen crown base, 24 long arching/drooping
  double-sided fronds (some dry). 418 triangles, LOD ~80. Stats are in the Assets panel (G).

PHONES: RUNNING THE GAME
========================
Best (everything works: 2 players, shared leaderboard, your Blender models):  on the laptop run  node server.js  and open the
http://192.168.x.x:8000 address it prints on the phone(s).
Opening index.html straight from the phone's file manager (content:// / file://) also works for single player: the .glb models and
sky.jpg are embedded in the page (run  python3 embed_assets.py  again after you change a .glb). 2 PLAYERS and the shared leaderboard need the server.
Split screen on one phone: swipe in YOUR half (top = player 1, bottom = player 2). Each half is its own page, so the two players' fingers are
completely independent; swipes now fire as soon as the finger has moved 28 px and every finger is tracked separately.
Menu / results camera: on tall portrait screens the runner is framed in the gap between the title and the buttons.

ROUNDED, ANIMATED RUNNER (replaces the blocky runner and the old character.glb)
==============================================================================
Built in code (index.html, "RUNNER" block): smooth lathe / ellipsoid parts with averaged vertex normals, ~2,600 triangles (budget 2,800,
shown in the Assets panel, G). Joints: pelvis > spine > head, hip > knee > ankle, shoulder > elbow. Modelled on the reference render: blue short-sleeve
button shirt, belt, grey trousers, black shoes, short hair, goatee. Player 2 (split screen) = red shirt, navy trousers, white sneakers, blond hair.
Animations are reproduced from the two Mixamo clips (tables RUN_HIP / RUN_KNEE / RUN_FOOT and JUMP_KEYS in the "animation data" block):
  run   : 17 deg forward lean, long stride, high knee drive, ~95 deg elbows, arms pump opposite the legs; cadence rises with speed
  jump  : arm swing up + lead-knee drive at take-off, arms spread wide, tucked leap at the apex, legs reach for the landing (driven by jump height)
  slide : feet-first lean-back with arms forward;  crash: falls back with arms up;  menu: relaxed breathing idle
The planted foot is kept on the floor with forward kinematics. F now swaps shading modes: world flat + runner smooth  <->  world smooth + runner flat.
character.glb is no longer loaded (it is not embedded any more). Re-export a skinned .glb later if you want a Blender character back.

UPDATE: POWER-UP TIMING, CEDIS, CEDI COIN, SOLAR STREET LIGHT
=============================================================
Power-ups now come every 30 s, alternating: 30 s magnet, 60 s sobolo, 90 s magnet, 120 s sobolo ... (?pu=10 in the URL = every 10 s for testing, B = sobolo now).
The due power-up is dropped onto a cedi row 25-55 m ahead of the runner, so it shows up quickly instead of at the far end of the track.
Magnet lasts 20 s, sobolo boost lasts 15 s (this replaces the earlier 60 s / 90 s timing).
"Coins" is now "Cedis" on the HUD and in the pickup message. The collectible is a textured Ghana 1 cedi bimetal coin (coin_atlas.jpg, cut from the
reference photo: front face | back face | gold rim strip; one draw call per coin, 112 triangles). The HUD icon is a gold ring with a silver centre.
Street lights are now the solar street light from the reference photo (pale pole, tilted solar panel, long arm + LED head over the road, short arm
on the other side, brace), 172 triangles, with a ~40-triangle LOD.
