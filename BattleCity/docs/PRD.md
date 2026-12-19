# Product Requirements Document (PRD)

## Project Name
**Tank Battle** (Classic-Style Top-Down Tank Game)

## Version
v1.0

## Author
David Ren

## Last Updated
Mar 2026

---

## 1. Overview
Tank Battle is a classic-style, top-down 2D tank action game inspired by retro console gameplay.
The player controls one (or two) tanks on a fixed-screen battlefield, eliminating enemy tanks while protecting a central base. The game emphasizes simple controls, deterministic rules, and fast-paced arcade-style gameplay.

The goal of this project is to create a fully playable single-player and local two-player game, suitable for running in a modern web browser.

---

## 2. Goals & Non-Goals

### 2.1 Goals
- Recreate the core gameplay loop of classic tank battle games
- Simple and responsive controls
- Deterministic, rule-based enemy behavior
- Clear win/lose conditions per level
- Modular architecture to allow future extensions (maps, enemies, power-ups)

### 2.2 Non-Goals
- Online multiplayer
- High-end graphics or 3D rendering
- Storyline or narrative content
- Mobile touch-first optimization (desktop keyboard first)

---

## 3. Target Platform
- **Platform:** Web Browser
- **Technology (suggested, not mandatory):**
  - HTML5 + Canvas
  - JavaScript / TypeScript
  - Optional framework: Phaser, PixiJS, or pure Canvas
- **Input:** Keyboard

---

## 4. Game Modes

### 4.1 Single Player Mode
- One player-controlled tank
- AI-controlled enemy tanks
- Objective: Destroy all enemy tanks while protecting the base

### 4.2 Two Player Mode (Local Co-op)
- Two player-controlled tanks on the same map
- Shared objective and shared base
- Friendly fire can be enabled or disabled (configurable)

---

## 5. Core Gameplay Loop
1. Start level
2. Enemy tanks spawn from predefined spawn points
3. Player(s) maneuver tanks and shoot bullets
4. Enemy tanks attempt to reach or destroy the base
5. Level ends when:
   - All enemy tanks are destroyed → **Win**
   - Base is destroyed → **Game Over**
   - All player tanks lose all lives → **Game Over**

---

## 6. Controls

### Player 1
- **Move:** W / A / S / D
- **Shoot:** Space

### Player 2 (Optional)
- **Move:** Arrow Keys
- **Shoot:** Enter

---

## 7. Map & Environment

### 7.1 Map Structure
- Fixed-size grid-based map (e.g., 13 × 13 tiles)
- Single-screen (no scrolling)
- Tile-based collision detection

### 7.2 Tile Types

| Tile Type   | Description                         | Destroyable |
|-------------|-------------------------------------|-------------|
| Brick Wall  | Blocks movement and bullets         | Yes         |
| Steel Wall  | Blocks movement and bullets         | No          |
| Grass       | Decorative, hides tanks visually    | No          |
| Water       | Blocks movement, bullets pass over  | No          |
| Empty       | Free movement                       | N/A         |

---

## 8. Base (Headquarters)
- Located at the bottom center of the map
- Represented by a special tile
- If hit by any bullet → **Immediate Game Over**
- Can be temporarily reinforced by power-ups

---

## 9. Tanks

### 9.1 Player Tank
- Movement: 4-directional (up, down, left, right)
- One bullet on screen at a time (default)
- Has limited lives (e.g., 3)

### 9.2 Enemy Tanks
Enemy tanks are AI-controlled and spawn from the top of the map.

**Enemy Types (v1.0)**
- **Basic Tank:** Slow movement, slow shooting
- **Fast Tank:** Fast movement, weak armor
- **Armored Tank:** Requires multiple hits to destroy

(Exact balancing values are configurable constants.)

---

## 10. Shooting & Combat
- Bullets travel in straight lines
- Bullets collide with:
  - Walls
  - Tanks
  - Base
- Bullet speed is constant per tank type
- Only one active bullet per tank unless upgraded

---

## 11. Power-Ups
Power-ups randomly drop when specific enemy tanks are destroyed.

**Supported Power-Ups (v1.0)**

| Power-Up    | Effect                                          |
|-------------|--------------------------------------------------|
| Star        | Upgrade player tank (faster bullets, more bullets)|
| Shield      | Temporary invulnerability                        |
| Bomb        | Instantly destroy all enemies on screen          |
| Base Shield | Temporarily reinforce base with steel walls      |
| Extra Life  | +1 life                                          |

Power-ups disappear after a timeout if not collected.

---

## 12. Enemy Spawning
- Each level has a fixed number of enemy tanks (e.g., 20)
- Maximum number of enemies active on screen at the same time (e.g., 4)
- Spawn points are predefined and visible

---

## 13. Level Progression
- Levels increase difficulty by:
  - Faster enemy movement
  - Smarter AI (more aggressive base targeting)
  - More armored enemies
- Maps can be predefined or procedurally generated (future extension)

---

## 14. Scoring System
- Destroying enemies grants points
- Different enemy types yield different scores
- Score persists across levels until game over

---

## 15. Game States
The game must explicitly manage the following states:
1. Main Menu
2. Mode Selection (1P / 2P)
3. Playing
4. Paused
5. Level Complete
6. Game Over

---

## 16. Audio & Visuals (Minimal)

### Visual Style
- Pixel-art or simple vector graphics
- Top-down perspective
- Clear visual distinction between tiles

### Audio (Optional v1.0)
- Shooting sound
- Explosion sound
- Game over sound

---

## 17. Performance & Constraints
- Stable 60 FPS on modern browsers
- Deterministic physics (no floating-point drift issues)
- No memory leaks during long play sessions

---

## 18. Future Extensions (Out of Scope for v1.0)
- Map editor
- Online multiplayer
- Boss enemies
- Mobile touch controls
- Replay / recording system
