---
inclusion: always
---
# Director decisions, Dec 2, 2026 (approved, supersedes earlier open questions)

## A. Start flow (new)
1. Title screen = logo + drifting wisps + one Start button. Nothing else on it (move the Rhythm Ride / Town / Touch / Debug pills to the menu or settings).
2. Start fades into the ~20 s tutorial (assets/tutorial/tutorial-20s.mp4), which fades into a much better menu.
3. Use the art we already have: logo and wisps in assets/temp/*.zip (logo/spirit-town-logo.png) and assets/track-world/ghost-wisp.png. The logo and wisps are small and rough, so cleaner larger versions are being made in ElevenLabs. They will arrive in assets/ui/ with the same names. Use the current ones until then.
4. Menu: no CSS pill buttons. Use art buttons (blank plate + text drawn by the game, normal/hover/pressed). Plates arrive in assets/ui/. Until then use button-start.png as the plate. Menu background: assets/station/station-all-lit.png.

## B. MVP ride (unchanged from the earlier note, numbered here)
1 lantern choice (amber, teal, pink, violet, or none = plain starter ride). 2 all items always grabbable; chosen colour brighter and more numerous, others dimmer and fewer; none = all four colours, evenly, fewer in total. 3 fewer gems and keys, config values. 4 ride about 90 s, mostly cave, short open stretch. 5 per-prop scale setting for roadside lanterns and trees. 6 ending: the station lights up using assets/station/ (off, building lit, all lit; more lanterns collected = more light); save what the player collected per colour. No shop, home, story or passenger for the MVP. 7 check the ~1 s stall at the cave exit; the new tunnel may have already fixed it.
Priority if time runs short: 1 to 4, then 5 and 7, then 6, then side view.

## C. Balance Board help screen (new, please design it)
Please tell the Director how a player connects a Wii Balance Board to this game and how to use it, then build a help screen from your answer. Questions for you:
- What exact steps pair the board (Bluetooth pairing, browser, which button to press, what the connect button does)?
- Which browsers and operating systems work?
- What happens when no board is found, and how can the player tell it is connected?
- How do you use it two ways: sitting on the board directly, or using your feet on it seated?
Write the screen as short steps. Cat Girl presents it: a picture of Cat Girl sitting on the board, and cat paws (no body) for the individual foot steps. Art is being made and will arrive in assets/characters/. Keyboard and touch stay the default for judges with no board.

## D. Rhythm Ride tutorial (new)
Honey Bunny (assets in the characters zip) explains the Rhythm Ride in a short screen before the first song: floorboards come toward you, press that lane as the board reaches the glowing line, gem or lantern for each catch, rare star for every 10 in a row. Please confirm the controls are the same as the cart ride (lanes and grab) and write the text from what the code really does.

## E. Rhythm Ride hallway (waiting on art)
Plan from your last reply stands: remove the bob, tiny sway at most, window starts small and far, song ends on a window close-up. New hallway images are being made from assets/rhythm-ride/hallway.png.

## Art notes
New art in assets/station, assets/side-view, assets/lamps. Station and side-view pieces were made by ChatGPT. Logo, wisps, button plates, lamp cut-outs, Cat Girl board images and the hallway pair are being made by Claude with ElevenLabs. Tell the Director if you need something that is not on this list.
