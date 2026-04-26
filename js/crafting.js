// ============================================================
// crafting.js — Recipes, brew minigame, chop minigame
// ============================================================

const RECIPES = {
  espresso:   { beans: 1, milk: 0, time: 3000, taps: 3, type: 'brew' },
  latte:      { beans: 1, milk: 1, time: 4000, taps: 4, type: 'brew' },
  cappuccino: { beans: 1, milk: 1, time: 4500, taps: 4, type: 'brew' },
  muffin:     { beans: 0, milk: 0, food: 1,  taps: 5, type: 'chop' },
  sandwich:   { beans: 0, milk: 0, food: 1,  taps: 6, type: 'chop' },
};

function canCraft(recipeName) {
  const r = RECIPES[recipeName];
  if (!r) return false;
  if (r.beans  && STATE.stock.beans < r.beans)  return false;
  if (r.milk   && STATE.stock.milk  < r.milk)   return false;
  if (r.food && STATE.stock.muffin < 1 && STATE.stock.sandwich < 1) return false;
  return true;
}

function consumeIngredients(recipeName) {
  const r = RECIPES[recipeName];
  if (r.beans) STATE.stock.beans = Math.max(0, STATE.stock.beans - r.beans);
  if (r.milk)  STATE.stock.milk  = Math.max(0, STATE.stock.milk  - r.milk);
  if (r.type === 'chop') {
    if (recipeName === 'muffin')   STATE.stock.muffin   = Math.max(0, STATE.stock.muffin   - 1);
    if (recipeName === 'sandwich') STATE.stock.sandwich = Math.max(0, STATE.stock.sandwich - 1);
  }
}

// ── Brew minigame (tap at right moment) ──────────────────
// Progress bar moves back and forth; tap when in green zone
function startBrewMinigame(recipeName, onComplete) {
  if (!canCraft(recipeName)) {
    showFloatingText(STATE.player.pixelX, STATE.player.pixelY, '❌ No stock!', '#e74c3c');
    return;
  }
  const r = RECIPES[recipeName];
  const taps = r.taps + (2 - STATE.upgrades.coffeeMachineLevel); // better machine = fewer taps

  STATE.minigame = {
    type: 'brew',
    recipeName,
    taps,
    tapsLeft: taps,
    barPos: 0.0,         // 0-1 oscillating position
    barDir: 1,
    barSpeed: 0.8,       // units/sec
    greenStart: 0.35,
    greenEnd:   0.65,
    onComplete,
    flashGreen: 0,
    flashRed:   0,
  };
  STATE.phase = 'minigame';
}

// ── Chop minigame (rapid taps) ────────────────────────────
function startChopMinigame(recipeName, onComplete) {
  if (!canCraft(recipeName)) {
    showFloatingText(STATE.player.pixelX, STATE.player.pixelY, '❌ No stock!', '#e74c3c');
    return;
  }
  const r = RECIPES[recipeName];
  STATE.minigame = {
    type: 'chop',
    recipeName,
    tapsRequired: r.taps,
    taps: 0,
    decay: 0.15,   // progress decay per second
    progress: 0,
    onComplete,
  };
  STATE.phase = 'minigame';
}

// ── Scrub minigame ────────────────────────────────────────
function startScrubMinigame(spill, onComplete) {
  const tapsRequired = 5 - STATE.upgrades.mopLevel; // better mop = fewer taps
  STATE.minigame = {
    type: 'scrub',
    spill,
    tapsRequired,
    taps: 0,
    onComplete,
  };
  STATE.phase = 'minigame';
}

// ── Update minigame ───────────────────────────────────────
function updateMinigame(dt) {
  const mg = STATE.minigame;
  if (!mg) return;

  if (mg.type === 'brew') {
    mg.barPos += mg.barDir * mg.barSpeed * dt / 1000;
    if (mg.barPos >= 1) { mg.barPos = 1; mg.barDir = -1; }
    if (mg.barPos <= 0) { mg.barPos = 0; mg.barDir =  1; }
    if (mg.flashGreen > 0) mg.flashGreen -= dt;
    if (mg.flashRed   > 0) mg.flashRed   -= dt;
  }

  if (mg.type === 'chop') {
    mg.progress = Math.max(0, mg.progress - mg.decay * dt/1000);
  }
}

// ── Tap handler for minigames ─────────────────────────────
function onMinigameTap() {
  const mg = STATE.minigame;
  if (!mg) return;

  if (mg.type === 'brew') {
    const inGreen = mg.barPos >= mg.greenStart && mg.barPos <= mg.greenEnd;
    if (inGreen) {
      mg.tapsLeft--;
      mg.flashGreen = 200;
      if (mg.tapsLeft <= 0) finishMinigame(true);
    } else {
      mg.flashRed = 300;
      mg.tapsLeft = Math.min(mg.taps, mg.tapsLeft + 1); // penalty: add a tap back
    }
  }

  if (mg.type === 'chop') {
    mg.taps++;
    mg.progress = Math.min(1, mg.progress + 1 / mg.tapsRequired);
    if (mg.taps >= mg.tapsRequired) finishMinigame(true);
  }

  if (mg.type === 'scrub') {
    mg.taps++;
    if (mg.taps >= mg.tapsRequired) finishMinigame(true);
  }
}

function finishMinigame(success) {
  const mg = STATE.minigame;
  if (!mg) return;
  STATE.minigame = null;
  STATE.phase = 'play';
  if (success && mg.onComplete) {
    consumeIngredients(mg.recipeName || '');
    mg.onComplete();
  }
}

function cancelMinigame() {
  STATE.minigame = null;
  STATE.phase = 'play';
}

// ── Render minigame overlay ───────────────────────────────
function renderMinigame(ctx, canvasW, canvasH) {
  const mg = STATE.minigame;
  if (!mg) return;

  // Dim background
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, canvasW, canvasH);

  const cx = canvasW / 2;
  const cy = canvasH / 2;

  if (mg.type === 'brew') {
    renderBrewMinigame(ctx, cx, cy, mg);
  } else if (mg.type === 'chop') {
    renderChopMinigame(ctx, cx, cy, mg);
  } else if (mg.type === 'scrub') {
    renderScrubMinigame(ctx, cx, cy, mg);
  }
}

function renderBrewMinigame(ctx, cx, cy, mg) {
  // Panel
  const pw = 260, ph = 160;
  ctx.fillStyle = '#2d1a0e';
  ctx.strokeStyle = '#8b5e3c';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(cx-pw/2, cy-ph/2, pw, ph, 8); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#f5d79e';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`☕ BREW ${mg.recipeName.toUpperCase()}`, cx, cy - ph/2 + 24);

  ctx.font = '12px monospace';
  ctx.fillText(`Taps left: ${mg.tapsLeft}`, cx, cy - ph/2 + 44);

  // Bar track
  const bx = cx - 100, by = cy - 10, bw = 200, bh = 28;
  ctx.fillStyle = '#1a0a00';
  ctx.fillRect(bx, by, bw, bh);

  // Green zone
  ctx.fillStyle = mg.flashGreen > 0 ? '#27ae60' : '#1e8449';
  ctx.fillRect(bx + mg.greenStart * bw, by, (mg.greenEnd - mg.greenStart) * bw, bh);

  // Moving bar indicator
  const indicatorColor = mg.flashRed > 0 ? '#e74c3c' : (mg.flashGreen > 0 ? '#2ecc71' : '#f5d79e');
  ctx.fillStyle = indicatorColor;
  ctx.fillRect(bx + mg.barPos * bw - 4, by - 4, 8, bh + 8);

  ctx.fillStyle = '#f5d79e';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('TAP when in green!', cx, cy + ph/2 - 20);
}

function renderChopMinigame(ctx, cx, cy, mg) {
  const pw = 260, ph = 160;
  ctx.fillStyle = '#2d1a0e';
  ctx.strokeStyle = '#8b5e3c';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(cx-pw/2, cy-ph/2, pw, ph, 8); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#f5d79e';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`🔪 CHOP ${mg.recipeName.toUpperCase()}`, cx, cy - ph/2 + 24);

  // Progress bar
  const bx = cx - 100, by = cy - 20, bw = 200, bh = 28;
  ctx.fillStyle = '#1a0a00';
  ctx.fillRect(bx, by, bw, bh);
  const fill = mg.progress * bw;
  const fillColor = mg.progress > 0.7 ? '#27ae60' : mg.progress > 0.35 ? '#f39c12' : '#e74c3c';
  ctx.fillStyle = fillColor;
  ctx.fillRect(bx, by, fill, bh);

  ctx.fillStyle = '#f5d79e';
  ctx.font = '12px monospace';
  ctx.fillText(`${mg.taps} / ${mg.tapsRequired} chops`, cx, cy + 24);

  ctx.font = 'bold 14px monospace';
  ctx.fillText('TAP rapidly!', cx, cy + ph/2 - 20);
}

function renderScrubMinigame(ctx, cx, cy, mg) {
  const pw = 260, ph = 160;
  ctx.fillStyle = '#2d1a0e';
  ctx.strokeStyle = '#8b5e3c';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(cx-pw/2, cy-ph/2, pw, ph, 8); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#f5d79e';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('🧹 SCRUB SPILL!', cx, cy - ph/2 + 24);

  // Progress dots
  for (let i = 0; i < mg.tapsRequired; i++) {
    ctx.beginPath();
    ctx.arc(cx - (mg.tapsRequired-1)*15 + i*30, cy, 12, 0, Math.PI*2);
    ctx.fillStyle = i < mg.taps ? '#27ae60' : '#1a0a00';
    ctx.fill();
    ctx.strokeStyle = '#8b5e3c';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.fillStyle = '#f5d79e';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(`TAP × ${mg.tapsRequired - mg.taps} more`, cx, cy + ph/2 - 20);
}
