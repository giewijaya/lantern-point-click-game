// The Lantern Keeper — the painted scene.
// Everything is drawn on one canvas with plain shapes and gradients:
// a dusk sky, the sea, the lighthouse, Maren's cottage, the keeper,
// and the ship that comes home when the lamp is lit. No images.
'use strict';

const LanternRender = (function () {
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawSky(ctx, world) {
    const g = ctx.createLinearGradient(0, 0, 0, 470);
    g.addColorStop(0, '#1b2340');
    g.addColorStop(0.45, '#4a3a63');
    g.addColorStop(0.8, '#b45a4a');
    g.addColorStop(1, '#e08a52');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, LK.width, 470);
    // Stars, twinkling gently.
    for (const s of world.stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(world.time * 0.001 + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff8e0';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A low dusk moon.
    ctx.fillStyle = '#f7ead0';
    ctx.beginPath();
    ctx.arc(180, 110, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d3a8';
    ctx.beginPath();
    ctx.arc(168, 100, 9, 0, Math.PI * 2);
    ctx.arc(192, 122, 6, 0, Math.PI * 2);
    ctx.fill();
    // Gulls crossing the dusk.
    ctx.strokeStyle = '#2a2438';
    ctx.lineWidth = 2;
    for (const gu of world.gulls) {
      const gx = ((gu.x + world.time * 0.02 * gu.s) % 1400) - 60;
      const flap = Math.sin(world.time * 0.006 + gu.flap) * 5;
      ctx.beginPath();
      ctx.moveTo(gx - 10, gu.y);
      ctx.quadraticCurveTo(gx - 4, gu.y - 6 - flap, gx, gu.y);
      ctx.quadraticCurveTo(gx + 4, gu.y - 6 - flap, gx + 10, gu.y);
      ctx.stroke();
    }
  }

  function drawSea(ctx, world) {
    const g = ctx.createLinearGradient(0, 460, 0, 640);
    g.addColorStop(0, '#31456b');
    g.addColorStop(1, '#1d2c4a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 460, LK.width, 180);
    // Low fog drifting over the water — the reason the Wren needs us.
    ctx.fillStyle = 'rgba(210, 220, 235, 0.10)';
    for (let i = 0; i < 5; i++) {
      const fx = ((i * 260 + world.time * 0.01) % 1500) - 110;
      ctx.beginPath();
      ctx.ellipse(fx, 480 + i * 24, 150, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Moon path shimmering on the water.
    ctx.fillStyle = 'rgba(247, 234, 208, 0.20)';
    for (let i = 0; i < 12; i++) {
      const w = 60 + i * 12;
      ctx.fillRect(180 - w / 2, 468 + i * 14, w, 4);
    }
    // Rolling waves.
    ctx.strokeStyle = 'rgba(220, 235, 255, 0.35)';
    ctx.lineWidth = 2;
    for (const wv of world.waves) {
      ctx.beginPath();
      for (let x = 0; x <= LK.width; x += 16) {
        const y = wv.y + Math.sin(x * 0.02 + world.time * 0.001 * wv.speed + wv.phase) * wv.amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // Rocks at the shore.
    ctx.fillStyle = '#232a3d';
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.lineTo(0, 560);
    ctx.quadraticCurveTo(90, 520, 180, 560);
    ctx.quadraticCurveTo(260, 600, 330, 640);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2e3852';
    ctx.beginPath();
    ctx.moveTo(1120, 640);
    ctx.lineTo(1120, 580);
    ctx.quadraticCurveTo(1200, 545, 1280, 585);
    ctx.lineTo(1280, 640);
    ctx.closePath();
    ctx.fill();
  }

  function drawLighthouse(ctx, world) {
    // Cliff under the tower.
    ctx.fillStyle = '#3a3348';
    ctx.beginPath();
    ctx.moveTo(880, 640);
    ctx.lineTo(900, 470);
    ctx.lineTo(1080, 470);
    ctx.lineTo(1100, 640);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a4258';
    ctx.beginPath();
    ctx.moveTo(900, 470);
    ctx.lineTo(940, 470);
    ctx.lineTo(920, 640);
    ctx.lineTo(880, 640);
    ctx.closePath();
    ctx.fill();
    // Tower, red and cream bands.
    const bands = ['#c94f3d', '#f2e3c8', '#c94f3d', '#f2e3c8', '#c94f3d'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = bands[i];
      const y = 470 - (i + 1) * 62;
      const wTop = 64 - i * 3;
      const wBot = 67 - i * 3;
      const xTop = 980 - wTop / 2;
      const xBot = 980 - wBot / 2;
      ctx.beginPath();
      ctx.moveTo(xBot, y + 62);
      ctx.lineTo(xTop, y);
      ctx.lineTo(xTop + wTop, y);
      ctx.lineTo(xBot + wBot, y + 62);
      ctx.closePath();
      ctx.fill();
    }
    // Gallery railing.
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(930, 152, 100, 8);
    for (let x = 934; x < 1026; x += 12) ctx.fillRect(x, 138, 3, 16);
    // Lamp room: the brass lantern itself.
    const lit = world.stage === 'lanternLit' || world.stage === 'won';
    const clean = world.stage === 'lensClean' || lit;
    ctx.fillStyle = '#2a2438';
    ctx.beginPath();
    ctx.moveTo(935, 140);
    ctx.lineTo(980, 92);
    ctx.lineTo(1025, 140);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6a2f';
    ctx.fillRect(946, 96, 68, 46);
    ctx.fillStyle = lit ? '#ffe9a3' : clean ? '#cfe0e8' : '#7d7466';
    ctx.fillRect(952, 102, 56, 34);
    if (lit) {
      ctx.fillStyle = 'rgba(255, 233, 163, 0.55)';
      ctx.beginPath();
      ctx.arc(980, 119, 34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#8a6a2f';
    ctx.fillRect(940, 92, 80, 6);
    // The beam, sweeping when the lamp burns.
    if (lit) {
      const ang = -0.45 + Math.sin(world.beamSweep) * 0.35;
      world.beamSweep += 0.008;
      ctx.save();
      ctx.translate(980, 119);
      ctx.rotate(ang);
      const bg = ctx.createLinearGradient(0, 0, -760, 0);
      bg.addColorStop(0, 'rgba(255, 236, 170, 0.5)');
      bg.addColorStop(1, 'rgba(255, 236, 170, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(-760, -70);
      ctx.lineTo(-760, 70);
      ctx.lineTo(0, 12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawCottage(ctx, world) {
    // Cottage body and roof.
    ctx.fillStyle = '#6b4a35';
    ctx.fillRect(500, 300, 300, 180);
    ctx.fillStyle = '#54382a';
    ctx.beginPath();
    ctx.moveTo(480, 300);
    ctx.lineTo(650, 210);
    ctx.lineTo(820, 300);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7d5a40';
    for (let x = 500; x < 800; x += 26) {
      ctx.fillRect(x, 300, 2, 180);
    }
    // Door, warm light spilling out.
    ctx.fillStyle = '#3a2a1e';
    ctx.fillRect(620, 380, 60, 100);
    ctx.fillStyle = '#ffcf7d';
    ctx.fillRect(626, 386, 48, 94);
    ctx.fillStyle = '#3a2a1e';
    ctx.beginPath();
    ctx.arc(668, 430, 3, 0, Math.PI * 2);
    ctx.fill();
    // Window with the sea beyond.
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(720, 340, 56, 56);
    ctx.fillStyle = '#9db8d6';
    ctx.fillRect(726, 346, 44, 44);
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(746, 346, 4, 44);
    ctx.fillRect(726, 366, 44, 4);
    // The tide chart on the cottage wall — a hotspot.
    ctx.fillStyle = '#f2e3c8';
    ctx.fillRect(505, 320, 100, 110);
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 3;
    ctx.strokeRect(505, 320, 100, 110);
    ctx.strokeStyle = '#3a5a7d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(512, 410);
    for (let x = 0; x <= 86; x += 8) {
      ctx.lineTo(512 + x, 396 - Math.sin(x * 0.12) * 10);
    }
    ctx.stroke();
    ctx.fillStyle = '#3a2a1e';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('TIDE CHART', 512, 340);
    ctx.font = '11px Georgia, serif';
    ctx.fillText('Wren —', 512, 358);
    ctx.fillText('midnight', 512, 372);
    // A potted geranium by the door.
    ctx.fillStyle = '#a34a3a';
    ctx.fillRect(700, 452, 26, 22);
    ctx.fillStyle = '#c94f3d';
    ctx.beginPath();
    ctx.arc(706, 446, 7, 0, Math.PI * 2);
    ctx.arc(720, 442, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawChest(ctx, world) {
    const open = world.stage !== 'arrive';
    ctx.save();
    ctx.translate(118, 430);
    // Chest body.
    ctx.fillStyle = '#5a3a22';
    roundRect(ctx, 0, 40, 190, 78, 8);
    ctx.fill();
    ctx.fillStyle = '#7d5a34';
    ctx.fillRect(0, 40, 190, 10);
    // Iron bands.
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(24, 40, 12, 78);
    ctx.fillRect(154, 40, 12, 78);
    // Lid.
    ctx.fillStyle = '#6b4a2c';
    ctx.beginPath();
    if (open) {
      ctx.moveTo(0, 44);
      ctx.lineTo(0, 8);
      ctx.lineTo(190, 8);
      ctx.lineTo(190, 44);
    } else {
      ctx.moveTo(0, 44);
      ctx.quadraticCurveTo(95, -6, 190, 44);
    }
    ctx.closePath();
    ctx.fill();
    if (open) {
      ctx.fillStyle = '#ffe9a3';
      ctx.beginPath();
      ctx.moveTo(10, 44);
      ctx.lineTo(180, 44);
      ctx.lineTo(160, 78);
      ctx.lineTo(30, 78);
      ctx.closePath();
      ctx.fill();
    }
    // Lock or open clasp.
    if (open) {
      ctx.fillStyle = '#d8b25a';
      ctx.fillRect(84, 52, 22, 16);
    } else {
      ctx.fillStyle = '#d8b25a';
      ctx.beginPath();
      ctx.arc(95, 58, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2a2438';
      ctx.beginPath();
      ctx.arc(95, 58, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawKeeper(ctx, world) {
    ctx.save();
    ctx.translate(690, 330);
    // Long coat.
    ctx.fillStyle = '#3d4a5a';
    ctx.beginPath();
    ctx.moveTo(40, 60);
    ctx.lineTo(80, 60);
    ctx.lineTo(92, 225);
    ctx.lineTo(28, 225);
    ctx.closePath();
    ctx.fill();
    // Coat trim and buttons.
    ctx.fillStyle = '#d8b25a';
    ctx.fillRect(58, 66, 4, 150);
    ctx.beginPath();
    ctx.arc(60, 90, 3, 0, Math.PI * 2);
    ctx.arc(60, 120, 3, 0, Math.PI * 2);
    ctx.arc(60, 150, 3, 0, Math.PI * 2);
    ctx.fill();
    // Arms: one raised, holding a small hand-lantern.
    ctx.strokeStyle = '#3d4a5a';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(44, 84);
    ctx.lineTo(18, 130);
    ctx.moveTo(76, 84);
    ctx.lineTo(104, 110);
    ctx.stroke();
    ctx.fillStyle = '#8a6a2f';
    ctx.fillRect(96, 96, 22, 26);
    ctx.fillStyle = '#ffe9a3';
    ctx.fillRect(100, 100, 14, 18);
    // Head and grey bun.
    ctx.fillStyle = '#e8b98d';
    ctx.beginPath();
    ctx.arc(60, 42, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8d2c4';
    ctx.beginPath();
    ctx.arc(60, 26, 21, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(60, 8, 9, 0, Math.PI * 2);
    ctx.fill();
    // Keeper's hat, wide-brimmed against the sea wind.
    ctx.fillStyle = '#2a2438';
    ctx.beginPath();
    ctx.ellipse(60, 24, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(44, 4, 32, 20);
    // Face: eyes and a kind smile.
    ctx.fillStyle = '#2a2438';
    ctx.beginPath();
    ctx.arc(52, 42, 2.5, 0, Math.PI * 2);
    ctx.arc(68, 42, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a2438';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(60, 48, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Boots.
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(38, 222, 18, 10);
    ctx.fillRect(64, 222, 18, 10);
    ctx.restore();
  }

  function drawShip(ctx, world) {
    if (world.stage !== 'lanternLit' && world.stage !== 'won') return;
    // The Wren sails in from the right as the beam sweeps.
    const target = world.stage === 'won' ? 350 : 900;
    if (world.shipX > target) world.shipX -= 1.2;
    const x = world.shipX;
    const y = 500;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#4a2e1e';
    ctx.beginPath();
    ctx.moveTo(-70, 0);
    ctx.lineTo(70, 0);
    ctx.lineTo(48, 26);
    ctx.lineTo(-48, 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2a2438';
    ctx.fillRect(-8, -78, 6, 78);
    ctx.fillStyle = '#f2e3c8';
    ctx.beginPath();
    ctx.moveTo(0, -74);
    ctx.quadraticCurveTo(48, -50, 44, -14);
    ctx.lineTo(0, -14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c94f3d';
    ctx.beginPath();
    ctx.moveTo(0, -74);
    ctx.lineTo(26, -64);
    ctx.lineTo(0, -54);
    ctx.closePath();
    ctx.fill();
    // Lantern light on the little ship.
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.arc(-52, -8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHotspotHints(ctx, world) {
    const hover = LanternInput.state.hover;
    const pulse = 0.5 + 0.5 * Math.sin(world.time * 0.004);
    for (const key of Object.keys(LK.hotspots)) {
      const box = LK.hotspots[key];
      const active = hover === key;
      ctx.save();
      ctx.globalAlpha = active ? 0.95 : 0.35 + pulse * 0.25;
      ctx.strokeStyle = active ? '#ffe9a3' : '#fff8e0';
      ctx.lineWidth = active ? 4 : 2;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, box.x - 6, box.y - 6, box.w + 12, box.h + 12, 14);
      ctx.stroke();
      ctx.setLineDash([]);
      if (active) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#101623';
        ctx.font = 'bold 15px Georgia, serif';
        const label = box.label;
        const tw = ctx.measureText(label).width;
        const lx = Math.max(8, Math.min(box.x + box.w / 2 - tw / 2 - 8, LK.width - tw - 16));
        const ly = Math.max(8, box.y - 34);
        roundRect(ctx, lx, ly, tw + 16, 26, 8);
        ctx.fill();
        ctx.fillStyle = '#ffe9a3';
        ctx.fillText(label, lx + 8, ly + 18);
      }
      ctx.restore();
    }
  }

  function drawDialogue(ctx, world) {
    const d = LK.dialogue;
    ctx.fillStyle = 'rgba(16, 22, 35, 0.88)';
    roundRect(ctx, d.x, d.y, d.w, d.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#d8b25a';
    ctx.lineWidth = 2;
    roundRect(ctx, d.x, d.y, d.w, d.h, 12);
    ctx.stroke();
    if (world.speaker) {
      ctx.fillStyle = '#d8b25a';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.fillText(world.speaker, d.x + 18, d.y + 24);
    }
    ctx.fillStyle = '#f2e3c8';
    ctx.font = '17px Georgia, serif';
    const text = world.dialogue || world.hint;
    const words = text.split(' ');
    let line = '';
    let y = d.y + (world.speaker ? 50 : 34);
    let lines = 0;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > d.w - 36 && line) {
        ctx.fillText(line, d.x + 18, y);
        line = w;
        y += 22;
        lines++;
        if (lines >= 2) break;
      } else {
        line = test;
      }
    }
    if (line && lines < 3) ctx.fillText(line, d.x + 18, y);
    // Hint reminder, bottom-right of the box.
    ctx.fillStyle = '#9aa5b8';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('H — hint   ·   M — mute   ·   Esc — put item away', d.x + d.w - 330, d.y + d.h - 10);
  }

  function drawInventory(ctx, world) {
    const s = LK.strip;
    ctx.fillStyle = '#1a2132';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = '#d8b25a';
    ctx.fillRect(s.x, s.y, s.w, 3);
    ctx.fillStyle = '#f2e3c8';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('INVENTORY', 40, s.y + 28);
    const slots = world.inventory.filter((it) => it.got);
    const slotW = 150;
    slots.forEach((it, i) => {
      const sx = 180 + i * (slotW + 12);
      const sy = s.y + 10;
      const selected = world.selected === it.id;
      ctx.fillStyle = selected ? '#3d2f14' : '#262f45';
      roundRect(ctx, sx, sy, slotW, 60, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#ffe9a3' : '#5a6a8a';
      ctx.lineWidth = selected ? 3 : 2;
      roundRect(ctx, sx, sy, slotW, 60, 8);
      ctx.stroke();
      drawItemIcon(ctx, it.id, sx + 12, sy + 12);
      ctx.fillStyle = '#f2e3c8';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText(it.name, sx + 46, sy + 26);
      ctx.fillStyle = '#9aa5b8';
      ctx.font = '12px Georgia, serif';
      ctx.fillText(selected ? 'in hand' : 'click to pick up', sx + 46, sy + 46);
    });
    // Score and best, right side.
    ctx.fillStyle = '#f2e3c8';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('Score ' + world.scoreNow(), 1080, s.y + 30);
    ctx.fillStyle = '#9aa5b8';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Best ' + (world.best || '—'), 1080, s.y + 52);
  }

  function drawItemIcon(ctx, id, x, y) {
    if (id === 'key') {
      ctx.strokeStyle = '#d8b25a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x + 10, y + 10, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 17, y + 14);
      ctx.lineTo(x + 30, y + 28);
      ctx.moveTo(x + 24, y + 22);
      ctx.lineTo(x + 28, y + 18);
      ctx.moveTo(x + 27, y + 25);
      ctx.lineTo(x + 31, y + 21);
      ctx.stroke();
    } else if (id === 'oil') {
      ctx.fillStyle = '#7d9ec4';
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 6);
      ctx.lineTo(x + 24, y + 6);
      ctx.lineTo(x + 28, y + 34);
      ctx.lineTo(x + 4, y + 34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d8b25a';
      ctx.fillRect(x + 12, y + 2, 8, 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fillRect(x + 10, y + 12, 4, 16);
    } else if (id === 'cloth') {
      ctx.fillStyle = '#e8e2d2';
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 8);
      ctx.quadraticCurveTo(x + 18, y + 2, x + 30, y + 10);
      ctx.quadraticCurveTo(x + 32, y + 24, x + 26, y + 32);
      ctx.quadraticCurveTo(x + 12, y + 34, x + 4, y + 26);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#b8a888';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 16);
      ctx.lineTo(x + 26, y + 16);
      ctx.moveTo(x + 8, y + 24);
      ctx.lineTo(x + 26, y + 24);
      ctx.stroke();
    }
  }

  function drawTitle(ctx, world) {
    ctx.fillStyle = 'rgba(10, 14, 26, 0.62)';
    ctx.fillRect(0, 0, LK.width, LK.height);
    ctx.fillStyle = '#f2e3c8';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Lantern Keeper', LK.width / 2, 250);
    ctx.fillStyle = '#d8b25a';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('A point-and-click tale from Grey Gull Point', LK.width / 2, 295);
    ctx.fillStyle = '#e8e2d2';
    ctx.font = '19px Georgia, serif';
    ctx.fillText('The ship Wren is out in the fog, and the lighthouse lamp is dark.', LK.width / 2, 360);
    ctx.fillText('Help old Maren light the way home.', LK.width / 2, 390);
    const pulse = 0.6 + 0.4 * Math.sin(world.time * 0.004);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffe9a3';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('— Click anywhere to begin —', LK.width / 2, 470);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  function drawWin(ctx, world) {
    ctx.fillStyle = 'rgba(10, 14, 26, 0.72)';
    ctx.fillRect(0, 0, LK.width, LK.height);
    const px = 390, py = 150, pw = 500, ph = 380;
    ctx.fillStyle = '#1a2132';
    roundRect(ctx, px, py, pw, ph, 16);
    ctx.fill();
    ctx.strokeStyle = '#d8b25a';
    ctx.lineWidth = 3;
    roundRect(ctx, px, py, pw, ph, 16);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a3';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText('The Wren is home!', LK.width / 2, py + 62);
    ctx.fillStyle = '#f2e3c8';
    ctx.font = '19px Georgia, serif';
    ctx.fillText('The ship slides into harbour under the lantern\u2019s beam.', LK.width / 2, py + 102);
    ctx.fillText('Maren waves from the cliff, and the fog lets go.', LK.width / 2, py + 130);
    // Stars. (starCount is the win rating; world.stars is the sky.)
    for (let i = 0; i < 3; i++) {
      const sx = LK.width / 2 - 70 + i * 70;
      const sy = py + 190;
      ctx.fillStyle = i < world.starCount ? '#ffe9a3' : '#3a4358';
      drawStar(ctx, sx, sy, 26);
    }
    ctx.fillStyle = '#f2e3c8';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('Score ' + world.score, LK.width / 2, py + 250);
    ctx.fillStyle = '#9aa5b8';
    ctx.font = '17px Georgia, serif';
    ctx.fillText('Best ' + world.best + '  ·  Wrong tries ' + world.wrongTries, LK.width / 2, py + 282);
    ctx.fillStyle = '#d8b25a';
    roundRect(ctx, 490, 560, 300, 50, 10);
    ctx.fill();
    ctx.fillStyle = '#101623';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('Light it again', LK.width / 2, 592);
    ctx.textAlign = 'left';
  }

  function drawStar(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.45;
      const px = x + Math.cos(ang) * rad;
      const py = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function render(ctx, world) {
    drawSky(ctx, world);
    drawSea(ctx, world);
    drawCottage(ctx, world);
    drawLighthouse(ctx, world);
    drawChest(ctx, world);
    drawKeeper(ctx, world);
    drawShip(ctx, world);
    if (!world.showTitle && !world.won) drawHotspotHints(ctx, world);
    if (!world.showTitle) drawDialogue(ctx, world);
    drawInventory(ctx, world);
    if (world.showTitle) drawTitle(ctx, world);
    if (world.won) drawWin(ctx, world);
  }

  return { render, drawItemIcon };
})();
