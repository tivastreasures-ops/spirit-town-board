# Build 03 — Tasks (B1 only)

**Status:** B1 approved by Kiro on Nov 30, 2026, under the Director's standing instruction. B2–B6 are not approved.

- [x] **B1.1** `input-lab.html` + `src/ui/input-lab.js`: live gamepads, axes, buttons, updates/s, and a 10-second JSON sample. *Check:* syntax check passes; page screenshot (no gamepad, headless).
- [x] **B1.2** **Director, hardware:** ran the transmitter with Input Lab. No gamepad appeared: the transmitter needs a separate Pico receiver. *(Dec 1)*
- [x] **B1.3** **Gate:** gamepad path failed; WebHID path approved by the Director and passed with `board-lab.html` (first recording, Dec 1, 20:28). B2–B6 design written (DRAFT).
- [x] **B1.4** **Director, hardware:** third Board Lab recording (Dec 1, 20:38), transmitter off, prompts followed. All four directions correct, not mirrored; numbers set in the design.

## B2–B6 (DRAFT, not approved)

- [ ] **B2.1** Move `src/ui/wii-board.js` to `src/input/wii-board.js`; Board Lab loads it from there. *Check:* tests and Board Lab still work.
- [ ] **B2.2** `boardMapper` (pure): on-board threshold, centre, dead zone, speed curve and smoothing, lane step with re-arm, `flipX`. *Check:* tests with made-up streams; replay of both recordings gives left, right, faster and slower in the right order.
- [ ] **B2.3** `src/input/board.js` adapter: live connection, `getDevices()` reconnect, `{speed, lane, grab, active}`. Front button = grab. *Check:* tests with a fake device.
- [ ] **B2.4** `autoGrab` in `ride.js`, on only while the board is active. *Check:* tests: collects in lane without a grab press; keyboard-only rides unchanged.
- [ ] **B2.5** Title screen: Connect Balance Board (WebHID only), the "use the web link" note on file://, close-the-transmitter note.
- [ ] **B3.1** Sit-comfortably centring (3 s), saved safely; Re-centre button. *Check:* tests for saving and blocked storage.
- [ ] **B4.1** Disconnect and stalled-readings handling, with the short note. *Check:* tests: ride keeps going, keys still work.
- [ ] **B5.1** Debug readout rows for the board.
- [ ] **B6.1** **Director:** recorded seated ride with the debug readout on. Then, and only then, update the README and write-up.
