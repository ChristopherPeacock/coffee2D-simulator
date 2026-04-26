// ============================================================
// cleanup.js — Spill spawning and cleanup minigame trigger
// ============================================================

const SPILL_CHANCE_PER_CUSTOMER = 0.4; // 40% chance per served customer
const MAX_SPILLS = 8;

function maybeSpawnSpill(tileX, tileY) {
  if (STATE.spills.length >= MAX_SPILLS) return;
  if (Math.random() > SPILL_CHANCE_PER_CUSTOMER) return;
  // Don't duplicate spills on same tile
  if (STATE.spills.some(s => s.tileX === tileX && s.tileY === tileY)) return;
  STATE.spills.push({ tileX, tileY, progress: 0 });
}

function tickSpills(dt) {
  for (const spill of STATE.spills) {
    // Spills get worse over time (progress 0→1 over 60s)
    spill.progress = Math.min(1, spill.progress + dt / 60000);
  }
  // Cleanliness rating factor
  const ratio = 1 - STATE.spills.length / MAX_SPILLS;
  STATE.starFactors.cleanliness = 0.5 + ratio * 1.5;
}

function cleanSpill(spill) {
  const idx = STATE.spills.indexOf(spill);
  if (idx !== -1) {
    STATE.spills.splice(idx, 1);
    STATE.starFactors.cleanliness = Math.min(2, STATE.starFactors.cleanliness + 0.1);
    showFloatingText(spill.tileX * TILE + TILE/2, spill.tileY * TILE + TILE/2,
      '✨ Clean!', '#2ecc71');
  }
}

function tryCleanSpillAtPlayer() {
  const p = STATE.player;
  const spill = STATE.spills.find(s => s.tileX === p.tileX && s.tileY === p.tileY);
  if (spill) {
    startScrubMinigame(spill, () => cleanSpill(spill));
  }
}
