# Starward Ledger — a space exploration game

[![make.fun competition](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/shania00123/best-space-exploration-game-20261204-1200-v2/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/shania00123/best-space-exploration-game-20261204-1200-v2/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

An original space exploration game built for the make.fun bounty
[best-space-exploration-game-20261204-1200](https://make.fun/c/best-space-exploration-game-20261204-1200).
It runs offline in a desktop browser from the static files under `game/` — no build step, no network requests.

## The expedition

You command the KSV Meridian out of Hearth Anchorage. Six named planets and two hidden sites wait on the
chart. Fuel and sols make every route a decision: burn too hard and you strand; scan first and discoveries
reopen the map — a fuel cache beyond the rings, a beacon relay, crystal fields worth the long burn.

- **Fly:** WASD or arrow keys thrust; the ship drifts, so brake early.
- **Plot:** click a planet to see its route cost in fuel and sols.
- **Scan:** SPACE (or the SCAN button) answers with traits, sites, and data.
- **Land:** slow down near a planet and press L; drive the rover with A/D, collect sample crystals,
  avoid geyser and storm hazards, then return to the lander and press L to lift off.
- **Win:** gather 120 DATA and 8 SAMPLES within 30 sols, then dock home at Hearth Anchorage.
- **Restart:** R starts a fresh expedition.

## Layout

- `game/` — the playable game (`index.html` plus ES modules under `game/src/`, one job per file).
- `screenshots/` — four real renders of the game: cover flight, scan answer, surface drive, discovery.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output and writes `dossier.json`.
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged.
- `serve.ts` — a tiny local static server for play-testing (`node serve.ts`).

## License

MIT — see `LICENSE`.
