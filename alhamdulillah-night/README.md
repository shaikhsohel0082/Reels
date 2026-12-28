# 🌙 Ending this year with one word

*ٱلْحَمْدُ لِلَّٰهِ*

A 20-second reel made entirely with code: no images and no 3D models. A whole year passes over a quiet lake and a mosque. The moon goes through its phases, and one star lights up for each of the 365 days. Then all 365 stars come down and write one word in gold, from right to left: **Alhamdulillah**, all praise is for Allah.

Made by **[@CodeMeetsAura](https://instagram.com/CodeMeetsAura)**.

## Run it
You need **Node.js** (https://nodejs.org) and an internet connection (three.js and the fonts load from a CDN).

```bash
cd alhamdulillah-night
npm start
```

Then open one of these in Chrome:

| Link | What you see |
|---|---|
| http://localhost:5173/ | the live version: click the sky for a shooting star, drag to look around |
| http://localhost:5173/?reel | the reel full screen, looping |
| http://localhost:5173/?code | the reel with the code typing below |
| http://localhost:5173/?t=12 | frozen at 12 seconds (handy while you change things) |

## Make it yours
Everything is in `index.html`:

- The word: `WORD`, for example `سُبْحَانَ ٱللَّٰهِ`. The size fits itself to the width.
- The font: `FONT`. Amiri Quran is used because it places every mark correctly. If you change it, check the letters and marks again.
- The year: `YEAR` and `DAYS` (366 in a leap year).
- Timing: `YEAR_T0`, `YEAR_T1`, `WRITE_T0` and `WRITE_T1`, in seconds.
- The titles: the `#title` and `#meaning` elements.

## Export it as an MP4 (optional)
```bash
pip install playwright imageio-ffmpeg
python render.py          # with the code below
python render.py reel     # full screen
```

You get a 1080×1920, 30 fps video without sound. The writing starts at **8.4 seconds** and the word is complete at **12.4 seconds**.

---

Want one made for you? Custom reels on request: DM [@CodeMeetsAura](https://instagram.com/CodeMeetsAura) or use the collab email in my bio.
