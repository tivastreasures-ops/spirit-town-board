# Rhythm Ride floor tiles (optional, not decided)

Answers items 6 of docs/ART_REQUEST_CHATGPT.md. Top-down wooden floorboards, 512 x 512, transparent PNG, four colours each in two states:

- `tiles/tile-<colour>-dim.png`: resting lane
- `tiles/tile-<colour>-lit.png`: stepped on

Colours: amber, teal, pink, violet.

How they were made: ChatGPT drew the first set (purple wood with coloured glow only). The lit tiles were then recoloured so the wood itself carries the colour (ElevenLabs image edit, then trimmed to 512 x 512). Violet was hue-shifted slightly from blue toward violet. The dim tiles are the lit tile darkened to about half brightness, so each pair matches exactly.

Known quirks: plank counts and joints differ a little between colours (amber 8, teal 7, pink 6, violet 7 with staggered joints). The dim pink looks dusty. The haunted hallway (item 7) is not in yet.
