# 🪔 Vijayam Illam — House Warming Invitation

A one-page cinematic invitation. A sunlit illustration of the house rises into view,
the Murugan child walks in from the right carrying a scroll, the wax seal breaks and the
scroll unrolls into a live invitation card with map, countdown, calendar and RSVP.

No frameworks, no build step, no server, no paid services.

---

## 📁 What's in this folder

```
index.html      the scene (house + Murugar + scroll are drawn as inline SVG)
style.css       all styling and animation
main.js         the timeline, countdown, .ics calendar, audio, sharing
assets/
  og-image.png  1200×630 preview image for WhatsApp / social
```

Open `index.html` by double-clicking it — everything works offline.
The only optional online piece is the decorative Google Font; without internet it falls
back to Georgia / Nirmala UI and still looks right.

---

## ✏️ Where to edit the invitation

Everything you would ever want to change lives in **one block at the top of `main.js`**:

```js
const INVITE = {
  houseName: "Vijayam Illam",
  houseNameTa: "விஜயம் இல்லம்",
  start: "2027-01-20T05:00:00+05:30",   // muhurtham start
  end:   "2027-01-20T07:00:00+05:30",   // muhurtham end
  "dateText": "Wednesday, 20 January 2027",
  muhurtham: "5:00 AM – 7:00 AM",
  address: "No. 12, Sivaguru Street, Jafferkhanpet, Saidapet, Chennai – 600 083",
  coords: "13.025472,80.211917",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=13.025472,80.211917",
  rsvp: "917401194825",
  rsvpText: "Vanakkam! I would love to attend the House Warming ...",
};
```

### Adding or changing the location later

Only two values matter:

1. `address` — shown on the scroll.
2. `mapUrl` — where **Open in Maps** sends people.

To get a map link for any place: open Google Maps → right-click the spot → click the
coordinates at the top → the link is copied. Or build one from coordinates:

```
https://www.google.com/maps/search/?api=1&query=13.025472,80.211917
```

The **Add to Calendar** button and the countdown use `start` / `end`, so change those and
everything (including the `.ics` file) follows automatically.

The text that appears *inside* the scroll is in `index.html` (search for
`class="title"`). Edit it there if you want different wording.

---

## ⚡ The animation timeline

| time | what happens |
|------|--------------|
| 0.0s | sky and house are already there — no black screen |
| 0.0–1.4s | a golden light sweeps the facade, the house settles |
| 0.3–1.7s | windows glint, the name board lights up |
| 1.1–3.0s | Murugar walks in from the right |
| 2.7–4.1s | the scroll unrolls |
| 3.6–5.3s | the text writes in, line by line |
| 5.3s | the card is fully interactive |

**Skip the reveal** (top right) jumps straight to the finished card.
**↺** (bottom left) replays it. Keyboard: `→` or `Esc` = skip, `R` = replay.

---

## 🚀 Sharing it for free (no cost, no card)

### Option A — GitHub Pages (permanent public link)

1. Create a free account at <https://github.com>.
2. New repository → name it `housewarming` → **Public** → Create.
3. Upload every file in this folder (keep the `assets` folder).
4. **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**.
5. In ~1 minute: `https://YOUR-USERNAME.github.io/housewarming/`

### Option B — Netlify Drop (fastest, ~20 seconds)

1. Go to <https://app.netlify.com/drop>.
2. Drag this whole folder onto the page.
3. Copy the link it gives you (it can be named and kept for free).

### Option C — send it as one file

`Vijayam-Illam-Invitation.html` is the whole invitation in a single file.
Send it on WhatsApp or email; on a laptop it opens with a double-click.
(Phones sometimes preview `.html` attachments as text instead of running them —
for phones, use a link from Option A or B.)

### Nice-looking link previews

`assets/og-image.png` is already prepared. After hosting, add your real address to the
`og:image` tag in `index.html` (it needs a full `https://…` URL for WhatsApp to show it):

```html
<meta property="og:image" content="https://YOUR-SITE/og-image.png">
<meta property="og:url"   content="https://YOUR-SITE/">
```

---

## 🔊 About the music

There is **no audio file**. The ambience (soft drone + gentle plucked notes) is generated
live by the browser with the Web Audio API, so it costs nothing, downloads nothing and has
no copyright issues. It is **off by default** — the speaker button (bottom left) turns it on.

---

## ♿ Good to know

- Works on phones, tablets and desktops; the layout recomposes for narrow screens.
- Respects **reduce motion**: if someone has that setting on, it opens directly on the card.
- All artwork here is original vector illustration — no stock photos, no watermarks.
- If you change `index.html` / `style.css` / `main.js`, regenerate the single-file copy with:

```powershell
powershell -ExecutionPolicy Bypass -File .\build-standalone.ps1
```

---

With love, for the new home. 🪔
