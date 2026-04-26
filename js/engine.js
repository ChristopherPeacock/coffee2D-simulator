// ============================================================
// engine.js — Game loop, canvas resize, input routing
// ============================================================

let canvas, ctx;
let lastTime = 0;
let canvasW = 0, canvasH = 0;

function initEngine() {
  canvas = document.getElementById('gameCanvas');
  ctx    = canvas.getContext('2d');
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Touch / click input
  canvas.addEventListener('touchstart', onCanvasTouch, { passive: false });
  canvas.addEventListener('click',      onCanvasClick);

  // Prevent default touch scroll/zoom
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

  requestAnimationFrame(gameLoop);
}

function resizeCanvas() {
  canvasW = canvas.width  = window.innerWidth;
  canvasH = canvas.height = window.innerHeight;
}

function gameLoop(timestamp) {
  const dt = Math.min(100, timestamp - lastTime); // cap dt at 100ms
  lastTime = timestamp;

  if (!STATE.paused && (STATE.phase === 'play' || STATE.phase === 'closed')) {
    tickAutoSave(dt);
    updatePlayer(dt);
    updateCamera(canvasW, canvasH);
    tickSupplyOrders(dt);
    tickSpills(dt);
    updateFloatingTexts(dt);
    refreshInteractContext();

    if (STATE.phase === 'play') {
      updateCustomers(dt);
      tickDay(dt);
      recalcRating();
      checkMilestones();
    } else {
      tickClosed(dt); // counts down, auto-reopens
    }
  } else if (STATE.phase === 'minigame') {
    updateMinigame(dt);
  }

  render();
  requestAnimationFrame(gameLoop);
}

function render() {
  ctx.clearRect(0, 0, canvasW, canvasH);

  if (STATE.phase === 'boot' || STATE.phase === 'gameover') return;

  // Push world down below the HUD bar
  ctx.save();
  ctx.translate(0, HUD_TOP);
  renderRoom(ctx);
  renderCustomers(ctx);
  renderPlayer(ctx);
  renderFloatingTexts(ctx);
  ctx.restore();

  if (STATE.phase === 'minigame') {
    renderMinigame(ctx, canvasW, canvasH);
  }

  renderHUD(ctx, canvasW, canvasH);
}

// ── Input handling ────────────────────────────────────────
function onCanvasTouch(e) {
  e.preventDefault();
  const touch = e.changedTouches[0];
  const rect  = canvas.getBoundingClientRect();
  const sx = touch.clientX - rect.left;
  const sy = touch.clientY - rect.top - HUD_TOP; // offset for HUD
  handleCanvasInput(sx, sy);
}

function onCanvasClick(e) {
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top - HUD_TOP; // offset for HUD
  handleCanvasInput(sx, sy);
}

function handleCanvasInput(sx, sy) {
  if (STATE.phase === 'minigame') {
    onMinigameTap();
    return;
  }
  if (STATE.phase === 'play' || STATE.phase === 'closed') {
    onCanvasTap(sx, sy);
  }
}
