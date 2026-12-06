// The Lantern Keeper — mouse and keyboard input.
// Tracks the pointer in canvas pixels, works out which hotspot (if
// any) sits under it, and hands clicks to the world. The cursor
// changes to tell the player what will answer back.
'use strict';

const LanternInput = (function () {
  const state = { x: -1, y: -1, hover: null, down: false };

  function canvasPoint(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function inside(box, x, y) {
    return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
  }

  function attach(canvas, world) {
    canvas.addEventListener('mousemove', (event) => {
      const p = canvasPoint(canvas, event);
      state.x = p.x;
      state.y = p.y;
      state.hover = world.hotspotAt(p.x, p.y);
      canvas.style.cursor = state.hover ? 'pointer' : 'default';
    });
    canvas.addEventListener('mouseleave', () => {
      state.x = -1;
      state.y = -1;
      state.hover = null;
      canvas.style.cursor = 'default';
    });
    canvas.addEventListener('mousedown', () => { state.down = true; });
    // Touch taps count as clicks too, so the game plays on a trackpad
    // tap or a touchscreen the same way it does with a mouse.
    canvas.addEventListener('touchstart', (event) => {
      const touch = event.touches[0];
      if (!touch) return;
      const p = canvasPoint(canvas, touch);
      state.x = p.x;
      state.y = p.y;
      world.clickAt(p.x, p.y);
      event.preventDefault();
    }, { passive: false });
    canvas.addEventListener('mouseup', (event) => {
      state.down = false;
      const p = canvasPoint(canvas, event);
      world.clickAt(p.x, p.y);
    });
    window.addEventListener('keydown', (event) => {
      if (event.key === 'm' || event.key === 'M') {
        const muted = LanternAudio.toggleMute();
        world.say(muted ? 'The room goes quiet. (M to unmute)' : 'Sound is back on.');
      } else if (event.key === 'h' || event.key === 'H') {
        world.showHint();
      } else if (event.key === 'Escape') {
        world.clearSelection();
      }
    });
  }

  return { state, attach, inside };
})();
