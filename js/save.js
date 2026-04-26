// ============================================================
// save.js — localStorage persistence
// ============================================================

const SAVE_KEY = 'coffee2d_save';
let autoSaveTimer = 0;

function getSaveable() {
  // Snapshot lastPaidDay for each bill
  const billsSnapshot = {};
  for (const [key, bill] of Object.entries(STATE.bills)) {
    billsSnapshot[key] = bill.lastPaidDay;
  }
  return {
    day:        STATE.day,
    coins:      STATE.coins,
    shopTier:   STATE.shopTier,
    stars:      STATE.stars,
    stock:      { ...STATE.stock },
    upgrades:   { ...STATE.upgrades },
    totalEarned: STATE.totalEarned,
    totalSpent:  STATE.totalSpent,
    bills:       billsSnapshot,
  };
}

function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(getSaveable()));
  } catch (e) {
    console.warn('Save failed:', e);
  }
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    Object.assign(STATE, {
      day:        data.day        ?? STATE.day,
      coins:      data.coins      ?? STATE.coins,
      shopTier:   data.shopTier   ?? STATE.shopTier,
      stars:      data.stars      ?? STATE.stars,
      totalEarned: data.totalEarned ?? 0,
      totalSpent:  data.totalSpent  ?? 0,
    });
    if (data.stock)    Object.assign(STATE.stock,    data.stock);
    if (data.upgrades) Object.assign(STATE.upgrades, data.upgrades);
    if (data.bills) {
      for (const [key, lastPaidDay] of Object.entries(data.bills)) {
        if (STATE.bills[key]) STATE.bills[key].lastPaidDay = lastPaidDay;
      }
    }
    return true;
  } catch (e) {
    console.warn('Load failed:', e);
    return false;
  }
}

function wipeSave() {
  localStorage.removeItem(SAVE_KEY);
}

function hasSave() {
  return !!localStorage.getItem(SAVE_KEY);
}

function tickAutoSave(dt) {
  autoSaveTimer += dt;
  if (autoSaveTimer >= 30000) {
    autoSaveTimer = 0;
    saveGame();
  }
}
