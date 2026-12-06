// The Lantern Keeper — shared constants for the whole game.
// One place for sizes, colours and the puzzle's stage names so every
// module agrees on what the scene looks like.
'use strict';

const LK = {
  width: 1280,
  height: 720,
  // Inventory strip along the bottom of the canvas.
  strip: { x: 0, y: 640, w: 1280, h: 80 },
  // Dialogue box that sits above the inventory strip.
  dialogue: { x: 40, y: 528, w: 1200, h: 100 },
  // Hotspot hit-boxes, in canvas pixels.
  hotspots: {
    lantern: { x: 905, y: 88, w: 150, h: 150, label: 'Brass lantern' },
    chest: { x: 118, y: 430, w: 190, h: 118, label: 'Locked sea-chest' },
    chart: { x: 505, y: 320, w: 100, h: 110, label: 'Tide chart' },
    keeper: { x: 690, y: 330, w: 120, h: 230, label: 'Old Maren, the keeper' },
  },
  // Puzzle stages, in the order the player walks them.
  stages: ['arrive', 'chestOpen', 'lensClean', 'lanternLit', 'won'],
  // Score rules: start high, lose a little for every wrong try and
  // every slow minute; the win panel turns the total into stars.
  // The floor keeps a slow, careful playthrough from scoring nothing.
  score: { start: 1000, wrongTry: 25, perSecond: 2, floor: 100 },
  stars: { three: 900, two: 700 },
  bestKey: 'lanternKeeperBest',
};
