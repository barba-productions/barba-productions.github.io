# barbaproductions.com

Site of Barba Productions (EN/PT). Static HTML/CSS/JS — no build step. Hosted on GitHub Pages.

- `index.html` — page structure
- `styles.css` — look
- `i18n.js` — all texts in English and Portuguese
- `main.js` — products list, Instagram tiles, animations (edit the top of the file)
- `assets/logo/` — original logo + its pieces (do not edit)
- `tidecaptain/` — Tide Captain web app (tides). `words.js` has all its texts in English and Portuguese, `tide.js` is the
  watch's tide engine, `data/` is a copy of the station data of the watch server (`barba-watch-face/server`).
  After changing `data/`, raise the number in `DATA` in `sw.js` and in `keepOffline` in `app.js`, or phones keep the old files.
- `CNAME` — custom domain

Preview locally: `python -m http.server` and open http://localhost:8000
