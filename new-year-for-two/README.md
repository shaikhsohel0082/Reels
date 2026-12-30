# 🏮 New Year for two

A New Year wish that couples send to each other. Two lanterns, one for each person, wait on opposite shores. Your person holds the screen to bring them together, the countdown reaches midnight, and the lanterns burst into a heart with both names and your promise for the new year. Then they can tap **Send one back**.

Made by **[@CodeMeetsAura](https://instagram.com/CodeMeetsAura)**.

## Run it
You need **Node.js** (https://nodejs.org), and an internet connection for the fonts.

```bash
cd new-year-for-two
npm start
```

Open http://localhost:5173 in Chrome.

## How couples use it
1. Write both names, a moment from the old year and a promise for the new one. Pick a colour for each lantern.
2. Choose whether it opens right away or at midnight on 1 January. Midnight follows the clock on the other person's phone, and until then they see a countdown.
3. Send it on WhatsApp, copy the link, or save it as a video.
4. The other person opens it, watches, and sends one back with the names already swapped.

The message is stored in the link itself, after the `#`, so it is not saved on any server. Anyone who has the link can read it. The midnight wait is a surprise, not a lock.

## Put it online
Links only work for other people once the page is online. It is one file, so any static host is enough:

- **Netlify:** drag the `new-year-for-two` folder onto https://app.netlify.com/drop.
- **GitHub Pages:** push the repository, then choose Settings, Pages, Deploy from a branch, `main`. The page is at `https://<your-username>.github.io/<repository>/new-year-for-two/`.

**Save as a video** works without putting anything online. It records a 23-second vertical video (720×1280, with sound) in the browser: MP4 in recent versions of Chrome, Edge and Safari.

## The code reel
Open http://localhost:5173/code.html to watch the page with its code typing below. To export it as `code.mp4` (28 seconds, 1080×1920, with sound):

```bash
pip install playwright imageio-ffmpeg
python render.py
```

The names and messages in the reel come from `SAMPLE` in `index.html`. The code that types is a shortened version, in `SNIPS` in `code.html`. If you change one, change the other.

## Make it yours
Everything is in `index.html`, under "settings":

- `COLOURS`: the lantern colours. Links store a colour's position in the list, so add new ones at the end.
- `IDEAS`: the suggested moments and promises.
- `MEET`, `MET`, `MIDNIGHT`, `END`, `FILM`: the timing, in seconds.

The year changes by itself. Add `?t=21` to freeze the scene at 21 seconds while you change things.

---

Want one made for you? Custom reels on request: DM [@CodeMeetsAura](https://instagram.com/CodeMeetsAura) or use the collab email in my bio.
