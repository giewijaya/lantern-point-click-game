# lantern-point-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/giewijaya/lantern-point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/giewijaya/lantern-point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Lantern Keeper — a point-and-click tale from Grey Gull Point. The ship
Wren is out in the fog and the lighthouse lamp is dark. Help old Maren, the
keeper, light the way home: unlock her sea-chest with the brass key, find
the lens cloth, wipe the salt-fogged lantern lens clean, fill the lamp with
oil and light it — then watch the Wren sail home under the beam.
Score starts at 1000 and falls with wrong tries and slow minutes; the
win panel turns it into stars, and the best score is kept in
localStorage.

Vanilla JavaScript + Canvas, painted scene, seeded RNG, synthesised
WebAudio sounds — no libraries, no network, everything in plain files.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — click the hotspots (brass lantern, locked
sea-chest, tide chart, and Maren herself). Pick up an inventory object by
clicking it, then click something to use it on. H shows a hint, M mutes,
Esc puts an item away.

## Screenshots

Four staged shots live in `screenshots/`, taken from the game's own code in
a browser with `?shot=start|explore|puzzle|end&seed=1`: the title over the
dusk harbour, Maren's greeting with the hotspots glowing, the puzzle
mid-solve with the lens cloth in hand, and the win panel as the Wren
comes home.

## Build the hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
