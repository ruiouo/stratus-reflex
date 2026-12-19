# STRATUS REFLEX

## Elevator pitch

Three lanes. Thirty-five seconds. Chase a gold star for triple points, dodge a red core and light up the booth with an 8× Overclock streak.

## Inspiration

I wanted the next person in line to learn the game by watching the person in front of them. A crowd can see a bright red cross from several meters away. They can also see exactly when a player gives up a streak by hitting it. That moment of restraint became the heart of my entry for Category 3, Event Mini Game.

## What it does

The title screen shows an interceptor climbing through clouds. A blue diamond and a gold star burst into points while a red cross slips by. Press Space or tap Start Run and those same shapes appear in three lanes.

Hit blue, chase gold and leave red alone. A perfect opening shot is worth 150 points. A perfect gold hit at full combo during Overclock is worth 3,600. Gold disappears faster, so the decision to reach for it gets harder as the pace rises.

Every five consecutive hits raises the multiplier until it reaches 4×. Overclock slows the target rings and doubles points for 4.4 seconds. The match clock keeps ticking. Each player gets 35 seconds of play.

The finish screen awards a flight badge and shows score, average reaction time, accuracy and longest streak. Players can save a three-character tag on the local top ten, then hand the controls to a friend. After 45 seconds of inactivity, the booth returns to the animated title screen.

## How I built it

I used Vite, TypeScript and React for the static app. Canvas 2D draws the rings, short laser bursts, particle trails and hit feedback. The scoring model runs on elapsed time, independent of the display refresh rate. Web Audio oscillators and gain envelopes produce the impacts, streak tones and result fanfare.

The aircraft and insignia are original vector drawings. I generated the cloud backdrop offline using a Python volumetric renderer and shipped a single WebP. All fonts and artwork load locally. The game needs no account or backend.

I used Codex through JetBrains Air CLI to implement and iterate on the project. I ran the WebStorm 2026.3.1 formatter on the source and tests, then checked the production build using Python 3.11 and Playwright.

## Challenges I ran into

The slow-motion reward had to feel generous without extending the booth queue. I split ring time from the real match clock. Another issue showed up in a browser screenshot when spinning particles rotated a miss label upside down. Saving and restoring the canvas transformation around the particle pass kept the feedback readable.

## Accomplishments I'm proud of

A spectator can identify each target by shape, and the same lane layout works with a mouse, touchscreen or keyboard. A browser test plays a full round by reading the rendered cores and sending ordinary inputs. It checks that Overclock triggers, a tag survives a reload and Space starts another run. The leaderboard screenshots include sample opponents in an isolated test profile.

## What I learned

A visible countdown ring makes a short bonus window easy to read. Keeping the reaction measurement in real milliseconds also makes it clear what the player actually did during slow motion.

## What's next for STRATUS REFLEX

I would playtest with a live queue, compare first-run accuracy across input devices and tune the opening seconds for the reach of a large touchscreen.

## Built with

TypeScript, React, Vite, Canvas 2D, Web Audio API, SVG, localStorage, Python, NumPy, Numba, Pillow, Playwright, WebStorm, JetBrains Air CLI, Codex.
