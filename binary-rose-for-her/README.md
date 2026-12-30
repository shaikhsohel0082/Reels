# 🌹 A rose in binary, for her

*"She said flowers die. So I coded one that can't."*

A 23-second reel. A stem grows out of 0s and 1s, then the leaves, then 27 petals, and the bud opens. Then the petals let go, and the same bits draw a portrait. The bits are not random: read along a petal and they spell "I love you" in binary.

Made by **[@CodeMeetsAura](https://instagram.com/CodeMeetsAura)**.

## Run it
You need **Node.js** (https://nodejs.org) and an internet connection (three.js and the fonts load from a CDN).

```bash
cd binary-rose-for-her
npm start
```

| Link | What you see |
|---|---|
| http://localhost:5173/ | the live version, with a button to use your own photo |
| http://localhost:5173/?reel | the reel, looping |
| http://localhost:5173/?code | the reel with its code typing below |
| http://localhost:5173/?t=12 | frozen at 12 seconds (handy while you change things) |

## Put her in it
Replace `girl.jpg` with your photo, using the same name. A face on a dark, plain background works best. The photo is cropped to 4:5. The one included is AI-generated, not a real person.

## Export the videos
```bash
pip install playwright imageio-ffmpeg numpy
python render.py          # reel.mp4 and code.mp4
python render.py code     # only one of them
```

Both are 1080×1920, 30 fps. The music is original and made in `render.py`, so there is nothing to license. The bloom starts at **7.6 seconds** and the portrait lands at **16.6 seconds**, if you want to use another track.

## Make it yours
At the top of the script in `index.html`:

- `MESSAGE`: the words written in the petals. If you change it, change the captions too.
- `CAPTIONS`: the text on screen, with its timing in seconds.
- `PETALS`, `BLOOM_T0`, `BLOOM_T1`, `FLY_T0`: the number of petals and the timing.

The code that types is a shortened version, in `SNIPS`. The Instagram caption is in `caption.txt`.

---

Want one made for you? Custom reels on request: DM [@CodeMeetsAura](https://instagram.com/CodeMeetsAura) or use the collab email in my bio.
