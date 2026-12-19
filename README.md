# STRATUS REFLEX

A 35-second, single-player reaction game for Category 3, Event Mini Game, in Cloud9 x JetBrains Sky's The Limit 2026. Designed for a shared screen and a queue of players. All resources ship locally.

![Title screen](docs/screenshots/attract.png)

## Run

Use Node.js 22.18+ or 24 LTS and npm. From the project directory run the following.

```sh
npm ci
npm run dev
```

Press **Space** or tap **Start Run**. Play from left to right with **A / Space / D**, **← / ↑ or ↓ / →**, or click or tap the three lanes. Use the top-right sound and fullscreen controls. Escape or the back arrow returns to the title. Browsers can intercept Escape to exit fullscreen first.

| Core | Action | Points |
| --- | --- | --- |
| Blue diamond | Hit before the ring drains | 100, or 150 for Perfect |
| Gold star | Hit the shorter window | 300, or 450 for Perfect |
| Red cross | Let it pass | Hitting costs up to 300 and resets the streak |

A perfect hit takes at most 325 ms of ring time. Every fifth consecutive hit raises the multiplier, up to 4×. A blank strike or expired scoring core breaks the streak. Gold adds 30 charge, perfect blue adds 16 and regular blue adds 11. At 100 charge, Overclock starts automatically. For 4.4 seconds, rings drain at 65% speed and points double up to 8×. The wall clock keeps running.

Reaction is mean elapsed milliseconds from spawn to successful hit. Accuracy is hits divided by hits plus missed cores, blank strikes and red strikes. An unfinished ring at the final horn earns nothing and adds no miss. Rank thresholds are Stratus (0), Storm (3,000), Cyclone (9,000), Apex (18,000) and Sovereign (32,000).

## Booth operation

- Serve the production folder over HTTP. Keep the same origin and browser profile for all players. A local server needs no internet connection once dependencies are installed.
- Enter three letters or digits, then press Enter or tap **Save score**. The ten highest runs stay in this browser under `stratus.scores.v1`. Ties keep the earlier entry first. Space immediately starts another run and discards an unsaved result.
- If storage is blocked, scores persist only in memory. The mute preference uses `stratus.muted`. Clear only the scores key in site storage to start a fresh event. No analytics, accounts or remote leaderboard.
- Instructions, standings and results close after 45 seconds of inactivity. The silent attract loop never records a score. Visual motion follows the device's reduced-motion setting.

## Test, build and deploy

```sh
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4197 --strictPort
```

The build type-checks first. Upload the **contents of dist/** to any static web host, including a subdirectory. Keep the filenames together. Opening index.html via file URLs can block ES modules.

For a booth without internet access, serve the built files locally with `python -m http.server 8080 --bind 127.0.0.1 --directory dist` and open http://127.0.0.1:8080/ in a modern browser.

### Browser smoke test

With preview running, use Python 3.11 with Playwright and Chromium installed. Run `python tests/booth.py`. It reads pixels to play one round in real time, saves a tag, reloads, replays, checks portrait touch input and advances the browser clock for the idle check. It overwrites the PNGs in [docs/screenshots](docs/screenshots). The automated browser has isolated sample competitors for testing a full board. A new production profile starts empty.

[Gameplay](docs/screenshots/gameplay.png) · [Results](docs/screenshots/results.png) · [Mobile](docs/screenshots/mobile-attract.png)

## Source and licensing

- `src/game.ts` owns scoring, spawn windows, rank and board ordering. `tests/game.test.ts` runs in Node with no browser.
- `src/scene.ts` draws the aircraft, targets and hit effects. `src/audio.ts` synthesizes every sound using the Web Audio API. React handles controls and results in `src/main.tsx`.
- Original game code, vector art and cloud rendering are distributed under [MIT](LICENSE). The optional offline art script `tools/sky.py` uses NumPy, Numba and Pillow. Run `python tools/sky.py 2560 public/sky.webp` to regenerate the sky. The static build uses the included WebP.
- Orbitron and Exo 2 are locally bundled via Fontsource under the SIL Open Font License. See [Orbitron](public/Orbitron-OFL.txt) and [Exo 2](public/Exo2-OFL.txt). External packages retain their own licenses. Event names identify the competition only. The game uses original branding.
