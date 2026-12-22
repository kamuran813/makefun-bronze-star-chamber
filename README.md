# 青铜星图密室 · Bronze Star-Chart Chamber

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/kamuran813/makefun-bronze-star-chamber/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/kamuran813/makefun-bronze-star-chamber/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

Bounty: https://make.fun/bounty/best-escape-room-game-20261221-1600

You wake sealed inside a Shang/Zhou bronze chamber. One room, one frame,
five mechanisms chained together — and at least two of the clues in the
room are lying to you. The game is a single self-contained HTML file:
photoreal bronze door, lotus star-chart mural, candlestand, mirror and
dial are all rendered as real images inside the page. It plays offline
in a desktop browser with zero network requests. Open
`game/index.html` in Chrome and click your way out.

## The chain of locks

1. **Fire needs two ingredients.** The firestarter on the stone table is
   not enough — the candle wick is damp. Scrape pine resin by the
   incense burner, combine both, and light the candlestand.
2. **Aim the mirror.** Candlelight alone misses the mural. Turn the
   bronze mirror until its reflection falls squarely on the lotus
   star-chart, and the four beasts become readable.
3. **Count the stars.** The mural never states an order. Each beast
   carries a different number of small stars beside it — count them,
   sort fewest to most, and set the four dials to that sequence, then
   confirm. A wrong confirmation costs you time, so brute force is a
   losing strategy. The hidden compartment yields a jade key and a
   tortoise shell.
4. **Beware the decoys.** The door inscription spells out an inviting
   four-digit code. It is a trap: entering it adds a heavy time
   penalty. The handsome bronze key on the table is fake too — it
   bends in the lock.
5. **Two halves of one code.** A bamboo slip hidden in the mural and
   the tortoise shell each carry half of the real combination, phrased
   as riddles over the inscription's numbers. Solve both, insert the
   jade key, enter the code, and the bronze doors slide open onto
   starlight.

## Systems

- Inventory bar with real item portraits; collected items light up.
- Progressive hint button, objective line, and a running timer.
- Scoring: steps, hints used, mistakes and time penalties all count
  toward an S/A/B/C rank on the completion screen.
- Mouse only. Click objects to inspect and collect; click inventory
  items to use them.

## Repository layout

- `game/index.html` — the complete game (single file, offline).
- `screenshots/` — four real gameplay captures.
- `main.ts` — stages the bundle and writes `dossier.json` via the
  vendored helper in `vendor/makefun-game.ts` (Node 22, stdlib only).
  Local test: `MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts`.
