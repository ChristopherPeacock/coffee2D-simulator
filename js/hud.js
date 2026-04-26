// ============================================================
// hud.js — HUD rendering + modal system + interact context
// ============================================================

// ── Modal helpers ─────────────────────────────────────────
function openModal(title, body, actions) {
  document.getElementById('modal-title').innerHTML = title;
  document.getElementById('modal-body').innerHTML  = body;
  const actEl = document.getElementById('modal-actions');
  actEl.innerHTML = '';
  for (const a of actions) {
    const btn = document.createElement('button');
    btn.className = 'game-btn';
    btn.innerHTML = a.label;
    btn.onclick = a.action;
    actEl.appendChild(btn);
  }
  document.getElementById('modal-overlay').classList.remove('hidden');
  STATE.paused = true;
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  STATE.paused = false;
}

// ── Interact context label ─────────────────────────────────
function refreshInteractContext() {
  // Only show interact options during play or closed (not boot/gameover/minigame)
  if (STATE.phase !== 'play' && STATE.phase !== 'closed') {
    document.getElementById('btn-interact').classList.add('hidden');
    return;
  }
  const target        = getInteractableNearPlayer();
  const interactBtn   = document.getElementById('btn-interact');
  const interactLabel = document.getElementById('interact-label');
  STATE.interactTarget = null;

  // Spill underfoot
  const spill = STATE.spills.find(s =>
    s.tileX === STATE.player.tileX && s.tileY === STATE.player.tileY);
  if (spill) {
    interactLabel.textContent = '🧹 CLEAN';
    STATE.interactTarget = { type:'spill', spill };
    interactBtn.classList.remove('hidden');
    return;
  }

  // Holding item near a waiting customer
  if (STATE.player.heldItem) {
    const c = STATE.customers.find(c2 =>
      c2.state === 'waiting' &&
      Math.abs(c2.tileX - STATE.player.tileX) <= 2 &&
      Math.abs(c2.tileY - STATE.player.tileY) <= 2
    );
    if (c) {
      interactLabel.textContent = '🤝 DELIVER';
      STATE.interactTarget = { type:'deliver', customer: c };
      interactBtn.classList.remove('hidden');
      return;
    }
  }

  // Station-specific labels — skip plain COUNTER and TABLE (no useful action)
  // During closed phase, only storage and upgrades are actionable
  const closedOnly = new Set(['storage', 'upgrades']);
  if (!target || target.type === 'counter' || target.type === 'table') {
    interactBtn.classList.add('hidden');
    return;
  }
  if (STATE.phase === 'closed' && !closedOnly.has(target.type)) {
    interactBtn.classList.add('hidden');
    return;
  }

  switch (target.type) {
    case 'machine':
      interactLabel.textContent = '☕ BREW';
      break;
    case 'board':
      interactLabel.textContent = '🔪 CHOP';
      break;
    case 'storage':
      interactLabel.textContent = '📦 ORDER SUPPLIES';
      break;
    case 'upgrades':
      interactLabel.textContent = '🔧 UPGRADES';
      break;
    default:
      interactBtn.classList.add('hidden');
      return;
  }

  STATE.interactTarget = target;
  interactBtn.classList.remove('hidden');
}

// ── HUD rendering (drawn on canvas) ───────────────────────
function renderHUD(ctx, canvasW, canvasH) {
  // Top bar background
  const isClosed = STATE.phase === 'closed';
  ctx.fillStyle = isClosed ? 'rgba(10,0,20,0.88)' : 'rgba(26,10,0,0.82)';
  ctx.fillRect(0, 0, canvasW, 44);

  // Coins
  drawCoin(ctx, 10, 14, 1.5);
  ctx.fillStyle = '#f5d79e';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${STATE.coins}¢`, 36, 31);

  if (isClosed) {
    // ── CLOSED banner ─────────────────────────────────────
    // "CLOSED" label centre
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CLOSED', canvasW / 2, 20);

    // Countdown to reopen
    const remaining = Math.max(0, STATE.closedLengthMs * (1 - STATE.closedTimeOfDay));
    const sec  = Math.ceil(remaining / 1000);
    const mm   = Math.floor(sec / 60);
    const ss   = String(sec % 60).padStart(2, '0');
    ctx.fillStyle = '#aaa';
    ctx.font = '11px monospace';
    ctx.fillText(`Reopens in ${mm}:${ss}`, canvasW / 2, 35);

    // Progress bar (purple)
    ctx.fillStyle = '#3a2040';
    ctx.fillRect(canvasW - 90, 26, 80, 6);
    ctx.fillStyle = '#9b59b6';
    ctx.fillRect(canvasW - 90, 26, 80 * STATE.closedTimeOfDay, 6);

    // Day number top-right
    ctx.fillStyle = '#f5d79e';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`Day ${STATE.day}`, canvasW - 10, 20);
  } else {
    // ── Normal open-day HUD ───────────────────────────────
    // Stars
    const starX = canvasW / 2 - 60;
    for (let i = 0; i < 5; i++) {
      drawStar(ctx, starX + i * 24, 14, i < STATE.stars, 1.2);
    }

    // Day / clock
    const progress = STATE.timeOfDay;
    const hour = Math.floor(8 + progress * 10); // 8am–6pm
    const min  = Math.floor((progress * 10 % 1) * 60);
    const timeStr = `${hour}:${String(min).padStart(2, '0')}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f5d79e';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`Day ${STATE.day}  ${timeStr}`, canvasW - 10, 20);

    // Day progress bar
    ctx.fillStyle = '#3a2518';
    ctx.fillRect(canvasW - 90, 26, 80, 6);
    ctx.fillStyle = '#f5c800';
    ctx.fillRect(canvasW - 90, 26, 80 * progress, 6);
  }

  // Low stock warnings (show in both phases)
  const warnings = [];
  if (isLowStock('beans'))    warnings.push('Low beans!');
  if (isLowStock('milk'))     warnings.push('Low milk!');
  if (isLowStock('muffin'))   warnings.push('Low muffin!');
  if (isLowStock('sandwich')) warnings.push('Low sandwich!');
  if (warnings.length) {
    ctx.fillStyle = 'rgba(231,76,60,0.85)';
    ctx.fillRect(0, 44, canvasW, 20);
    ctx.fillStyle = '#fff';
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(warnings.join('  |  '), 8, 57);
  }

  // Pending orders
  if (STATE.pendingOrders.length) {
    ctx.fillStyle = 'rgba(26,10,0,0.7)';
    const py = canvasH - 100;
    ctx.fillRect(0, py, 160, STATE.pendingOrders.length * 18 + 8);
    ctx.fillStyle = '#f5d79e';
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    STATE.pendingOrders.forEach((o, i) => {
      const sec = Math.ceil(o.arrivesAt / 1000);
      ctx.fillText(`${o.item} in ${sec}s`, 8, py + 14 + i * 18);
    });
  }
}
