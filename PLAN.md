# ☕ Coffee2D Simulator — Feature Plan

A mobile-first 2D pixel art coffee shop simulator built with pure HTML, CSS, and JS.
Hosted on GitHub Pages. Save data via localStorage.

---

## Legend
- [x] Not started
- [x] Complete

---

## 🏗️ Foundation
- [x] PLAN.md feature checklist created
- [x] `index.html` — base shell, fullscreen canvas, no scroll
- [x] `css/style.css` — mobile-first, fullscreen, touch-optimised
- [x] `js/main.js` — entry point, boot sequence
- [x] `js/engine.js` — game loop (requestAnimationFrame), delta time
- [x] `js/state.js` — global game state object
- [x] `js/save.js` — localStorage save / load / reset
- [x] `_config.yml` — GitHub Pages config

---

## 🎨 Pixel Art & Rendering
- [x] `js/sprites.js` — programmatic pixel art drawn on canvas (no image files)
- [x] Player sprite (barista character, 16×16)
- [x] Customer sprites (3 variants, 16×16)
- [x] Shop floor, counter, tables, chairs
- [x] Coffee machine, grinder, chopping board equipment sprites
- [x] Spill / dirt tile sprites
- [x] Coin & star UI icons
- [x] Upgrade shop tiles (run-down → clean → fancy tiers)

---

## 🗺️ Shop Layout & Rendering
- [x] `js/room.js` — tile-map based room renderer
- [x] Run-down starting room (tier 0)
- [x] Upgrade tiers 1–3 (cleaner, fancier decor)
- [x] Counter zone, table zones, door zone, storage zone
- [x] Camera follows player (pan within room)

---

## 🕹️ Player & Controls (tap-to-move, fullscreen)
- [x] `js/player.js` — player entity, position, facing direction
- [x] Tap anywhere on canvas → player walks to tapped tile
- [x] Pathfinding (simple BFS on tile grid)
- [x] Player reaches tile → check for nearby interactable
- [x] `INTERACT` button (bottom-right) — context-sensitive action
- [x] `BACK` button (bottom-left) — cancel / close menu

---

## 👥 Customer AI
- [x] `js/customers.js` — customer spawn, queue, patience timer
- [x] Customers enter through door, join queue at counter
- [x] Patience bar renders above customer head
- [x] Customer orders random item from menu
- [x] Player delivers correct item → coins earned
- [x] Customer leaves happy / angry (affects star rating)
- [x] Customer spawn rate scales with shop tier

---

## ☕ Coffee & Food Making
- [x] `js/crafting.js` — recipe system, ingredient combining
- [x] Coffee machine interaction → brew coffee (tap minigame: tap at right moment)
- [x] Chopping board interaction → chop food (tap rapidly minigame)
- [x] Combine ingredients: e.g. milk + espresso = latte
- [x] Menu items: Espresso, Latte, Cappuccino, Muffin, Sandwich
- [x] Wrong combo → wasted ingredients
- [x] Crafted item held by player, delivered to customer / table

---

## 🌱 Beans & Resupply Orders
- [x] `js/supply.js` — stock levels for beans, milk, food items
- [x] Stock UI panel (tap INTERACT at storage zone)
- [x] Place resupply order → costs coins, arrives after timer
- [x] Low stock warning icon on HUD
- [x] Running out of beans → can't make coffee

---

## 🧹 Cleanup Minigame
- [x] `js/cleanup.js` — spill spawner, dirt tiles
- [x] Spills appear randomly at tables after customers leave
- [x] Player taps spill tile → enters scrub minigame (tap repeatedly)
- [x] Uncleaned spills reduce star rating over time
- [x] Mop upgrade reduces scrub taps required

---

## 💰 Coins, Rent & Economy
- [x] `js/economy.js` — coin balance, rent cycle, expenses
- [x] Earn coins per successful order
- [x] Rent due every in-game day (timer-based)
- [x] Failing to pay rent → game over screen
- [x] Daily summary screen (earnings, expenses, net)

---

## 🔧 Upgrades Shop
- [x] `js/upgrades.js` — upgrade tree, unlock conditions
- [x] Tap upgrade board in room → opens upgrade menu
- [x] Equipment upgrades: Better coffee machine, grinder, mop
- [x] Decor upgrades: New floor, walls, furniture (changes room tier)
- [x] Capacity upgrades: More tables, faster customer queue
- [x] Each upgrade has coin cost and star rating requirement

---

## ⭐ Star Rating System
- [x] `js/rating.js` — star score (1–5), live calculation
- [x] Factors: order accuracy, wait time, cleanliness, days survived
- [x] Star display on HUD (filled/empty pixel stars)
- [x] Milestone bonuses at 2★, 3★, 4★, 5★
- [x] Low rating (<2★ for 3 days) → shop closes, game over

---

## 🖥️ HUD & UI
- [x] `js/hud.js` — renders all overlay UI on canvas
- [x] Coin counter (top-left)
- [x] Star rating (top-center)
- [x] Day / time clock (top-right)
- [x] Stock warning icons (below top bar)
- [x] INTERACT button (bottom-right, large touch target)
- [x] BACK button (bottom-left, large touch target)
- [x] Context label above INTERACT (e.g. "Brew Coffee", "Deliver", "Order Supplies")

---

## 💾 Save System
- [x] `js/save.js` — stringify state → localStorage key `coffee2d_save`
- [x] Auto-save every 30 seconds and on day end
- [x] Load on page open
- [x] "New Game" wipes save after confirmation
- [x] Save includes: coins, day, rating, upgrades, stock levels

---

## 📱 Mobile & GitHub Pages
- [x] Viewport meta tag (no zoom, fullscreen)
- [x] Touch events wired (touchstart / touchend)
- [x] No horizontal scroll, canvas fills 100vw × 100vh
- [x] `_config.yml` for GitHub Pages
- [x] README with play link and instructions
