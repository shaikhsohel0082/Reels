# 🎄 Christmas Village: "she wanted a white Christmas… so I coded her a whole village"

A 20-second 3D reel made **entirely with code**: React + Three.js (React Three Fiber). No 3D models and no images.

- The camera glides down from the sky into a snowy village at blue hour, with snow falling the whole time.
- Snowmen turn their heads and wave as **Santa's sleigh** races past, pulled by four reindeer and Rudolph with his glowing nose.
- Rabbits hop, foxes trot, penguins waddle round the frozen pond, and deer graze at the edge of the forest.
- 2,300 snowy pines, cabins with glowing windows and chimney smoke, and lanterns along the road.
- At midnight the big tree lights up from the bottom to the top, and the star comes on.
- Santa takes off across the moon, and his trail of gold sparkles writes **"Merry Christmas"** in the sky, under the northern lights.

Made by **[@CodeMeetsAura](https://instagram.com/CodeMeetsAura)**

## Run it (VS Code)
You need **Node.js 18+** (https://nodejs.org).

```bash
cd christmas-village
npm install
npm run dev
```

Then open one of these in Chrome:

| Link | What you see |
|---|---|
| http://localhost:5173/ | **walk through the village yourself.** It never ends: keep walking and the next village appears |
| http://localhost:5173/?reel | the reel full screen |
| http://localhost:5173/?code | the reel as posted: the village on top, code typing below |
| http://localhost:5173/?t=12 | the reel frozen at 12 seconds (handy while you change things) |

**Walking around:**
- **Scroll up** to walk forward, **scroll down** to walk back. The more you scroll, the faster you go.
- **Drag** with the mouse to look around. You walk in the direction you look.
- **W / S** or **↑ / ↓** also walk, and **A / D** or **← / →** turn.
- Santa circles in the sky above you, and the counter in the top-left corner shows which village you are in.
- `?walk=500` starts you 500 m down the road.

The village repeats every 100 m: the same village, made seamless where one copy meets the next.

The reel plays by itself and loops every 20 seconds.

Add `&q=medium` or `&q=low` to the link if your laptop is slow, for example `http://localhost:5173/?code&q=medium`.

## Make it yours ✏️
| What to change | Where |
|---|---|
| The words written in the sky | `src/fx/SkyWriting.jsx`, `text = 'Merry Christmas'` (try her name!) |
| The POV text at the start | `src/ui/Overlay.jsx`, `ReelOverlay` |
| Where the snowmen, cabins and pond are | `src/world/layout.js` |
| Snowmen hats and scarf colours | `src/world/layout.js`, `SNOWMEN` |
| The camera move in the reel | `src/world/camera.js`, `KEYS` |
| Walking speed, controls | `src/ui/Explore.jsx` |
| How long each repeated village is | `src/timeline.js`, `CHUNK` |
| Santa's route and speed | `src/world/terrain.js`, `ROAD_XZ` and `KEYS` |
| When the tree lights come on, night timing | `src/timeline.js` |
| The code that types under the video | `src/ui/CodeEditor.jsx`, `SNIPS` |

## Export it as an MP4 (optional)
Keep `npm run dev` running, then in a second terminal:
```bash
pip install playwright imageio-ffmpeg
playwright install chromium
python render.py
```
You get `christmas_village_reel.mp4` (1080×1920, 30 fps). Every frame is a pure function of time, so the export is frame-perfect even on a slow laptop.

## Files
- `src/timeline.js`: the 20 s timeline (night falls, the lights come on, the writing)
- `src/Scene.jsx`: puts everything together, with the lights, bloom and the reel clock
- `src/world/`: the valley, sky (moon, stars, northern lights), pines and the big tree, cabins, camera
- `src/characters/`: snowmen, Santa's sleigh and reindeer, rabbits, foxes, penguins and deer, all built from spheres and sticks
- `src/fx/`: falling snow, the twinkling bulbs, the sparkle trail and the writing
- `src/ui/`: the titles, the typing code editor, and the walking controls (`Explore.jsx`)
