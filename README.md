# ✉ Twice Upon a Postcard

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/longlong520dandan-eng/twice-upon-a-postcard/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/longlong520dandan-eng/twice-upon-a-postcard/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game told in four travel postcards. Every card was
painted twice — the original on the left, its near-identical twin on the
right — with eight differences hidden between the pair: a cable car
repainted mid-ride, a camel in a new saddle, a treasure chest sprung open,
an arctic fox that sat down for the second painting. Click a difference on
either painting and a red ring marks it on both, while the big counter up
top ticks down how many remain.

It runs in a desktop browser from static files with **no network requests**:
all artwork is drawn procedurally with Canvas 2D and every sound is
synthesized with WebAudio. No assets, no libraries, no build step.

## The four postcards

1. **The Alpine Cable Car** — morning above the pine line: a red (or teal?)
   cable car, a station hut, a snowman and a skier.
2. **The Sahara Oasis** — last light over the dunes: palms, a banner, a
   camel, water jars and a pond.
3. **The Coral Reef** — ten metres down: a turtle, a fish school, coral,
   an anchor and a treasure chest.
4. **The Aurora Camp** — a clear night at the edge of the map: an igloo,
   a campfire, a lantern, a sled and possibly a fox.

Postcards unlock in order. Each is timed, scored, and rated up to three
stars; finishing all four gives the full-tour results screen. Progress
(unlocked postcards) is kept in `localStorage`.

## How to play

| Input | Action |
| --- | --- |
| Mouse click | Mark a difference on either painting |
| Arrow keys | Move the crosshair (mirrored on both; Shift = faster) |
| Enter / Space | Mark at the crosshair · advance on result screens |
| H | Hint — a pulsing ring around one difference (3 per card, −50 pts) |
| P | Pause / resume |
| R | Restart the current postcard |
| 1–4 | Jump to an unlocked postcard |
| ? | Help overlay |
| Esc | Postcard select / back |

Scoring: 100 points per find, +25 for each chained find in a combo (find
another within 7 seconds), a completion bonus, and a time bonus for beating
par. A wrong click costs +5 seconds and breaks your combo.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game 8000
# then visit localhost:8000
```

## Build / hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into the output directory and writes `dossier.json` there
using the vendored make.fun library:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/postcard-out node main.ts
```

In the grading container the output directory defaults to `/output`.

## Layout

```
game/index.html       page shell and canvas
game/src/scenes.js    postcard catalogue: the eight differences per card
game/src/art.js       all procedural Canvas artwork (original + twin)
game/src/audio.js     WebAudio-synthesized sound effects
game/src/main.js      game state, input, HUD, markers, overlays
main.ts               hand-in program (copies game + screenshots, dossier)
vendor/makefun-game.ts  vendored make.fun library (unchanged)
screenshots/          four 1280×720 screenshots of real gameplay
```

## License

MIT — see [LICENSE](LICENSE).
