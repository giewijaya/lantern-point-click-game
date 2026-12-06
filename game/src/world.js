// The Lantern Keeper — the world: state, dialogue and the puzzle chain.
// Maren keeps the lighthouse on Grey Gull Point. A ship is coming in
// through the fog, and the lamp is dark. The player walks this chain:
//   brass key -> locked sea-chest -> lens cloth -> clean the lantern
//   lens -> oil flask -> light the lantern -> the ship comes home.
// Maren remembers what the player has done and her lines change.
'use strict';

function createWorld(seed) {
  const rng = makeRng(seed || 1);
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({ x: rng() * LK.width, y: rng() * 300, r: 0.6 + rng() * 1.4, tw: rng() * Math.PI * 2 });
  }
  const waves = [];
  for (let i = 0; i < 7; i++) {
    waves.push({ y: 470 + i * 26, amp: 4 + rng() * 5, speed: 0.4 + rng() * 0.7, phase: rng() * Math.PI * 2 });
  }
  const gulls = [];
  for (let i = 0; i < 4; i++) {
    gulls.push({ x: 120 + rng() * 900, y: 60 + rng() * 110, s: 0.6 + rng() * 0.7, flap: rng() * Math.PI * 2 });
  }

  const world = {
    seed: seed || 1,
    rng, stars, waves, gulls,
    time: 0,
    stage: 'arrive', // one of LK.stages
    started: false,
    won: false,
    wrongTries: 0,
    startedAt: Date.now(),
    elapsed: 0,
    score: LK.score.start,
    starCount: 0, // win rating (1-3); world.stars is the sky's star array
    best: 0,
    selected: null, // inventory id currently in hand, or null
    dialogue: '',
    speaker: '',
    hint: 'Click around the cottage — the lantern, the chest, the chart, and Maren herself all answer.',
    inventory: [
      { id: 'key', name: 'Brass key', desc: 'Heavy, warm from Maren\u2019s pocket.', got: true },
      { id: 'oil', name: 'Oil flask', desc: 'Lamp oil, half full. Smells of the sea.', got: true },
      { id: 'cloth', name: 'Lens cloth', desc: 'Soft as a sailmaker\u2019s rag.', got: false },
    ],
    beamAngle: -0.5,
    beamSweep: 0,
    shipX: 1180,
    showTitle: true,
  };

  try {
    world.best = Number(window.localStorage.getItem(LK.bestKey)) || 0;
  } catch (e) { world.best = 0; }

  function item(id) {
    return world.inventory.find((it) => it.id === id);
  }

  function stageIndex() { return LK.stages.indexOf(world.stage); }

  function say(speaker, line) {
    world.speaker = speaker;
    world.dialogue = line;
  }

  function scoreNow() {
    if (world.won) return world.score; // the score freezes at the win
    const secs = Math.floor((Date.now() - world.startedAt) / 1000);
    world.elapsed = secs;
    const s = LK.score.start - world.wrongTries * LK.score.wrongTry - secs * LK.score.perSecond;
    world.score = Math.max(LK.score.floor, s);
    return world.score;
  }

  function wrong(line) {
    world.wrongTries += 1;
    LanternAudio.locked();
    say('Maren', line);
  }

  function advance(stage) {
    world.stage = stage;
    scoreNow();
  }

  function clickLantern() {
    if (world.stage === 'lanternLit' || world.stage === 'won') {
      LanternAudio.click();
      say('Maren', 'There she burns, steady as a heartbeat. The ship will see her for miles.');
      return;
    }
    if (world.stage === 'lensClean') {
      if (world.selected === 'oil') {
        world.selected = null;
        LanternAudio.light();
        advance('lanternLit');
        say('Maren', 'Oil in, wick trimmed — and LIGHT! Hold on, little ship. We are coming to you.');
        world.beamSweep = 0;
        setTimeout(() => winGame(), 1600);
        return;
      }
      LanternAudio.click();
      say('Maren', 'The lens is clean as glass now. She only wants oil — pick up the flask and touch the lantern.');
      return;
    }
    if (world.selected === 'cloth') {
      world.selected = null;
      LanternAudio.clean();
      advance('lensClean');
      say('Maren', 'Salt-fog wiped away, stroke by stroke. The glass is clear — now she needs oil to burn.');
      return;
    }
    LanternAudio.click();
    say('Maren', 'The lens is fogged with salt. No light gets through that. Something soft could clean it — if we had a cloth.');
  }

  function clickChest() {
    if (world.stage === 'arrive') {
      if (world.selected === 'key') {
        world.selected = null;
        item('cloth').got = true;
        LanternAudio.unlockChest();
        advance('chestOpen');
        say('Maren', 'Click — the old chest sighs open. Inside, folded neat: my lens cloth. Take it, it is yours now.');
        return;
      }
      wrong('Locked fast, and the keyhole is shaped like a brass key. I wonder where one might be… (It is in your pocket — click it first.)');
      return;
    }
    LanternAudio.click();
    say('Maren', 'The chest stands open, empty but for the smell of cedar and old rope.');
  }

  function clickChart() {
    LanternAudio.click();
    const lines = {
      arrive: 'The tide chart says the fog rolls in at dusk and the ship "Wren" makes harbour by midnight. We have hours — but the lamp must burn first.',
      chestOpen: 'High tide at nine bells. The "Wren" will be at the rocks by then if she cannot see our light.',
      lensClean: 'The chart is marked in Maren\u2019s hand: "Light before the fog thickens, or the Wren is lost."',
      lanternLit: 'The chart, the lamp, the sea — everything is in its place. Look: a sail on the horizon!',
      won: 'The "Wren" is home. Maren folds the chart away and smiles.',
    };
    say('Maren', lines[world.stage] || lines.arrive);
  }

  function clickKeeper() {
    LanternAudio.click();
    const lines = {
      arrive: '\u201CAh, a visitor! I am Maren, keeper of this light. The "Wren" is out in the fog and my lantern is dark. Will you help an old keeper?\u201D',
      chestOpen: '\u201CYou found my cloth! You have a keeper\u2019s hands, I can tell. Now — the lantern lens is fogged with salt. Wipe it clean.\u201D',
      lensClean: '\u201CClean as a new morning! One thing left: the lamp is dry. The oil flask is in your pocket — choose it, then touch the lantern.\u201D',
      lanternLit: '\u201CLook at her burn! There — do you see it? A sail, coming home through the fog.\u201D',
      won: '\u201CThe "Wren" is safe in harbour because of you. You will always have a light here, friend.\u201D',
    };
    say('Maren', lines[world.stage] || lines.arrive);
  }

  function clickInventorySlot(x, y) {
    const strip = LK.strip;
    const slots = world.inventory.filter((it) => it.got);
    const slotW = 150;
    const startX = 180; // must match drawInventory in render.js
    for (let i = 0; i < slots.length; i++) {
      const sx = startX + i * (slotW + 12);
      if (x >= sx && x <= sx + slotW && y >= strip.y + 10 && y <= strip.y + 70) {
        const it = slots[i];
        if (world.selected === it.id) {
          world.selected = null;
          say('', 'You put the ' + it.name.toLowerCase() + ' away.');
        } else {
          world.selected = it.id;
          LanternAudio.pickup();
          say('', it.name + ' in hand. ' + it.desc + ' Click something to use it on.');
        }
        return true;
      }
    }
    return false;
  }

  function winGame() {
    if (world.won) return;
    world.won = true;
    world.stage = 'won';
    scoreNow();
    LanternAudio.win();
    LanternAudio.foghorn();
    const s = world.score;
    const starCount = s >= LK.stars.three ? 3 : s >= LK.stars.two ? 2 : 1;
    world.starCount = starCount;
    if (s > world.best) {
      world.best = s;
      try { window.localStorage.setItem(LK.bestKey, String(s)); } catch (e) {}
    }
    say('Maren', '\u201CThe "Wren" is home!\u201D The ship slides into harbour under the lantern\u2019s beam. Score ' + s + ' — ' + starCount + (starCount === 1 ? ' star' : ' stars') + '.');
  }

  function hotspotAt(x, y) {
    if (world.showTitle) return null;
    for (const key of Object.keys(LK.hotspots)) {
      const box = LK.hotspots[key];
      if (LanternInput.inside(box, x, y)) return key;
    }
    return null;
  }

  function clickAt(x, y) {
    LanternAudio.unlock();
    if (world.showTitle) {
      world.showTitle = false;
      world.started = true;
      world.startedAt = Date.now();
      LanternAudio.pickup();
      say('Maren', '\u201CAh, a visitor! I am Maren, keeper of this light. The "Wren" is out in the fog and my lantern is dark. Will you help an old keeper?\u201D');
      return;
    }
    if (world.won) {
      if (x >= 490 && x <= 790 && y >= 560 && y <= 610) {
        resetWorld();
      }
      return;
    }
    if (y >= LK.strip.y) {
      if (!clickInventorySlot(x, y)) world.clearSelection();
      return;
    }
    const hit = hotspotAt(x, y);
    if (!hit) {
      world.clearSelection();
      return;
    }
    if (hit === 'lantern') clickLantern();
    else if (hit === 'chest') clickChest();
    else if (hit === 'chart') clickChart();
    else if (hit === 'keeper') clickKeeper();
  }

  function resetWorld() {
    world.stage = 'arrive';
    world.won = false;
    world.wrongTries = 0;
    world.startedAt = Date.now();
    world.elapsed = 0;
    world.score = LK.score.start;
    world.selected = null;
    world.shipX = 1180;
    world.beamSweep = 0;
    item('cloth').got = false;
    say('Maren', '\u201CAnother night, another ship? The lamp is dark again — but now you know the way.\u201D');
  }

  function showHint() {
    const hints = {
      arrive: 'Hint: the brass key in your inventory fits the locked sea-chest. Click the key, then the chest.',
      chestOpen: 'Hint: the lens cloth is in your inventory now. Click it, then click the brass lantern.',
      lensClean: 'Hint: the lantern needs oil. Click the oil flask, then click the brass lantern.',
      lanternLit: 'Hint: just watch the horizon — the ship is coming home.',
      won: 'Hint: click "Light it again" to play once more.',
    };
    say('Hint', hints[world.stage] || hints.arrive);
  }

  world.item = item;
  world.say = say;
  world.scoreNow = scoreNow;
  world.hotspotAt = hotspotAt;
  world.clickAt = clickAt;
  world.showHint = showHint;
  world.clearSelection = function () { world.selected = null; };
  world.stageIndex = stageIndex;
  return world;
}
