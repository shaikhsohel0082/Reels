# 💍 Engagement invitation

An invitation website for Muslim couples. It opens with two linked rings in the sunlight of a jaali screen. As you scroll, the gold ring slides onto her hand, with mehndi and bangles, and the platinum ring onto his, with a watch. The hands never touch and no faces are shown.

Below that: a verse from the Qur'an, the invitation from both families, what the couple will wear, the date (with the Hijri date), the programme with the prayer time, a map, and a reply form that opens WhatsApp.

Made by **[@CodeMeetsAura](https://instagram.com/CodeMeetsAura)**.

## Run it
You need **Node.js** (https://nodejs.org) and an internet connection.

```bash
cd engagement-invitation
npm start
```

Open http://localhost:5173 in Chrome. Opening `index.html` by double-clicking does not work, because the browser blocks the 3D files.

## Make it yours
Open **`config.js`**. All the names and details in it are samples:

- Names, parents, and a sentence about each costume.
- `photo`: put a picture in `assets/` and write its path, for example `'assets/bride.jpg'`. Portrait pictures work best. Leave it empty to keep the drawn costume.
- `dress`, `dupatta` and `shawl`: colours for the drawn costumes. The dress colours are also used for the sleeves in the 3D scene. Use the `#rrggbb` form.
- `skin`: the skin tone of each hand.
- Date, venue, programme and notes for guests.
- `whatsapp`: **replace the sample number**, or replies go nowhere. Country code first, digits only.

If you leave `hijriDate` empty, the page works it out from the Umm al-Qura calendar. The date where you live can differ by a day, so check it.

## Send it to guests
Upload the folder to any static host, such as Netlify, Vercel or GitHub Pages. Add `?to=` to greet a guest by name:

`https://your-site.com/?to=Ahmed%20family`

The page asks search engines not to list it, but anyone with the link can open it. Replies are written in the guest's own WhatsApp, and the page stores nothing.

## Files
- `config.js`: everything you need to change
- `index.html`, `style.css`, `page.js`: the page
- `scene.js`: the 3D scene. `drawings.js`: mehndi, skin, watch dial, cloth and the jaali light
- `costumes.js`: the two drawn outfits
- `assets/`: the 3D hands, from the WebXR Input Profiles project (MIT licence, see `HANDS-LICENSE.md`)

---

Want one made for you? Custom invitations on request: DM [@CodeMeetsAura](https://instagram.com/CodeMeetsAura) or use the collab email in my bio.
