// ============================================================
// customers.js — Customer AI: spawn, queue, patience, delivery
// ============================================================

const MENU = ['espresso', 'latte', 'cappuccino', 'muffin', 'sandwich'];
const PATIENCE_BASE = 25000; // ms
const SPAWN_INTERVAL_BASE = 12000; // ms

let spawnTimer = 0;

function getSpawnInterval() {
  // Faster spawns as tier/stars increase
  const tier = STATE.shopTier;
  return Math.max(5000, SPAWN_INTERVAL_BASE - tier * 2000 - (STATE.stars - 1) * 800);
}

function getPatience() {
  return PATIENCE_BASE + STATE.upgrades.coffeeMachineLevel * 3000;
}

function spawnCustomer() {
  const id = STATE.nextCustomerId++;
  const variant = Math.floor(Math.random() * 3);
  const order = MENU[Math.floor(Math.random() * MENU.length)];
  STATE.customers.push({
    id,
    variant,
    order,
    state: 'entering',  // entering | waiting | served | leaving
    patience: getPatience(),
    patienceMax: getPatience(),
    tileX: 7,
    tileY: ROOM_H - 2,
    pixelX: 7 * TILE + TILE/2,
    pixelY: (ROOM_H - 2) * TILE + TILE/2,
    path: [],
    targetTileX: 7,
    targetTileY: ROOM_H - 2,
    seatTile: null,
    servedItem: null,
    leaveTimer: 0,
    satisfied: false,
  });
}

// ── Find unoccupied chair tiles in the current room ───────
function getAvailableChairs() {
  const occupied = new Set(
    STATE.customers
      .filter(c => c.seatTile)
      .map(c => `${c.seatTile.x},${c.seatTile.y}`)
  );
  const chairs = [];
  for (let r = 0; r < ROOM_H; r++) {
    for (let c = 0; c < ROOM_W; c++) {
      if (roomMap[r][c] === T.CHAIR && !occupied.has(`${c},${r}`)) {
        chairs.push({ x: c, y: r });
      }
    }
  }
  return chairs;
}

function assignCustomerSeat(c) {
  const available = getAvailableChairs();
  if (available.length === 0) {
    // No free seats — customer turns away angry
    c.state = 'leaving';
    c.satisfied = false;
    STATE.angryToday++;
    STATE.starFactors.speed = Math.max(0.5, STATE.starFactors.speed - 0.05);
    c.path = findPath(c.tileX, c.tileY, 7, ROOM_H - 2, isTileWalkableForCustomer).slice(1);
    showFloatingText(c.pixelX, c.pixelY, 'Full! 😤', '#e74c3c');
    return;
  }
  // Pick the closest available chair
  let best = available[0], bestDist = Infinity;
  for (const ch of available) {
    const d = Math.abs(ch.x - c.tileX) + Math.abs(ch.y - c.tileY);
    if (d < bestDist) { bestDist = d; best = ch; }
  }
  c.seatTile = best;
  c.path = findPath(c.tileX, c.tileY, best.x, best.y, isTileWalkableForCustomer).slice(1);
  c.state = 'waiting';
}

function updateCustomers(dt) {
  // Spawn only when open and chairs are available
  if (STATE.phase === 'play' && getAvailableChairs().length > 0) {
    spawnTimer += dt;
    if (spawnTimer >= getSpawnInterval()) {
      spawnTimer = 0;
      spawnCustomer();
    }
  }

  for (let i = STATE.customers.length - 1; i >= 0; i--) {
    const c = STATE.customers[i];

    // Move along path
    if (c.path.length > 0) {
      const next = c.path[0];
      const tx = next.x * TILE + TILE/2;
      const ty = next.y * TILE + TILE/2;
      const dx = tx - c.pixelX, dy = ty - c.pixelY;
      const dist = Math.sqrt(dx*dx + dy*dy);
      const step = 2.0 * TILE * dt / 1000;
      if (dist <= step) {
        c.pixelX = tx; c.pixelY = ty;
        c.tileX = next.x; c.tileY = next.y;
        c.path.shift();
        if (c.path.length === 0 && c.state === 'entering') {
          assignCustomerSeat(c);
        }
      } else {
        c.pixelX += (dx/dist)*step;
        c.pixelY += (dy/dist)*step;
      }
      continue;
    }

    if (c.state === 'entering') {
      assignCustomerSeat(c);
    }

    if (c.state === 'waiting') {
      c.patience -= dt;
      if (c.patience <= 0) {
        // Lost patience — leave angry
        c.state = 'leaving';
        c.satisfied = false;
        STATE.angryToday++;
        STATE.starFactors.speed = Math.max(0.5, STATE.starFactors.speed - 0.1);
        c.path = findPath(c.tileX, c.tileY, 7, ROOM_H - 2, isTileWalkableForCustomer).slice(1);
        showFloatingText(c.pixelX, c.pixelY, '😤 -5', '#e74c3c');
        addCoins(-0); // no penalty, just no reward
      }
    }

    if (c.state === 'leaving') {
      c.leaveTimer += dt;
      if (c.leaveTimer > 2000 || (c.tileX === 7 && c.tileY >= ROOM_H - 2)) {
        STATE.customers.splice(i, 1);
      }
    }
  }
}

function serveCustomer(customer, item) {
  if (customer.order === item.type) {
    customer.state = 'leaving';
    customer.satisfied = true;
    STATE.satisfiedToday++;
    const reward = getOrderReward(customer.order, customer.patience / customer.patienceMax);
    addCoins(reward);
    STATE.starFactors.orders = Math.min(2, STATE.starFactors.orders + 0.05);
    showFloatingText(customer.pixelX, customer.pixelY, `+${reward}¢`, '#f5c800');
    customer.path = findPath(customer.tileX, customer.tileY, 7, ROOM_H-2, isTileWalkableForCustomer).slice(1);
  } else {
    // Wrong item
    showFloatingText(customer.pixelX, customer.pixelY, '❌ Wrong!', '#e74c3c');
    STATE.starFactors.orders = Math.max(0.5, STATE.starFactors.orders - 0.08);
  }
}

function getOrderReward(order, patienceRatio) {
  const base = { espresso:12, latte:15, cappuccino:14, muffin:10, sandwich:13 };
  const b = base[order] || 12;
  const bonus = Math.round(b * 0.5 * patienceRatio); // tip scales with speed
  return b + bonus;
}

function getCustomerAtTile(tx, ty) {
  return STATE.customers.find(c =>
    c.state === 'waiting' &&
    Math.abs(c.tileX - tx) <= 1 &&
    Math.abs(c.tileY - ty) <= 1
  ) || null;
}

function renderCustomers(ctx) {
  const camX = STATE.camera.x, camY = STATE.camera.y;
  for (const c of STATE.customers) {
    const sx = c.pixelX - camX;
    const sy = c.pixelY - camY;
    drawCustomer(ctx, sx, sy, c.variant);
    if (c.state === 'waiting') {
      drawPatienceBar(ctx, sx, sy - 22, c.patience / c.patienceMax);
      drawOrderBubble(ctx, sx, sy, c.order);
    }
  }
}

// ── Floating text feedback ────────────────────────────────
const floatingTexts = [];
function showFloatingText(worldX, worldY, text, color='#f5d79e') {
  floatingTexts.push({ worldX, worldY, text, color, life: 1500, maxLife: 1500 });
}

function updateFloatingTexts(dt) {
  for (let i = floatingTexts.length-1; i>=0; i--) {
    floatingTexts[i].life -= dt;
    if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
  }
}

function renderFloatingTexts(ctx) {
  const camX = STATE.camera.x, camY = STATE.camera.y;
  for (const ft of floatingTexts) {
    const ratio = ft.life / ft.maxLife;
    ctx.globalAlpha = ratio;
    ctx.fillStyle = ft.color;
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.worldX - camX, ft.worldY - camY - (1-ratio)*30);
  }
  ctx.globalAlpha = 1;
}
