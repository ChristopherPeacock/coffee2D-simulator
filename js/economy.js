// ============================================================
// economy.js — Coins, bills, open/close day cycle
// ============================================================

let dayTimer    = 0;
let closedTimer = 0;

function addCoins(amount) {
  STATE.coins = Math.max(0, STATE.coins + amount);
  if (amount > 0) STATE.totalEarned += amount;
  if (amount < 0) STATE.totalSpent  += Math.abs(amount);
}

function spendCoins(amount) {
  addCoins(-amount);
}

// ── Open trading tick ─────────────────────────────────────
function tickDay(dt) {
  if (STATE.phase !== 'play') return;
  dayTimer += dt;
  STATE.timeOfDay = Math.min(1, dayTimer / STATE.dayLengthMs);
  if (dayTimer >= STATE.dayLengthMs) {
    dayTimer = 0;
    endDay();
  }
}

// ── Closed period tick (auto-reopens when done) ───────────
function tickClosed(dt) {
  if (STATE.phase !== 'closed') return;
  closedTimer += dt;
  STATE.closedTimeOfDay = Math.min(1, closedTimer / STATE.closedLengthMs);
  if (closedTimer >= STATE.closedLengthMs) {
    closedTimer = 0;
    startNewDay();
  }
}

// ── Which bills are due at end of day? ────────────────────
function getBillsDueToday() {
  const day = STATE.day;
  const due = [];
  for (const [key, bill] of Object.entries(STATE.bills)) {
    if (day - bill.lastPaidDay >= bill.everyDays) {
      const amount = Math.round(bill.baseCost * (1 + STATE.shopTier * 0.3));
      due.push({ key, label: bill.label, amount });
    }
  }
  return due;
}

// ── End of trading day — show summary + bills ─────────────
function endDay() {
  const day    = STATE.day;
  const due    = getBillsDueToday();
  const totalDue = due.reduce((s, b) => s + b.amount, 0);

  let summary = `<b>Day ${day} wrap-up</b><br><br>`;
  summary += `Served: ${STATE.satisfiedToday} &nbsp; Angry: ${STATE.angryToday}<br>`;
  summary += `Coins in till: <b>${STATE.coins}¢</b><br>`;

  if (due.length) {
    summary += `<br><b style="color:#f5d79e">Bills due tonight:</b><br>`;
    for (const b of due) {
      summary += `<span style="color:#f5c800">${b.label}</span>: ${b.amount}¢<br>`;
    }
    summary += `<br>Total: <b>${totalDue}¢</b>`;
  } else {
    summary += `<br><span style="color:#2ecc71">No bills tonight!</span>`;
  }

  // Reset daily counters now (before modal buttons fire)
  STATE.satisfiedToday = 0;
  STATE.angryToday     = 0;

  if (totalDue > 0 && STATE.coins < totalDue) {
    summary += `<br><br><span style="color:#e74c3c">⚠️ Can't afford bills!</span>`;
    openModal(`END OF DAY ${day}`, summary, [
      { label: 'GAME OVER', action: () => { closeModal(); triggerGameOver("Couldn't pay the bills!"); } }
    ]);
    return;
  }

  const btnLabel = totalDue > 0 ? `Pay ${totalDue}¢ & Lock Up` : 'Lock Up';
  openModal(`END OF DAY ${day}`, summary, [
    { label: btnLabel, action: () => {
        for (const b of due) {
          STATE.bills[b.key].lastPaidDay = day;
          spendCoins(b.amount);
        }
        STATE.day++;
        closeModal();
        startClosingTime();
        saveGame();
    }}
  ]);
}

// ── Begin closed period ───────────────────────────────────
function startClosingTime() {
  STATE.phase          = 'closed';
  STATE.closedTimeOfDay = 0;
  closedTimer          = 0;
  // Remove all customers — shop is shut
  STATE.customers = [];
  showFloatingText(
    STATE.player.pixelX, STATE.player.pixelY,
    'CLOSED — order supplies & clean up!', '#f5c800'
  );
}

// ── New trading day ───────────────────────────────────────
function startNewDay() {
  STATE.phase          = 'play';
  STATE.timeOfDay      = 0;
  STATE.closedTimeOfDay = 0;
  dayTimer    = 0;
  closedTimer = 0;
  spawnTimer  = 0;
  showFloatingText(STATE.player.pixelX, STATE.player.pixelY, 'OPEN!', '#2ecc71');
}

function triggerGameOver(reason) {
  STATE.phase = 'gameover';
  const body = `
    <div style="text-align:center">
      <div style="font-size:48px;margin:12px">😢</div>
      <b>${reason}</b><br><br>
      Day reached: ${STATE.day}<br>
      Stars: ${STATE.stars.toFixed(1)} ⭐<br>
      Total earned: ${STATE.totalEarned}¢
    </div>`;
  openModal('GAME OVER', body, [
    { label: '🔄 New Game', action: () => { closeModal(); confirmNewGame(); } }
  ]);
}

function confirmNewGame() {
  // Called from game-over modal — modal is already visible, boot screen is hidden, safe to use modal
  openModal('NEW GAME?', '⚠️ This will erase your save. Are you sure?', [
    { label: 'YES — Start Over', action: () => { wipeSave(); location.reload(); } },
    { label: 'Cancel',           action: closeModal },
  ]);
}
