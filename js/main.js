// ============================================================
// main.js — Entry point, boot screen, interaction wiring
// ============================================================

window.addEventListener('DOMContentLoaded', () => {
  initEngine();
  initPlayer();
  rebuildRoomMap();

  const bootScreen   = document.getElementById('boot-screen');
  const bootButtons  = document.getElementById('boot-buttons');
  const bootConfirm  = document.getElementById('boot-confirm');
  const btnNew       = document.getElementById('btn-new-game');
  const btnContinue  = document.getElementById('btn-continue');
  const btnYes       = document.getElementById('btn-confirm-yes');
  const btnNo        = document.getElementById('btn-confirm-no');

  // Show CONTINUE only when a save exists
  if (hasSave()) {
    btnContinue.classList.remove('hidden');
  }

  btnNew.addEventListener('click', () => {
    if (hasSave()) {
      // Show inline confirmation — no modal needed
      bootButtons.classList.add('hidden');
      bootConfirm.classList.remove('hidden');
    } else {
      startGame();
    }
  });

  btnYes.addEventListener('click', () => {
    wipeSave();
    bootConfirm.classList.add('hidden');
    bootButtons.classList.remove('hidden');
    startGame();
  });

  btnNo.addEventListener('click', () => {
    bootConfirm.classList.add('hidden');
    bootButtons.classList.remove('hidden');
  });

  btnContinue.addEventListener('click', () => {
    loadGame();
    rebuildRoomMap();
    initPlayer();
    bootScreen.classList.add('hidden');
    STATE.phase = 'play';
  });
});

function startGame() {
  document.getElementById('boot-screen').classList.add('hidden');
  STATE.phase = 'play';
  // Welcome message
  setTimeout(() => {
    openModal(
      '☕ Welcome!',
      `<b>Your run-down coffee shop awaits!</b><br><br>
       • TAP the floor to walk<br>
       • Use <b>INTERACT</b> near machines<br>
       • Serve customers before they leave<br>
       • Pay rent every 3 days<br>
       • Upgrade to earn more ⭐<br><br>
       Good luck, barista!`,
      [{ label: "Let's Go! ☕", action: closeModal }]
    );
  }, 500);
}

// ============================================================
// INTERACT button handler — context-sensitive
// ============================================================
function handleBtnInteract() {
  if (STATE.phase === 'minigame') {
    onMinigameTap();
    return;
  }
  // During closed phase only allow: supply orders, upgrades, spill cleaning
  const closedAllowed = new Set(['storage', 'upgrades', 'spill']);
  if (STATE.phase !== 'play' && STATE.phase !== 'closed') return;

  const target = STATE.interactTarget;
  if (!target) return;
  if (STATE.phase === 'closed' && !closedAllowed.has(target.type)) return;

  switch (target.type) {
    case 'machine':
      openBrewMenu();
      break;
    case 'board':
      openChopMenu();
      break;
    case 'storage':
      openSupplyPanel();
      break;
    case 'upgrades':
      openUpgradesPanel();
      break;
    case 'deliver':
      if (STATE.player.heldItem && target.customer) {
        serveCustomer(target.customer, STATE.player.heldItem);
        STATE.player.heldItem = null;
        // Spawn spill near the table
        maybeSpawnSpill(target.customer.tileX, target.customer.tileY + 1);
      }
      break;
    case 'spill':
      startScrubMinigame(target.spill, () => cleanSpill(target.spill));
      break;
    case 'counter':
      if (STATE.player.heldItem) {
        STATE.player.heldItem = null;
        showFloatingText(STATE.player.pixelX, STATE.player.pixelY, 'Set down', '#888');
      }
      break;
  }
}

// ── BACK button ──────────────────────────────────────────
function handleBtnBack() {
  if (STATE.phase === 'minigame') {
    cancelMinigame();
    return;
  }
  closeModal();
}

// ── Brew menu ─────────────────────────────────────────────
function openBrewMenu() {
  const drinkItems = ['espresso','latte','cappuccino'];
  const stockLine = `<div style="font-size:11px;color:#aaa;margin-bottom:10px;">Stock — Beans: ${STATE.stock.beans} &nbsp; Milk: ${STATE.stock.milk}</div>`;
  let body = stockLine + '<div style="display:grid;gap:6px;">';
  for (const item of drinkItems) {
    const r = RECIPES[item];
    const canMake = canCraft(item);
    const needs = `${r.beans||0} bean${(r.beans||0)!==1?'s':''}${r.milk ? ` + ${r.milk} milk` : ''}`;
    const img = itemIconDataURL(item, 48);
    const opacity = canMake ? '1' : '0.4';
    body += `
      <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #4a2c10;opacity:${opacity}">
        <img src="${img}" width="40" height="40" style="image-rendering:pixelated;border:2px solid #8b5e3c;border-radius:4px;flex-shrink:0">
        <div style="flex:1;">
          <b style="font-size:14px;">${item.toUpperCase()}</b>
          <div style="font-size:11px;color:#aaa;margin-top:2px;">${needs}</div>
        </div>
        <button class="game-btn primary" style="font-size:12px;padding:10px 14px;"
          ${canMake ? '' : 'disabled'}
          onclick="closeModal();startBrewMinigame('${item}', () => onBrewComplete('${item}'))">
          BREW
        </button>
      </div>`;
  }
  body += '</div>';
  openModal('BREW COFFEE', body, [{ label: 'BACK', action: closeModal }]);
}

function onBrewComplete(recipeName) {
  STATE.player.heldItem = { type: recipeName, name: recipeName };
  showFloatingText(STATE.player.pixelX, STATE.player.pixelY, `☕ ${recipeName} ready!`, '#f5d79e');
}

// ── Chop menu ─────────────────────────────────────────────
function openChopMenu() {
  const foodItems = ['muffin','sandwich'];
  const stockLine = `<div style="font-size:11px;color:#aaa;margin-bottom:10px;">Stock — Muffins: ${STATE.stock.muffin} &nbsp; Sandwiches: ${STATE.stock.sandwich}</div>`;
  let body = stockLine + '<div style="display:grid;gap:6px;">';
  for (const item of foodItems) {
    const canMake = canCraft(item);
    const stockQty = STATE.stock[item] ?? 0;
    const img = itemIconDataURL(item, 48);
    const opacity = canMake ? '1' : '0.4';
    body += `
      <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #4a2c10;opacity:${opacity}">
        <img src="${img}" width="40" height="40" style="image-rendering:pixelated;border:2px solid #8b5e3c;border-radius:4px;flex-shrink:0">
        <div style="flex:1;">
          <b style="font-size:14px;">${item.toUpperCase()}</b>
          <div style="font-size:11px;color:#aaa;margin-top:2px;">Stock: ${stockQty}</div>
        </div>
        <button class="game-btn primary" style="font-size:12px;padding:10px 14px;"
          ${canMake ? '' : 'disabled'}
          onclick="closeModal();startChopMinigame('${item}', () => onChopComplete('${item}'))">
          PREP
        </button>
      </div>`;
  }
  body += '</div>';
  openModal('CHOP FOOD', body, [{ label: 'BACK', action: closeModal }]);
}

function onChopComplete(recipeName) {
  STATE.player.heldItem = { type: recipeName, name: recipeName };
  showFloatingText(STATE.player.pixelX, STATE.player.pixelY, `🍽️ ${recipeName} ready!`, '#f5d79e');
}
