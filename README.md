# Lantern Vale Courier

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/indrairawan4503-cmd/best-open-world-game-20261224-0000-entry/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/indrairawan4503-cmd/best-open-world-game-20261224-0000-entry/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An original open-world courier game in a painted valley. You are the vale's
parcel courier: cross a world far bigger than the screen — river, pine
forest, mountain pass, mirror lake, three villages, a striped lighthouse, an
old windmill and a stone arch — on foot or in your little delivery cart.

## How to play

Open `game/index.html` in a desktop browser (works fully offline).

- **WASD / arrow keys** — walk (or steer the cart: W drive, A/D steer, S brake)
- **Shift** — sprint on foot / hurry in the cart
- **E** — get in or out of the delivery cart
- **M** — full map of the vale with the parcel route
- **Mouse click** — set a waypoint (click the minimap too)
- **Mouse wheel** — camera zoom
- **R** — return to Emberford if you get stuck

## The job

Deliver six parcels across the vale, following the dashed golden route:
Emberford → Willowmere → Lantern Lighthouse → Old Windmill → Stone Arch →
Mirror Lake Shrine → Pinewatch. The route is only a suggestion — choose your
own crossing: the **stone bridge** (safe, cart-friendly), the **south ford**
(short, slow, wet) or the **Gale Mountain Pass** (shortest, steep). Roads
make the cart fast; deep water stops it; meadows and forest slow it down, so
route choice really matters.

Along the way, light the **12 vale lanterns** hidden off-road and discover
all **8 named landmarks**. The minimap and full map match the world — same
river, lake, roads and mountain wall.

## Structure

Plain static files, no libraries, no network. `game/src/` is split one job
per file: `world-data.js` (vale, landmarks, quests), `terrain.js` (painted
world + ground speeds), `character.js` (courier), `vehicle.js` (cart),
`quests.js` (deliveries + discovery), `route.js` (dashed route + beacon),
`camera.js`, `render-world.js` (landmark structures), `minimap.js` (maps +
compass), `hud.js`, `input.js`, `audio.js`, `main.js` (game loop).

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the
vendored make.fun library in `vendor/`.

MIT licensed — see `LICENSE`.
