# Spirit Town — The Railway Lights

A cozy, whimsical rail-cart ride for **Kiroween 2026 (Resurrection category)**, built with **Kiro**.

It's 2:14 AM at a moonlit station. You ride a little rail cart down a three-lane track toward Spirit Town, collecting lanterns, keys and gems. A tunnel arch appears in one lane: steer into it to ride through the crystal cave, or stay out for the moonlit waterfall route. Neither choice is wrong. Nothing in this game punishes you.

**Resurrection:** the featured controller is the original **Nintendo Wii Balance Board (RVL-WBC-01)**, played seated. *Status: the board is paired and readable on Windows, but it is **not yet connected to the game**. Keyboard and touch work today.*

**Play:** https://tivastreasures-ops.github.io/spirit-town-board/ *(live once GitHub Pages is switched on)*

## Controls

| Action | Keyboard | Touch (phone) |
| --- | --- | --- |
| Faster / slower | W / S or ↑ / ↓ | ▲ FASTER / ▼ SLOWER |
| Change lane | A / D or ← / → | ◀ LEFT / ▶ RIGHT |
| Grab | Space | GRAB |
| Menu / debug | Esc / F3 | ◀ Menu |

Phones: turn sideways; the touch buttons appear on their own.

## What's in it now

- Forward-facing ride with three lanes, track-world scenery, moon and drifting mist.
- Lanterns, keys and gems, each with its own look, sound and count, saved on your device.
- An optional one-lane tunnel: crystal cave or moonlit waterfall route, with no penalty either way.
- Settings for the GRAB hint and touch controls, plus a live input readout (F3) that shows exactly what the game receives: `{speed, lane, grab}`.
- Placeholders for the **Town** (your house is open the moment you arrive) and the separate **Rhythm Ride**. Both are planned, not built.

## Run it yourself

No install. Download the repo and double-click `index.html` (Chrome or Edge).
To test on a phone, serve the folder over Wi-Fi with `python -m http.server 8000 --bind 0.0.0.0` and open `http://<your-PC-address>:8000` on the phone.

Tests (Node, no packages): `node tests/ride-logic.test.js`

## How it's built

- Plain HTML, CSS and JavaScript with Canvas 2D. No build step and no dependencies.
- **One input interface.** Each device (keyboard, touch, and later phone tilt and the Balance Board) is a separate adapter returning `{speed, lane, grab}`. The game never reads a device directly. The tests check that the input files stay unchanged as the game grows.
- Art comes from one manifest. Any missing picture falls back to a drawn shape, so the game never breaks.

## Built with Kiro

See [`docs/kiro-write-up.md`](docs/kiro-write-up.md). Specs, steering and the build records are in [`.kiro/`](.kiro) and [`docs/`](docs).

## Disclosure

The art is AI-generated (OpenAI ChatGPT image tools, under the creator's direction), and part of it predates this build. The main theme was generated with ElevenLabs; the rhythm tracks were made with Claude from public-domain ragtime (Joplin, James Scott). Sound effects are generated in code. See [`docs/ART_DISCLOSURE.md`](docs/ART_DISCLOSURE.md).

## Licence

Code: MIT ([`LICENSE`](LICENSE)). For the art, see the disclosure above.
