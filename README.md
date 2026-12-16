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

The app ships with a small starter collection of verified classic codes, not
an exhaustive index of every game. Add entries to `cheats.js` using the
existing object shape to grow the catalog.
