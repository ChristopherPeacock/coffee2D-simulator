// ============================================================
// room.js — Tile-map layout and room rendering
// ============================================================

// Tile type constants
const T = {
  FLOOR: 0,
  WALL:  1,
  COUNTER: 2,
  TABLE:   3,
  CHAIR:   4,
  MACHINE: 5,
  BOARD:   6,
  STORAGE: 7,
  DOOR:    8,
  UPGRADE_BOARD: 9,
};

// Walkable tiles (COUNTER walkable so player can stand at it)
const WALKABLE     = new Set([T.FLOOR, T.DOOR, T.COUNTER]);
// Customer-only walkable (counter is a barrier for customers; CHAIR allows sitting)
const CUST_WALKABLE = new Set([T.FLOOR, T.DOOR, T.CHAIR]);

// Build the base tile map (16×12)
// Row 0 = top (wall row), Row 11 = bottom
function buildRoomMap() {
  const W = ROOM_W, H = ROOM_H;
  const map = [];
  for (let r = 0; r < H; r++) {
    map.push(new Array(W).fill(T.FLOOR));
  }

  // Top wall row
  for (let c = 0; c < W; c++) map[0][c] = T.WALL;
  // Side walls
  for (let r = 0; r < H; r++) {
    map[r][0]   = T.WALL;
    map[r][W-1] = T.WALL;
  }
  // Bottom wall
  for (let c = 0; c < W; c++) map[H-1][c] = T.WALL;

  // Door in bottom wall (center)
  map[H-1][7] = T.DOOR;
  map[H-1][8] = T.DOOR;

  // Row 1 = walkable back-of-house work corridor (behind the counter)
  // walls already set at col 0 and col 15; everything else is floor
  for (let c = 1; c <= W-2; c++) map[1][c] = T.FLOOR;

  // Counter row (row 2, cols 2–13) — with machines embedded
  for (let c = 2; c <= 13; c++) map[2][c] = T.COUNTER;

  // Coffee machine embedded in counter row 2, col 3
  map[2][3] = T.MACHINE;

  // Chopping board embedded in counter row 2, col 6
  map[2][6] = T.BOARD;

  // Storage shelf embedded in counter row 2, cols 10–11
  map[2][10] = T.STORAGE;
  map[2][11] = T.STORAGE;

  // Upgrade board embedded in counter row 2, col 13
  map[2][13] = T.UPGRADE_BOARD;

  // Tables and chairs (3 table clusters)
  // Table group 1: row 6, cols 3–4
  map[6][3] = T.TABLE; map[6][4] = T.TABLE;
  map[5][3] = T.CHAIR; map[5][4] = T.CHAIR;
  map[7][3] = T.CHAIR; map[7][4] = T.CHAIR;

  // Table group 2: row 6, cols 7–8
  map[6][7] = T.TABLE; map[6][8] = T.TABLE;
  map[5][7] = T.CHAIR; map[5][8] = T.CHAIR;
  map[7][7] = T.CHAIR; map[7][8] = T.CHAIR;

  // Table group 3 (unlocked at tableCount >= 3): row 6, cols 11–12
  map[6][11] = T.TABLE; map[6][12] = T.TABLE;
  map[5][11] = T.CHAIR; map[5][12] = T.CHAIR;
  map[7][11] = T.CHAIR; map[7][12] = T.CHAIR;

  return map;
}

let roomMap = buildRoomMap();

function rebuildRoomMap() {
  roomMap = buildRoomMap();
  // Hide third table cluster if tableCount < 3
  if (STATE.upgrades.tableCount < 3) {
    for (let c = 11; c <= 12; c++) {
      roomMap[6][c] = T.FLOOR;
      roomMap[5][c] = T.FLOOR;
      roomMap[7][c] = T.FLOOR;
    }
  }
}

function isTileWalkable(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= ROOM_W || ty >= ROOM_H) return false;
  return WALKABLE.has(roomMap[ty][tx]);
}

function isTileWalkableForCustomer(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= ROOM_W || ty >= ROOM_H) return false;
  return CUST_WALKABLE.has(roomMap[ty][tx]);
}

// BFS pathfinding — walkableCheck lets customers use a narrower set
function findPath(startX, startY, endX, endY, walkableCheck) {
  const canWalk = walkableCheck || isTileWalkable;
  if (!canWalk(endX, endY)) {
    const adj = getAdjacentWalkable(endX, endY, canWalk);
    if (!adj) return [];
    endX = adj.x; endY = adj.y;
  }
  const queue = [{ x: startX, y: startY, path: [] }];
  const visited = new Set([`${startX},${startY}`]);
  while (queue.length) {
    const { x, y, path } = queue.shift();
    if (x === endX && y === endY) return [...path, { x, y }];
    for (const [dx, dy] of [[0,-1],[0,1],[-1,0],[1,0]]) {
      const nx = x+dx, ny = y+dy;
      const key = `${nx},${ny}`;
      if (!visited.has(key) && canWalk(nx, ny)) {
        visited.add(key);
        queue.push({ x:nx, y:ny, path:[...path,{x,y}] });
      }
    }
  }
  return [];
}

function getAdjacentWalkable(tx, ty, canWalk) {
  const check = canWalk || isTileWalkable;
  for (const [dx, dy] of [[0,1],[0,-1],[-1,0],[1,0]]) {
    const nx = tx+dx, ny = ty+dy;
    if (check(nx, ny)) return { x:nx, y:ny };
  }
  return null;
}

// ── Render room ───────────────────────────────────────────
function renderRoom(ctx) {
  const tier = STATE.shopTier;
  const camX = STATE.camera.x, camY = STATE.camera.y;

  for (let r = 0; r < ROOM_H; r++) {
    for (let c = 0; c < ROOM_W; c++) {
      const wx = c * TILE - camX;
      const wy = r * TILE - camY;
      const tile = roomMap[r][c];

      switch(tile) {
        case T.WALL:
          drawWallTile(ctx, wx, wy, tier);
          break;
        case T.FLOOR:
        case T.DOOR:
          drawFloorTile(ctx, wx, wy, tier);
          if (tile === T.DOOR) drawDoor(ctx, wx/TILE, wy/TILE, true, 1);
          break;
        case T.COUNTER:
          drawFloorTile(ctx, wx, wy, tier);
          drawCounter(ctx, wx, wy, TILE);
          break;
        case T.TABLE:
          drawFloorTile(ctx, wx, wy, tier);
          drawTable(ctx, wx + 4, wy + 8);
          break;
        case T.CHAIR:
          drawFloorTile(ctx, wx, wy, tier);
          drawChair(ctx, wx + 8, wy + 6);
          break;
        case T.MACHINE:
          drawFloorTile(ctx, wx, wy, tier);
          drawCoffeeMachine(ctx, wx+6, wy+2, STATE.upgrades.coffeeMachineLevel);
          break;
        case T.BOARD:
          drawFloorTile(ctx, wx, wy, tier);
          drawChoppingBoard(ctx, wx+6, wy+4);
          break;
        case T.STORAGE:
          if (roomMap[r][c-1] !== T.STORAGE) { // Only draw once (left tile)
            drawFloorTile(ctx, wx, wy, tier);
            drawStorage(ctx, wx/TILE, wy/TILE);
          } else {
            drawFloorTile(ctx, wx, wy, tier);
          }
          break;
        case T.UPGRADE_BOARD:
          drawFloorTile(ctx, wx, wy, tier);
          drawUpgradeBoard(ctx, wx/TILE, wy/TILE);
          break;
        default:
          drawFloorTile(ctx, wx, wy, tier);
      }
    }
  }

  // Render spills on top of floor
  for (const spill of STATE.spills) {
    const wx = spill.tileX * TILE - camX;
    const wy = spill.tileY * TILE - camY;
    drawSpill(ctx, wx/TILE, wy/TILE, spill.progress);
  }
}

// Which tile is at this screen position?
function screenToTile(sx, sy) {
  return {
    tx: Math.floor((sx + STATE.camera.x) / TILE),
    ty: Math.floor((sy + STATE.camera.y) / TILE),
  };
}

// What interactable is near the player?
// Scans up to 2 tiles in each direction, prioritising stations over plain counter.
function getInteractableNearPlayer() {
  const px = STATE.player.tileX, py = STATE.player.tileY;

  // Priority order: specific stations first, counter/table last.
  // Check radius 1 then 2 for each direction.
  const offsets = [
    [0,-1],[0,1],[-1,0],[1,0],[0,0],
    [-1,-1],[1,-1],[-1,1],[1,1],
  ];

  let fallbackCounter = null;
  let fallbackTable   = null;

  for (const [dx, dy] of offsets) {
    const nx = px+dx, ny = py+dy;
    if (nx<0||ny<0||nx>=ROOM_W||ny>=ROOM_H) continue;
    const tile = roomMap[ny][nx];
    if (tile === T.MACHINE)       return { type:'machine',  tx:nx, ty:ny };
    if (tile === T.BOARD)         return { type:'board',    tx:nx, ty:ny };
    if (tile === T.STORAGE)       return { type:'storage',  tx:nx, ty:ny };
    if (tile === T.UPGRADE_BOARD) return { type:'upgrades', tx:nx, ty:ny };
    if (tile === T.COUNTER  && !fallbackCounter) fallbackCounter = { type:'counter', tx:nx, ty:ny };
    if (tile === T.TABLE    && !fallbackTable)   fallbackTable   = { type:'table',   tx:nx, ty:ny };
  }

  return fallbackCounter || fallbackTable || null;
}
