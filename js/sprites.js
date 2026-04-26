// ============================================================
// sprites.js — Programmatic pixel-art drawing helpers
// All art is drawn directly onto the canvas — no image files.
// Each sprite is a function: drawXxx(ctx, x, y, scale)
// ============================================================

// ── Palette ────────────────────────────────────────────────
const PAL = {
  skin:      '#f5c89a',
  hair:      '#3b1f0a',
  shirt:     '#a0c4e8',
  apron:     '#f5f0e0',
  pants:     '#4a4a6a',
  shoe:      '#2a1a0a',
  counter:   '#8b5e3c',
  counterTop:'#c8a06a',
  floor0:    '#5c4033',   // rundown
  floor1:    '#7a5c42',
  floor2:    '#9e7b5a',
  floor3:    '#c8a87a',
  wall0:     '#3a2518',
  wall1:     '#5a3a28',
  wall2:     '#7a5038',
  wall3:     '#a07050',
  table:     '#6b4c2a',
  chair:     '#5a3a1a',
  machine:   '#2a2a3a',
  machineA:  '#c0392b',
  machineLed:'#2ecc71',
  mug:       '#fff8f0',
  coffee:    '#5c3317',
  latte:     '#c8a06a',
  muffin:    '#c8864a',
  sandwich:  '#e8c87a',
  spill:     '#6b3a1a',
  coin:      '#f5c800',
  star:      '#f5c800',
  starEmpty: '#3a2518',
  door:      '#6b4c2a',
  doorKnob:  '#f5c800',
  storageShelf: '#8b5e3c',
  crate:     '#a07038',
  board:     '#c8a06a',
  knife:     '#c0c0c0',
  knifeHandle:'#8b5e3c',
  customerA: '#e8a07a',
  customerB: '#a07850',
  customerC: '#f0d0a0',
  bubble:    '#fffbe8',
  patience:  '#2ecc71',
  patienceLow:'#e74c3c',
  hp:        '#e74c3c',
  // Tier-tinted walls / floors computed dynamically
};

// ── Pixel drawing primitive ────────────────────────────────
function px(ctx, color, x, y, w=1, h=1, scale=1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x*scale), Math.round(y*scale), Math.ceil(w*scale), Math.ceil(h*scale));
}

// ── Player / Barista ───────────────────────────────────────
function drawPlayer(ctx, x, y, facing, scale=2) {
  ctx.save();
  ctx.translate(x, y);
  // body 8×12 logical pixels centred at 0,0 → drawn at -4,-10
  const ox = -4, oy = -12;
  // head
  px(ctx, PAL.skin,  ox+2, oy+0, 4, 4, scale);
  px(ctx, PAL.hair,  ox+2, oy+0, 4, 1, scale);
  px(ctx, PAL.hair,  ox+2, oy+0, 1, 3, scale);
  px(ctx, PAL.hair,  ox+5, oy+0, 1, 3, scale);
  // eyes
  if (facing === 'down' || facing === 'left' || facing === 'right') {
    px(ctx, '#222', ox+3, oy+2, 1, 1, scale);
    px(ctx, '#222', ox+4+(facing==='left'?-1:0), oy+2, 1, 1, scale);
  }
  // apron body
  px(ctx, PAL.shirt, ox+2, oy+4, 4, 4, scale);
  px(ctx, PAL.apron, ox+3, oy+5, 2, 3, scale);
  // arms
  px(ctx, PAL.shirt, ox+1, oy+4, 1, 3, scale);
  px(ctx, PAL.shirt, ox+6, oy+4, 1, 3, scale);
  // pants
  px(ctx, PAL.pants, ox+2, oy+8, 2, 3, scale);
  px(ctx, PAL.pants, ox+4, oy+8, 2, 3, scale);
  // shoes
  px(ctx, PAL.shoe,  ox+2, oy+11, 2, 1, scale);
  px(ctx, PAL.shoe,  ox+4, oy+11, 2, 1, scale);
  ctx.restore();
}

// ── Customer ───────────────────────────────────────────────
function drawCustomer(ctx, x, y, variant, scale=2) {
  ctx.save();
  ctx.translate(x, y);
  const skinColors = [PAL.customerA, PAL.customerB, PAL.customerC];
  const shirtColors= ['#e87070','#70b870','#7090e8'];
  const hairColors = ['#2a1a0a','#8b5e3c','#c8a06a'];
  const sk = skinColors[variant % 3];
  const sh = shirtColors[variant % 3];
  const ha = hairColors[variant % 3];
  const ox=-4, oy=-12;
  px(ctx, sk, ox+2, oy+0, 4, 4, scale);
  px(ctx, ha, ox+2, oy+0, 4, 1, scale);
  px(ctx, sh, ox+2, oy+4, 4, 4, scale);
  px(ctx, PAL.pants, ox+2, oy+8, 4, 3, scale);
  px(ctx, PAL.shoe,  ox+2, oy+11,4, 1, scale);
  px(ctx, '#222', ox+3, oy+2, 1, 1, scale);
  px(ctx, '#222', ox+5, oy+2, 1, 1, scale);
  ctx.restore();
}
// ── Item icon → data URL (for use in HTML modals) ─────────────────
function itemIconDataURL(type, displaySize = 48) {
  const offscreen = document.createElement('canvas');
  const s = 4; // render at 4× then display at displaySize
  offscreen.width  = 8 * s;
  offscreen.height = 8 * s;
  const octx = offscreen.getContext('2d');
  octx.imageSmoothingEnabled = false;
  drawItemIcon(octx, type, 4 * s, 4 * s, s);
  return offscreen.toDataURL();
}
// ── Pixel art item icons (8×8 logical, drawn at cx,cy centre) ────
// Each draws into an 8×8 box offset from cx,cy by -4,-4
function drawItemIcon(ctx, type, cx, cy, s) {
  // s = pixel scale
  const x = cx - 4*s, y = cy - 4*s; // top-left of 8×8 icon
  switch(type) {
    case 'espresso': {
      // Small dark espresso cup
      px(ctx,'#fff8f0', x+1*s,y+2*s, 6*s,5*s, 1); // cup body
      px(ctx,PAL.coffee, x+2*s,y+3*s, 4*s,3*s, 1); // dark liquid
      px(ctx,'#fff8f0', x+6*s,y+3*s, 2*s,2*s, 1); // handle
      px(ctx,'#c8a06a', x+1*s,y+7*s, 6*s,1*s, 1); // saucer
      break;
    }
    case 'latte': {
      // Tall latte glass with light liquid
      px(ctx,'#fff8f0', x+1*s,y+1*s, 6*s,7*s, 1);
      px(ctx,PAL.latte,  x+2*s,y+2*s, 4*s,5*s, 1);
      px(ctx,'#f5ede0', x+2*s,y+2*s, 4*s,1*s, 1); // milk foam top
      px(ctx,'#fff8f0', x+0*s,y+3*s, 1*s,3*s, 1); // handle
      break;
    }
    case 'cappuccino': {
      // Wide cup with thick foam
      px(ctx,'#fff8f0', x+1*s,y+3*s, 6*s,4*s, 1); // cup
      px(ctx,PAL.coffee, x+2*s,y+4*s, 4*s,2*s, 1); // coffee
      px(ctx,'#f0e8d8', x+1*s,y+2*s, 6*s,2*s, 1); // foam dome
      px(ctx,'#e8dcc8', x+2*s,y+1*s, 4*s,2*s, 1); // foam top
      px(ctx,'#fff8f0', x+6*s,y+4*s, 2*s,2*s, 1); // handle
      px(ctx,'#c8a06a', x+0*s,y+7*s, 8*s,1*s, 1); // saucer
      break;
    }
    case 'muffin': {
      // Brown domed muffin
      px(ctx,'#c8864a', x+2*s,y+0*s, 4*s,3*s, 1); // dome top
      px(ctx,'#c8864a', x+1*s,y+1*s, 6*s,2*s, 1); // dome wide
      px(ctx,'#e8a060', x+2*s,y+0*s, 2*s,1*s, 1); // highlight
      px(ctx,'#8b5e3c', x+1*s,y+3*s, 6*s,4*s, 1); // case
      px(ctx,'#7a5030', x+1*s,y+5*s, 1*s,1*s, 1); // case lines
      px(ctx,'#7a5030', x+3*s,y+5*s, 1*s,1*s, 1);
      px(ctx,'#7a5030', x+5*s,y+5*s, 1*s,1*s, 1);
      break;
    }
    case 'sandwich': {
      // Layered sandwich
      px(ctx,'#e8c87a', x+0*s,y+0*s, 8*s,2*s, 1); // top bread
      px(ctx,'#d4a848', x+0*s,y+1*s, 8*s,1*s, 1); // crust
      px(ctx,'#70b060', x+0*s,y+2*s, 8*s,1*s, 1); // lettuce
      px(ctx,'#e87050', x+0*s,y+3*s, 8*s,1*s, 1); // tomato
      px(ctx,'#c89050', x+0*s,y+4*s, 8*s,1*s, 1); // meat
      px(ctx,'#e8c87a', x+0*s,y+5*s, 8*s,2*s, 1); // bottom bread
      px(ctx,'#d4a848', x+0*s,y+6*s, 8*s,1*s, 1); // crust
      break;
    }
    default: {
      // Unknown — draw a plain brown box with '?'
      px(ctx,'#8b5e3c', x+1*s,y+1*s, 6*s,6*s, 1);
      ctx.fillStyle = '#f5d79e';
      ctx.font = `bold ${6*s}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', cx, cy + s*0.5);
    }
  }
}

// ── Held item bubble ──────────────────────────────────────
function drawHeldItem(ctx, x, y, item, scale=2) {
  if (!item) return;
  ctx.save();
  ctx.translate(x, y);
  const ix = 6*scale, iy = -16*scale, sz = 14*scale;
  // bubble bg
  ctx.fillStyle = PAL.bubble;
  ctx.strokeStyle = '#8b5e3c';
  ctx.lineWidth = scale * 0.8;
  ctx.beginPath();
  ctx.roundRect(ix, iy, sz, sz, 2*scale);
  ctx.fill();
  ctx.stroke();
  // pixel art icon centred in bubble
  drawItemIcon(ctx, item.type, ix + sz/2, iy + sz/2, scale * 0.9);
  ctx.restore();
}

// ── Patience bar ──────────────────────────────────────────
function drawPatienceBar(ctx, x, y, ratio, scale=2) {
  const w = 20*scale, h = 3*scale;
  ctx.fillStyle = '#1a0a00';
  ctx.fillRect(x - w/2, y, w, h);
  ctx.fillStyle = ratio > 0.4 ? PAL.patience : PAL.patienceLow;
  ctx.fillRect(x - w/2, y, w * ratio, h);
}

// ── Order speech bubble ───────────────────────────────────
function drawOrderBubble(ctx, x, y, order, scale=2) {
  const bw = 24*scale, bh = 24*scale;
  const bx = x + 8*scale, by = y - 36*scale;
  // bubble
  ctx.fillStyle = PAL.bubble;
  ctx.strokeStyle = '#8b5e3c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 3*scale);
  ctx.fill();
  ctx.stroke();
  // tail
  ctx.beginPath();
  ctx.moveTo(bx + 4*scale, by + bh);
  ctx.lineTo(bx - 2*scale, by + bh + 7*scale);
  ctx.lineTo(bx + 10*scale, by + bh);
  ctx.fillStyle = PAL.bubble;
  ctx.fill();
  // pixel art icon centred in bubble
  drawItemIcon(ctx, order, bx + bw/2, by + bh/2, scale * 1.1);
}

// ── Coffee machine ────────────────────────────────────────
function drawCoffeeMachine(ctx, x, y, level, scale=2) {
  ctx.save();
  ctx.translate(x, y);
  // body
  px(ctx, PAL.machine, 0,0, 20, 16, scale);
  // front plate
  px(ctx, '#3a3a4a', 2,2, 16, 10, scale);
  // group handle
  px(ctx, '#888', 4,12, 6, 2, scale);
  px(ctx, '#888', 10,13, 2, 4, scale);
  // LED
  const ledColor = level === 0 ? '#c0392b' : PAL.machineLed;
  px(ctx, ledColor, 15, 4, 2, 2, scale);
  // steam spout
  px(ctx, '#aaa', 17, 6, 2, 1, scale);
  px(ctx, '#aaa', 18, 4, 1, 3, scale);
  // upgrade indicator
  if (level >= 1) px(ctx, '#2980b9', 3, 4, 2, 2, scale);
  if (level >= 2) px(ctx, '#f39c12', 3, 7, 2, 2, scale);
  ctx.restore();
}

// ── Chopping board ────────────────────────────────────────
function drawChoppingBoard(ctx, x, y, scale=2) {
  ctx.save();
  ctx.translate(x, y);
  px(ctx, PAL.board, 0,0, 20, 10, scale);
  px(ctx, '#b8903a', 2,1, 16, 8, scale);
  // handle
  px(ctx, PAL.board, 16,2, 4, 6, scale);
  // knife
  px(ctx, PAL.knife, 4,2, 1, 6, scale);
  px(ctx, PAL.knifeHandle, 4,7, 1, 2, scale);
  ctx.restore();
}

// ── Counter ───────────────────────────────────────────────
function drawCounter(ctx, x, y, w, scale=2) {
  ctx.save();
  ctx.translate(x, y);
  px(ctx, PAL.counter, 0,0, w, 16, scale);
  px(ctx, PAL.counterTop, 0,0, w, 4, scale);
  // lip
  px(ctx, '#6b3f20', 0,14, w, 2, scale);
  ctx.restore();
}

// ── Table ──────────────────────────────────────────────────
function drawTable(ctx, x, y, scale=2) {
  ctx.save();
  ctx.translate(x, y);
  // tabletop
  px(ctx, PAL.table, 0,0, 24, 4, scale);
  // legs
  px(ctx, '#4a3018', 2,4, 3, 10, scale);
  px(ctx, '#4a3018', 19,4, 3, 10, scale);
  ctx.restore();
}

// ── Chair ──────────────────────────────────────────────────
function drawChair(ctx, x, y, scale=2) {
  ctx.save();
  ctx.translate(x, y);
  px(ctx, PAL.chair, 2,0, 10, 2, scale);   // back
  px(ctx, PAL.chair, 2,2, 10, 1, scale);
  px(ctx, PAL.chair, 1,3, 12, 5, scale);   // seat
  px(ctx, '#3a2010', 2,8, 3, 6, scale);    // legs
  px(ctx, '#3a2010', 9,8, 3, 6, scale);
  ctx.restore();
}

// ── Floor tiles ───────────────────────────────────────────
function drawFloorTile(ctx, x, y, tier, scale=1) {
  const cols = [PAL.floor0, PAL.floor1, PAL.floor2, PAL.floor3];
  const grout= ['#2a1a10','#3a2818','#4a3020','#6a4828'];
  ctx.fillStyle = cols[tier];
  ctx.fillRect(x*scale, y*scale, TILE*scale, TILE*scale);
  ctx.fillStyle = grout[tier];
  ctx.fillRect(x*scale, y*scale, TILE*scale, 1);
  ctx.fillRect(x*scale, y*scale, 1, TILE*scale);
}

// ── Wall tiles ────────────────────────────────────────────
function drawWallTile(ctx, x, y, tier, scale=1) {
  const cols = [PAL.wall0, PAL.wall1, PAL.wall2, PAL.wall3];
  ctx.fillStyle = cols[tier];
  ctx.fillRect(x*scale, y*scale, TILE*scale, TILE*scale);
  // brick rows
  const brickH = 6*scale;
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  for (let row = 0; row*brickH < TILE*scale; row++) {
    const offset = (row%2===0) ? 0 : 8*scale;
    ctx.fillRect(x*scale + offset, y*scale + row*brickH, 1, brickH);
  }
}

// ── Door ──────────────────────────────────────────────────
function drawDoor(ctx, x, y, open, scale=1) {
  ctx.save();
  ctx.translate(x*scale, y*scale);
  if (!open) {
    px(ctx, PAL.door, 4, 0, 24, TILE, scale);
    px(ctx, '#4a3018', 4,0,2,TILE, scale);
    px(ctx, '#4a3018', 26,0,2,TILE, scale);
    px(ctx, PAL.doorKnob, 23, TILE/2-1, 2,2, scale);
  } else {
    // open door — just frame
    px(ctx, '#4a3018', 4,0,2,TILE, scale);
    px(ctx, '#4a3018', 26,0,2,TILE, scale);
  }
  ctx.restore();
}

// ── Storage shelf ─────────────────────────────────────────
function drawStorage(ctx, x, y, scale=1) {
  ctx.save();
  ctx.translate(x*scale, y*scale);
  px(ctx, PAL.storageShelf, 0,0, TILE*2, TILE, scale);
  // shelves
  px(ctx, '#6b3f20', 2,8,  TILE*2-4, 2, scale);
  px(ctx, '#6b3f20', 2,18, TILE*2-4, 2, scale);
  // crates / bags on shelves
  px(ctx, PAL.crate, 4,3, 8, 5, scale);
  px(ctx, '#7a5028', 14,3, 8, 5, scale);
  px(ctx, PAL.crate, 4,12, 6, 6, scale);
  ctx.restore();
}

// ── Spill ─────────────────────────────────────────────────
function drawSpill(ctx, x, y, progress, scale=1) {
  // progress 0=fresh 1=old/dark
  const alpha = 0.4 + progress * 0.4;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = PAL.spill;
  // blob shape
  ctx.beginPath();
  ctx.ellipse(x*scale + TILE*scale*0.5, y*scale + TILE*scale*0.6,
              TILE*scale*0.38, TILE*scale*0.22, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.restore();
}

// ── Mug / Drink ───────────────────────────────────────────
function drawMug(ctx, x, y, type, scale=2) {
  ctx.save();
  ctx.translate(x, y);
  const liquidCols = { espresso: PAL.coffee, latte: PAL.latte, cappuccino:'#e8d0b0' };
  px(ctx, PAL.mug, 1,0, 10, 12, scale);
  px(ctx, liquidCols[type] || PAL.coffee, 2,1, 8, 7, scale);
  // handle
  px(ctx, PAL.mug, 11,3, 2,6, scale);
  ctx.restore();
}

// ── Coin icon ─────────────────────────────────────────────
function drawCoin(ctx, x, y, scale=1) {
  ctx.beginPath();
  ctx.arc(x + 5*scale, y + 5*scale, 5*scale, 0, Math.PI*2);
  ctx.fillStyle = PAL.coin;
  ctx.fill();
  ctx.strokeStyle = '#c8a000';
  ctx.lineWidth = scale;
  ctx.stroke();
  ctx.fillStyle = '#c8a000';
  ctx.font = `bold ${6*scale}px monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('¢', x + 5*scale, y + 5*scale + 0.5);
}

// ── Star icon ─────────────────────────────────────────────
function drawStar(ctx, x, y, filled, scale=1) {
  const cx = x + 6*scale, cy = y + 6*scale, r = 5*scale, ri = 2.5*scale;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * 4 * Math.PI / 5) - Math.PI/2;
    const ai = a + 2*Math.PI/5;
    if (i===0) ctx.moveTo(cx + r*Math.cos(a), cy + r*Math.sin(a));
    else ctx.lineTo(cx + r*Math.cos(a), cy + r*Math.sin(a));
    ctx.lineTo(cx + ri*Math.cos(ai), cy + ri*Math.sin(ai));
  }
  ctx.closePath();
  ctx.fillStyle = filled ? PAL.star : PAL.starEmpty;
  ctx.fill();
  ctx.strokeStyle = '#c8a000';
  ctx.lineWidth = scale * 0.5;
  ctx.stroke();
}

// ── Upgrade board ─────────────────────────────────────────
function drawUpgradeBoard(ctx, x, y, scale=1) {
  ctx.save();
  ctx.translate(x*scale, y*scale);
  px(ctx, '#3a2518', 4, 4, TILE-8, TILE-4, scale);
  px(ctx, '#5a3820', 6, 6, TILE-12, TILE-8, scale);
  // "UPGRADES" text stand-in stars
  for(let i=0;i<3;i++) drawStar(ctx, (i*8+2)*scale, 7*scale, true, scale*0.7);
  ctx.restore();
}
