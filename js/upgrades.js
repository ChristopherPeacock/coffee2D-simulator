// ============================================================
// upgrades.js — Upgrade tree and upgrade shop panel
// ============================================================

const UPGRADE_DEFS = [
  {
    id: 'coffeeMachineLevel',
    label: '☕ Coffee Machine Lv2',
    desc: 'Brew faster, fewer taps needed',
    cost: 80,
    starReq: 1.5,
    maxLevel: 2,
    apply: () => STATE.upgrades.coffeeMachineLevel++,
  },
  {
    id: 'coffeeMachineLevel2',
    realId: 'coffeeMachineLevel',
    label: '☕ Coffee Machine Lv3',
    desc: 'Max brew speed, patient customers',
    cost: 160,
    starReq: 3.0,
    maxLevel: 2,
    apply: () => STATE.upgrades.coffeeMachineLevel++,
  },
  {
    id: 'grinderLevel',
    label: '⚙️ Grinder Upgrade',
    desc: 'Espresso quality +1, +2¢ per order',
    cost: 60,
    starReq: 1.0,
    maxLevel: 2,
    apply: () => STATE.upgrades.grinderLevel++,
  },
  {
    id: 'mopLevel',
    label: '🧹 Better Mop',
    desc: 'Fewer taps to clean spills',
    cost: 40,
    starReq: 1.0,
    maxLevel: 2,
    apply: () => STATE.upgrades.mopLevel++,
  },
  {
    id: 'tableCount',
    label: '🪑 Extra Table',
    desc: 'Serve more customers at once',
    cost: 100,
    starReq: 2.0,
    maxLevel: 3,
    apply: () => { STATE.upgrades.tableCount++; rebuildRoomMap(); },
  },
  {
    id: 'decor',
    label: '🎨 Decor Upgrade',
    desc: 'Improves shop tier & star potential',
    cost: 120,
    starReq: 2.0,
    maxLevel: 3,
    apply: () => { STATE.upgrades.decor++; STATE.shopTier = Math.min(3, STATE.upgrades.decor); },
  },
];

function getUpgradeLevel(def) {
  if (def.realId) return STATE.upgrades[def.realId];
  return STATE.upgrades[def.id];
}

function isUpgradePurchased(def) {
  const current = getUpgradeLevel(def);
  if (def.id === 'coffeeMachineLevel')  return current >= 1;
  if (def.id === 'coffeeMachineLevel2') return current >= 2;
  return current >= def.maxLevel;
}

function canBuyUpgrade(def) {
  if (isUpgradePurchased(def)) return false;
  if (STATE.coins < def.cost) return false;
  if (STATE.stars < def.starReq) return false;
  // Prerequisite: Lv3 machine requires Lv2
  if (def.id === 'coffeeMachineLevel2' && STATE.upgrades.coffeeMachineLevel < 1) return false;
  return true;
}

function buyUpgrade(defId) {
  const def = UPGRADE_DEFS.find(d => d.id === defId);
  if (!def || !canBuyUpgrade(def)) return;
  spendCoins(def.cost);
  def.apply();
  showFloatingText(STATE.player.pixelX, STATE.player.pixelY,
    `✅ ${def.label}`, '#2ecc71');
  openUpgradesPanel(); // Refresh
}

function openUpgradesPanel() {
  let body = '<div style="display:grid;gap:8px;">';
  for (const def of UPGRADE_DEFS) {
    const bought = isUpgradePurchased(def);
    const canBuy = canBuyUpgrade(def);
    const lvl = getUpgradeLevel(def);
    const starStr = `${def.starReq}★`;
    let statusColor = bought ? '#27ae60' : canBuy ? '#f5d79e' : '#888';
    body += `
      <div style="padding:8px 0;border-bottom:1px solid #4a2c10;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div>
            <b style="color:${statusColor}">${def.label}</b>
            <div style="font-size:11px;color:#aaa;margin-top:2px">${def.desc}</div>
            <div style="font-size:11px;color:#888;margin-top:2px">Req: ${starStr} | Cost: ${def.cost}¢</div>
          </div>
          ${bought
            ? '<span style="color:#27ae60;font-size:20px;">✅</span>'
            : `<button class="game-btn" style="font-size:11px;padding:8px 10px;min-height:36px;" ${canBuy?'':'disabled style="opacity:0.4"'}
                onclick="buyUpgrade('${def.id}')">BUY</button>`
          }
        </div>
      </div>`;
  }
  body += '</div>';

  openModal('🔧 UPGRADES', body, [
    { label: 'CLOSE', action: closeModal }
  ]);
}
