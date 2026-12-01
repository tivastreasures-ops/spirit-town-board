# Build 03 — Design, part B1 only: Input Lab (gamepad test page)

**Status:** approved by Kiro on Nov 30, 2026, under the Director's standing instruction ("Kiro may approve its own specs and tasks for … the gamepad test page"). **B2–B6** (board adapter, calibration and the rest) are **not** approved: they wait for the B1 gate and the Director.

## What it is

A separate page, `input-lab.html`, plus `src/ui/input-lab.js`. It doesn't load the game, so it can't break the ride.
- It shows every gamepad the browser can see, using only the standard Gamepad API: name, mapping, each axis as a live bar from −1 to +1, each button with its pressed state and value, and **updates per second** (counted from the gamepad's own timestamp).
- **Save a 10-second sample** downloads a JSON file of every reading. Sit still for a few seconds, then lean forward, back, left and right. The file shows the real ranges and noise, which calibration (B3) will need.
- It installs nothing, and needs no permission prompt, pairing or system change. The browser only shows gamepads after a button on one is pressed, or the device is moved. The page says so.

## Gate (B1.3)

- **Pass:** the board shows up while the jfedor2 transmitter is running, and at least one axis follows leaning.
- **Fail:** no gamepad appears, or it appears but nothing moves. Kiro reports, and the other paths (WebHID, ESP32, Raspberry Pi) each need the Director's approval.

## Not in B1

No game changes, no new adapter, and the three input files stay untouched.
