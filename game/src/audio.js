// The Lantern Keeper — synthesised sounds, no audio files.
// Every effect is a short WebAudio oscillator or noise burst, built
// lazily on the first click so the page never needs a user gesture
// before it can draw.
'use strict';

const LanternAudio = (function () {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + (when || 0);
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, gain) {
    const ac = ensure();
    if (!ac || muted) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const amp = ac.createGain();
    amp.gain.value = gain || 0.1;
    src.connect(amp);
    amp.connect(ac.destination);
    src.start();
  }

  return {
    unlock() { ensure(); },
    click() { tone(660, 0.07, 'triangle', 0.08); },
    pickup() { tone(880, 0.12, 'sine', 0.12); tone(1320, 0.16, 'sine', 0.1, 0.07); },
    locked() { tone(180, 0.14, 'square', 0.06); tone(140, 0.18, 'square', 0.05, 0.08); },
    unlockChest() { noiseBurst(0.12, 0.14); tone(320, 0.2, 'triangle', 0.1, 0.05); tone(480, 0.25, 'triangle', 0.1, 0.12); },
    clean() { noiseBurst(0.3, 0.06); tone(980, 0.1, 'sine', 0.07, 0.1); },
    light() { tone(523, 0.3, 'sine', 0.12); tone(659, 0.3, 'sine', 0.12, 0.12); tone(784, 0.5, 'sine', 0.12, 0.24); },
    win() {
      const notes = [523, 659, 784, 1047, 1319];
      notes.forEach((f, i) => tone(f, 0.4, 'sine', 0.12, i * 0.14));
    },
    // A low foghorn for the moment the ship appears on the horizon.
    foghorn() { tone(110, 1.1, 'sawtooth', 0.05); tone(165, 1.1, 'sawtooth', 0.04, 0.05); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
  };
})();
