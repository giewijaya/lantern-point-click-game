// The Lantern Keeper — boot and frame loop.
// Reads ?shot= and ?seed=, builds the world, then paints every frame
// with requestAnimationFrame. For a staged shot it paints twice and
// sets window.__shotReady so the screenshot driver knows the scene
// has settled.
'use strict';

(function boot() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed')) || 1;
  const shot = params.get('shot') || '';

  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const world = createWorld(seed);
  // Exposed for debugging and automated play-tests; the game itself
  // never reads it back from the window.
  window.__world = world;
  world.say('', world.hint);
  LanternInput.attach(canvas, world);
  // Any script error is worth knowing about in the console, and a
  // staged shot should never hang waiting on a broken frame.
  window.addEventListener('error', (event) => {
    console.error('lantern error: ' + event.message);
    if (shot) window.__shotReady = true;
  });

  if (shot) LanternShots.apply(world, shot);

  let frames = 0;
  function frame(now) {
    world.time = now || 0;
    LanternRender.render(ctx, world);
    frames++;
    if (shot && frames >= 2) {
      window.__shotReady = true;
      return;
    }
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
})();
