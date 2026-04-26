// ============================================================
// state.js — Global game state
// All runtime state lives here. Save/load only persists
// the subset defined in save.js.
// ============================================================

const STATE = {
  // ── Meta ──────────────────────────────────────────────────
  phase: 'boot',       // boot | play | closed | minigame | gameover
  day: 1,
  timeOfDay: 0,        // 0-1 progress through open phase
  closedTimeOfDay: 0,  // 0-1 progress through closed phase
  dayLengthMs: 120000, // 2 real minutes = open trading period
  closedLengthMs: 60000, // 1 real minute = closed/rest period
  paused: false,

  // ── Economy ───────────────────────────────────────────────
  coins: 80,
  totalEarned: 0,
  totalSpent: 0,
  coinsEarnedToday: 0,

  // Daily bills — scale with shopTier
  bills: {
    rent:        { label: '🏠 Rent',          baseCost: 30, everyDays: 3,  lastPaidDay: 0 },
    electric:    { label: '⚡ Electricity',    baseCost: 10, everyDays: 1,  lastPaidDay: 0 },
    water:       { label: '💧 Water',          baseCost: 6,  everyDays: 2,  lastPaidDay: 0 },
    insurance:   { label: '📋 Insurance',      baseCost: 8,  everyDays: 5,  lastPaidDay: 0 },
    staff:       { label: '👷 Staff Wages',    baseCost: 20, everyDays: 3,  lastPaidDay: 0 },
    wifi:        { label: '📶 Wi-Fi',          baseCost: 5,  everyDays: 7,  lastPaidDay: 0 },
    garbage:     { label: '🗑️ Garbage',        baseCost: 4,  everyDays: 4,  lastPaidDay: 0 },
  },

  // ── Shop ──────────────────────────────────────────────────
  shopTier: 0,         // 0=rundown 1=decent 2=nice 3=fancy
  stars: 1.0,          // 1.0–5.0
  starFactors: { orders: 1, cleanliness: 1, speed: 1 },

  // ── Player ────────────────────────────────────────────────
  player: {
    tileX: 5,
    tileY: 1,    // starts behind the counter in the work corridor
    pixelX: 0,   // computed from tile
    pixelY: 0,
    targetTileX: 5,
    targetTileY: 1,
    path: [],
    moving: false,
    facing: 'down',  // up down left right
    heldItem: null,  // null | { type, name }
    speed: 2.5,      // tiles per second
  },

  // ── Camera ────────────────────────────────────────────────
  camera: { x: 0, y: 0 },

  // ── Customers ─────────────────────────────────────────────
  customers: [],
  nextCustomerId: 1,
  satisfiedToday: 0,
  angryToday: 0,

  // ── Supply / Stock ────────────────────────────────────────
  stock: {
    beans:    10,
    milk:     8,
    muffin:   4,
    sandwich: 3,
    syrup:    5,
  },
  pendingOrders: [],   // [{ item, qty, arrivesAt }]

  // ── Crafting queue ────────────────────────────────────────
  brewingItem: null,   // { recipe, progress 0-1, startTime }

  // ── Spills ────────────────────────────────────────────────
  spills: [],          // [{ tileX, tileY, progress 0-1 }]

  // ── Upgrades ──────────────────────────────────────────────
  upgrades: {
    coffeeMachineLevel: 0,   // 0-2
    grinderLevel:       0,
    mopLevel:           0,
    tableCount:         2,
    decor:              0,
  },

  // ── Active minigame ───────────────────────────────────────
  minigame: null,
  // { type:'brew'|'chop'|'scrub', progress, taps, required, onComplete, onFail }

  // ── Interaction context ───────────────────────────────────
  interactTarget: null, // what INTERACT button will do
};

// Tile size in pixels (logical)
const TILE = 32;

// Room dimensions in tiles
const ROOM_W = 16;
const ROOM_H = 12;

// Pixels reserved at top for HUD — world is rendered below this
const HUD_TOP = 50;
