// ============================================================
// supply.js — Stock levels, resupply orders
// ============================================================

const SUPPLY_PRICES = {
  beans:    8,
  milk:     5,
  muffin:   6,
  sandwich: 7,
  syrup:    4,
};
const SUPPLY_QTY = 5; // units per order
const DELIVERY_TIME = 30000; // 30 seconds

function tickSupplyOrders(dt) {
  for (let i = STATE.pendingOrders.length - 1; i >= 0; i--) {
    const order = STATE.pendingOrders[i];
    order.arrivesAt -= dt;
    if (order.arrivesAt <= 0) {
      STATE.stock[order.item] = (STATE.stock[order.item] || 0) + order.qty;
      STATE.pendingOrders.splice(i, 1);
      showFloatingText(STATE.player.pixelX, STATE.player.pixelY,
        `+${order.qty} ${order.item}`, '#2ecc71');
    }
  }
}

function isLowStock(item) {
  return (STATE.stock[item] || 0) <= 2;
}

function placeSupplyOrder(item) {
  const cost = SUPPLY_PRICES[item] * SUPPLY_QTY;
  if (STATE.coins < cost) {
    showFloatingText(STATE.player.pixelX, STATE.player.pixelY, '❌ Need more coins!', '#e74c3c');
    return false;
  }
  // Check if already ordered
  if (STATE.pendingOrders.some(o => o.item === item)) {
    showFloatingText(STATE.player.pixelX, STATE.player.pixelY, '⏳ Already ordered!', '#f5d79e');
    return false;
  }
  spendCoins(cost);
  STATE.pendingOrders.push({ item, qty: SUPPLY_QTY, arrivesAt: DELIVERY_TIME });
  showFloatingText(STATE.player.pixelX, STATE.player.pixelY,
    `Ordered ${item}! Arrives in 30s`, '#2ecc71');
  return true;
}

// ── Supply panel (opened from storage zone) ────────────────
// Icons for raw ingredients (beans/milk have no item icon, use simple pixel art)
const SUPPLY_ICONS = {
  beans:    'espresso',   // reuse espresso icon as a "bean/coffee" visual
  milk:     'latte',      // reuse latte icon (milky)
  muffin:   'muffin',
  sandwich: 'sandwich',
  syrup:    'latte',      // syrup looks similar to latte colour
};

function openSupplyPanel() {
  const items = Object.keys(SUPPLY_PRICES);
  let bodyHtml = '<div style="display:grid;gap:6px;">';
  for (const item of items) {
    const stock   = STATE.stock[item] ?? 0;
    const cost    = SUPPLY_PRICES[item] * SUPPLY_QTY;
    const pending = STATE.pendingOrders.some(o => o.item === item);
    const low     = isLowStock(item);
    const img     = itemIconDataURL(SUPPLY_ICONS[item] || item, 40);
    const borderCol = low ? '#e74c3c' : '#8b5e3c';
    const pendingEl = pending
      ? `<span style="font-size:11px;color:#f39c12;">⏳ Coming…</span>`
      : `<button class="game-btn" style="font-size:11px;padding:8px 10px;min-height:36px;"
           onclick="placeSupplyOrder('${item}');refreshSupplyPanel()">
           Order +${SUPPLY_QTY}<br><span style="color:#f5c800">${cost}¢</span>
         </button>`;
    bodyHtml += `
      <div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid #4a2c10;">
        <img src="${img}" width="36" height="36"
             style="image-rendering:pixelated;border:2px solid ${borderCol};border-radius:4px;flex-shrink:0">
        <div style="flex:1;">
          <b style="font-size:13px;">${item.toUpperCase()}</b>
          <div style="font-size:11px;margin-top:1px;color:${low?'#e74c3c':'#aaa'};">
            In stock: ${stock}${low?' ⚠️ LOW':''}
          </div>
        </div>
        ${pendingEl}
      </div>`;
  }
  bodyHtml += '</div>';
  openModal('RESUPPLY', bodyHtml, [{ label: 'CLOSE', action: closeModal }]);
}

function refreshSupplyPanel() {
  // Re-render the modal content if still open
  if (!document.getElementById('modal-overlay').classList.contains('hidden')) {
    openSupplyPanel();
  }
}
