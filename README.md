[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/hlm428/lighthouse-keeper-last-night/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/hlm428/lighthouse-keeper-last-night/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Lighthouse Keeper's Last Night

A complete point & click game for the [make.fun bounty "Make the best point and click game"](https://make.fun/bounty/best-point-and-click-game-20261206-2000). You are Mara, keeper of a lighthouse on its last night. The fog is thick, a ship is headed for the rocks, and the lamp — wick dry, lens missing — will not light itself.

## Rules

- **One room, three hotspots:** the brass telescope, the locked sea chest, and the great lamp. Each one answers back, and Mara remembers what you already did — the same click later in the night gets a different line.
- **The puzzle chain follows the story:** look through the telescope to find the ship, open the chest with the brass key, take the spare lens, oil the dry wick, fit the lens, and light the lamp. Use the wrong item in the wrong place and Mara tells you why, without punishment.
- **Inventory:** you start with a brass key and an oil can. The spare lens joins them once the chest is open. Click an item to take it in hand, then click where it belongs.
- **Finish:** light the lamp and the beam finds the ship — she turns, and the night is done. The ending reports your time and clicks.

## Controls

- **Mouse** — click a glowing hotspot to use it; click an inventory item to take it in hand
- **Tab / arrow keys** — choose a hotspot; **Enter / Space** — use it
- **1 / 2 / 3** — take an inventory item in hand
- **M** — mute · **R** — start the night over

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open http://localhost:8080). No build step, no network requests, no libraries — plain Canvas 2D, hand-painted procedural art and synthesised WebAudio sound (waves, gears, a match strike), all in `game/`. Screenshots are staged with `?shot=cover|telescope|chest|ending`.

## Files

- `game/index.html` + `game/src/` — the game: `config.js` (palette, hotspots, puzzle chain, Mara's lines), `random.js` (seeded RNG), `audio.js` (synth sound), `art.js` (the painted lamp room, Mara, the beam), `state.js` (the puzzle chain, inventory, Mara's memory), `input.js` (mouse + keyboard), `render.js` (dialogue bar, inventory strip, telescope view, title and ending screens), `shots.js` (screenshot staging), `main.js` (loop and wiring)
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — four real renders of the game: cover (the lamp room, Mara, all three hotspots, two items), telescope view (the ship in the fog), the chest open (the lens found), the ending (the beam, the ship turning)

Built for the make.fun bounty — [play the bounty on make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000?ref=400yns85).
