# Twinlight Atelier — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kepalababi/spot-the-difference-01/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kepalababi/spot-the-difference-01/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Five paintings, each hung twice. One of them is lying.

**Twinlight Atelier** is a spot-the-difference game about a small gallery
where every canvas exists in two versions — the original, and a twin with
seven quiet lies worked into the paint. A lighthouse lamp burns cyan. A
cat loses its tail. A clock politely tells a different hour. Your job is
to catch all seven before the gallery closes.

## The paintings

1. **Harbor at Dawn** — a lighthouse, two boats, and a gull that never arrived.
2. **The Noon Market** — fruit stalls, a fountain, and one cat keeping secrets.
3. **The Observatory Library** — star charts, a telescope, and an owl who saw everything.
4. **The Glasshouse** — warm glass, wet leaves, and small tenants everywhere.
5. **The Night Station** — the last train, lit windows, and a lying clock.

Every scene is drawn in code as vector shapes — no images, no fonts, no
network. Each painting is rendered twice from the same painter: once
plain, once with its seven differences switched on, so the twins can
never drift apart anywhere the artist didn't intend.

## How it plays

- **Click either painting** where the twins disagree. A find rings itself
  in gold on *both* panels, numbered in the order it fell, so your eye can
  verify it instantly. The header always counts how many lies are still
  hiding.
- **Scoring:** a find is worth 100. A miss costs 25 points and five
  seconds. A hint pulses gold around a hiding lie for 40 points. Finish
  fast for a time bonus, and earn up to three stars per painting.
- **Keyboard:** arrow keys (or WASD) move a magnifier, **Enter** marks,
  **Tab** switches panel, **H** hints, **R** restarts, **M** mutes,
  **1–5** jump between paintings.
- Synthesized WebAudio chimes rise in pitch the deeper into a painting
  you get. No audio files anywhere.

## Running it

Serve the `game/` folder with any static server and open `index.html`:

```sh
cd game && python3 -m http.server 8000
# then visit http://localhost:8000
```

It plays fully offline in a desktop browser. `main.ts` (Node 22) is the
make.fun hand-in: it copies `game/` and `screenshots/` into the output
folder and writes the judge's dossier with the vendored library.

## Tests

```sh
node test/logic.test.mjs   # 71 checks
```

The suite verifies that every painting has exactly seven non-overlapping,
clickable targets, and — by rendering each painter against a recording
canvas stub — that switching any single difference on its own actually
changes the painting. A difference the painter ignored would be
unfindable; the tests make that impossible to ship.

## Layout

- `game/index.html`, `game/style.css` — the gallery frame and HUD
- `game/src/scenes.js` — the five painters and their seven lies each
- `game/src/game.js` — marking, scoring, hints, keyboard magnifier
- `game/src/audio.js` — synthesized chimes
- `screenshots/` — mid-game frames: three lies ringed, four still hiding
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in

MIT licensed. Built for the make.fun bounty
“Make the best spot the difference game”.
