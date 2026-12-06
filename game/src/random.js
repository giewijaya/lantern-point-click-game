// The Lantern Keeper — a tiny seeded random source.
// The scene's stars, waves and gulls are drawn from this so a staged
// screenshot with ?seed=1 always paints the same sky and sea.
'use strict';

function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Pick a stable integer in [min, max] from a random source.
function pickInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// Pick one element of an array, deterministically from the same source.
function pickOne(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
