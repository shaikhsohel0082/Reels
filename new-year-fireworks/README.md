# 🎆 New Year fireworks

*"Every spark in this sky says Happy New Year, in 34 languages."*

A 20-second reel made entirely with code. It starts so close that you can read the words, then flies back to two people on a pier, looking at **2026** written in tiny sentences over the city. The sentences count down 3, 2, 1 and burst at midnight. Every ray of every firework is a "Happy New Year". Then the same words fall back into place as **2027**.

Made by **[@CodeMeetsAura](https://instagram.com/CodeMeetsAura)**.

## Run it
You need **Node.js** (https://nodejs.org) and an internet connection (three.js and the fonts load from a CDN).

```bash
cd new-year-fireworks
npm start
```

Then open one of these in Chrome:

| Link | What you see |
|---|---|
| http://localhost:5173/ | the live version: after the countdown, **click the sky to launch your own fireworks**, drag to look around |
| http://localhost:5173/?name=Sara | the same, with a name written under the wish |
| http://localhost:5173/?reel | the reel full screen, looping |
| http://localhost:5173/?code | the reel with the code typing below |
| http://localhost:5173/?t=12 | frozen at 12 seconds (handy while you change things) |

`name` works with all of them, for example `?reel&name=Sara`.

## Make it yours
Everything is in `index.html`:

- Another year: `OLD_YEAR` and `NEW_YEAR`.
- The handwriting: `WISH`.
- Languages, or your own messages: the `WORDS` list. The language count in the title follows it.
- Firework colours: `COLOURS`.
- Timing: `MIDNIGHT`, `GATHER` and `WRITE`, in seconds.
- Which fireworks go off, where and when: the block that starts with "the show".
- The title at the start: the `#title` element.

## Export it as an MP4 (optional)
```bash
pip install playwright imageio-ffmpeg
python render.py              # with the code below
python render.py reel         # full screen
python render.py reel Sara    # full screen, with a name
```

You get a 1080×1920, 30 fps video. It has no sound, so add music when you post it: **midnight is at exactly 10.0 seconds**, so put the beat drop there.

---

Want one made with their name written in the sky? Custom reels on request: DM [@CodeMeetsAura](https://instagram.com/CodeMeetsAura) or use the collab email in my bio.
