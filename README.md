# Game Cheats

A responsive, installable web app for browsing a growing catalog of video-game
cheat codes. It runs on desktop and mobile browsers and supports offline access
after the first visit.

## Run locally

Open `index.html` in a browser. For install and offline features, serve the
folder over HTTP, for example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Catalog scope

The app ships with a starter collection covering classic titles and major
active games. Promotional and event codes can expire or vary by region. Where
current codes are not verified, entries provide a redemption guide rather than
an invented code. Roblox experience codes vary by game and are not universal
platform-wide codes. Add entries to `cheats.js` using the existing object shape
to grow the catalog. Set `copyable: false` for guide entries that should not be
copied as if they were codes.
