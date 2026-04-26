# ☕ Coffee2D Simulator

A mobile-first 2D pixel-art coffee shop simulator built with pure HTML, CSS & JavaScript — no frameworks, no build tools.

## 🎮 How to Play
1. Open `index.html` in a browser (or serve via GitHub Pages)
2. **TAP** the floor to walk to any tile
3. Walk near a machine and press **INTERACT**
4. Brew coffee, chop food, serve customers, clean spills
5. Pay rent every 3 days — don't go broke!
6. Upgrade your shop to earn more stars ⭐

## 🕹️ Controls
| Action | How |
|---|---|
| Move | Tap anywhere on screen |
| Interact | INTERACT button (bottom-right) |
| Cancel / Back | BACK button (bottom-left) |
| Minigame tap | Tap screen OR INTERACT button |

## 📁 Structure
```
index.html
css/style.css
js/
  state.js      — global game state
  save.js       — localStorage persistence
  sprites.js    — pixel art drawing helpers
  room.js       — tile-map & room rendering
  player.js     — movement, tap-to-move, pathfinding
  customers.js  — AI, patience, order delivery
  crafting.js   — brew/chop/scrub minigames
  supply.js     — stock & resupply orders
  cleanup.js    — spill system
  economy.js    — coins, rent, daily cycle
  upgrades.js   — upgrade tree
  rating.js     — star rating
  hud.js        — HUD, modal system
  engine.js     — game loop, input
  main.js       — entry point, interaction wiring
```

## 🚀 GitHub Pages
Push to a repo → Settings → Pages → Deploy from branch `main` → root `/`

Play at: `https://<username>.github.io/<repo>/`
