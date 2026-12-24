# 📷 Your photo, written with your name

*"I wrote her name 4,000 times… and it became her photo, in 3D."*

Choose any photo and type any name. The name is written thousands of times, and every letter takes the exact colours of the photo underneath it. The names fly in out of the dark, from the centre outwards, and land flat like a print. Then the picture lifts into a 3D relief, where the bright parts come forward. The camera swings round it, the surface breathes, and a wave of light runs over it now and then. It is built with three.js and a little GLSL in one `index.html`, with no 3D models.

Made by **Sohel Shaikh** ([@CodeMeetsAura](https://www.instagram.com/codemeetsaura/)).

## Run it
You need **Node.js** (https://nodejs.org).

```bash
cd name-photo-3d
npm start
```

Open **http://localhost:5173** in Chrome. Type a name in the box and press **📷 Choose a photo**, or drop a photo onto the page. It rebuilds by itself. Drag to look around and scroll to zoom. **R** or **✨ Build it again** replays it, **Space** pauses, **F** goes fullscreen, and **Save PNG** downloads what you see.

Until you choose a photo, a demo sunset is shown. You can also put the name and photo in the address: put the photo next to `index.html` and open `http://localhost:5173/?name=Aanya&photo=her.jpg`. Add `&t=14&pause` to freeze 14 seconds in.

No Node.js? In VS Code, install the **Live Server** extension, right-click `index.html` and choose *Open with Live Server*.

## Make it yours
- The name shown before anyone types one: `NAME`.
- More detail (more, smaller names): `ROWS`. Fuller colour: `TEXT_SCALE`, `GAP`, and a heavier `FONT`.
- How 3D it gets: `DEPTH` (bright parts forward), `BULGE` (the pillow curve), and `INVERT_DEPTH` (dark parts forward instead).
- Colours: `BRIGHTNESS` (the photo's colours × this), `BLOOM`, `BG`.
- Timing: `BUILD_START`, `BUILD_TIME`, `FLY_TIME`, `RISE_TIME` and `SWEEP_EVERY` (0 turns the light wave off).
- The floating motes: `DUST`. Photo quality: `PHOTO_PX`.

Tip: a close-up with a plain or dark background and good light gives the best faces.

---

Want one made with their name in it? Custom reels on request: get in touch with **Sohel Shaikh** ([@CodeMeetsAura](https://www.instagram.com/codemeetsaura/)).
