// ============================================================
// player.js — Player entity, movement, tap-to-move
// ============================================================

const MOVE_SPEED = 3.0; // tiles per second

function initPlayer() {
  STATE.player.pixelX = STATE.player.tileX * TILE + TILE/2;
  STATE.player.pixelY = STATE.player.tileY * TILE + TILE/2;
}

function updatePlayer(dt) {
  const p = STATE.player;
  if (p.path.length === 0) {
    p.moving = false;
    return;
  }
  p.moving = true;
  const next = p.path[0];
  const targetPX = next.x * TILE + TILE/2;
  const targetPY = next.y * TILE + TILE/2;

  const dx = targetPX - p.pixelX;
  const dy = targetPY - p.pixelY;
  const dist = Math.sqrt(dx*dx + dy*dy);
  const step = MOVE_SPEED * TILE * dt / 1000;

  // Update facing
  if (Math.abs(dx) > Math.abs(dy)) {
    p.facing = dx > 0 ? 'right' : 'left';
  } else {
    p.facing = dy > 0 ? 'down' : 'up';
  }

  if (dist <= step) {
    p.pixelX = targetPX;
    p.pixelY = targetPY;
    p.tileX  = next.x;
    p.tileY  = next.y;
    p.path.shift();
    if (p.path.length === 0) {
      p.moving = false;
      onPlayerReachedDestination();
    }
  } else {
    p.pixelX += (dx/dist) * step;
    p.pixelY += (dy/dist) * step;
  }
}

function onPlayerReachedDestination() {
  // After arriving, refresh interact context
  refreshInteractContext();
}

function movePlayerTo(tileX, tileY) {
  const p = STATE.player;
  const path = findPath(p.tileX, p.tileY, tileX, tileY);
  if (path.length > 1) {
    p.path = path.slice(1); // skip current tile
    p.moving = true;
  }
}

function renderPlayer(ctx) {
  const p = STATE.player;
  const camX = STATE.camera.x, camY = STATE.camera.y;
  const sx = p.pixelX - camX;
  const sy = p.pixelY - camY;
  drawPlayer(ctx, sx, sy, p.facing);
  if (p.heldItem) drawHeldItem(ctx, sx, sy, p.heldItem);
}

// ── Camera follow ─────────────────────────────────────────
function updateCamera(canvasW, canvasH) {
  const p = STATE.player;
  const roomPixelW = ROOM_W * TILE;
  const roomPixelH = ROOM_H * TILE;
  const worldH = canvasH - HUD_TOP; // usable height below HUD
  let cx = p.pixelX - canvasW / 2;
  let cy = p.pixelY - worldH / 2;
  cx = Math.max(0, Math.min(cx, Math.max(0, roomPixelW - canvasW)));
  cy = Math.max(0, Math.min(cy, Math.max(0, roomPixelH - worldH)));
  STATE.camera.x = cx;
  STATE.camera.y = cy;
}

// ── Tap input ─────────────────────────────────────────────
function onCanvasTap(sx, sy) {
  if (STATE.phase !== 'play') return;
  if (STATE.minigame) return; // minigame handles its own taps

  // Check if tap is on a spill — start cleanup
  const { tx, ty } = screenToTile(sx, sy);
  const spill = STATE.spills.find(s => s.tileX === tx && s.tileY === ty);
  if (spill) {
    movePlayerTo(tx, ty);
    STATE.player._pendingSpill = spill;
    return;
  }

  movePlayerTo(tx, ty);
}
