# STRATUS REFLEX development guide

## Workstation and workflow

Open the directory containing package.json in WebStorm 2026.3.1. Select the local Node.js runtime and npm package manager. This project's verification environment used WebStorm WS-263.8311.213, Node 24.20.0, npm 11.19.0, Air CLI 3.2.0 and Codex CLI 0.177.4 on Windows.

1. In the WebStorm terminal, run `air status` and `codex --version`. Check that the Air proxy is running and Codex is listed as configured. Keep account information and proxy details out of the repository. Air belongs to the development environment only.
2. Use Codex from the project root to iterate on one change at a time. For feel changes, state which timing rule or visual cue should change. Review the diff in WebStorm. Keep generated assets separate from the runtime dependencies.
3. The WebStorm command-line formatter was used for the TypeScript, TSX and CSS sources and unit tests. In PowerShell, with WebStorm closed, the local invocation is `& 'E:\01_Programs\Apps\WebStorm\bin\format.bat' -allowDefaults -r -m "*.ts,*.tsx,*.css" src tests`. Using `-allowDefaults` lets the formatter run without a saved IDE style scheme. In the IDE use Reformat Code.
4. Run the npm scripts from package.json or the terminal. Use `npm ci` to install from the lockfile, `npm run dev` to iterate, then `npm test` and `npm run build` to verify.
5. For release checks run `npm run preview -- --host 127.0.0.1 --port 4197 --strictPort`. In a second terminal run `& 'C:\Users\Acer\AppData\Local\Programs\Python\Python311\python.exe' tests/booth.py`. Inspect the PNGs under docs/screenshots. Stop the preview process when done.

## Review checklist

- Keep the 35,000 ms round on the monotonic performance clock. Overclock changes ring decay, never the round deadline. Exercise timing boundaries in tests/game.test.ts.
- Keep drawing and particles in scene.ts, audio synthesis in audio.ts, scoring in game.ts and accessible controls in React. Avoid per-frame React state for particles or pointer position.
- Verify the initial center hit, simultaneous touch lanes, held-key suppression, muted restart, red bypass, gold expiry, final score save and idle reset. Inspect both a fresh board and a full top ten.
- Review 1920×1080, 1280×720 and narrow portrait layouts. Confirm labels remain upright during bursts and that the replay button remains reachable with the software keyboard dismissed.
- Keep all assets local. Use original shapes, synthesized effects and licensed typefaces. Preserve font notices. Keep competition references in submission materials and out of the in-game branding.
