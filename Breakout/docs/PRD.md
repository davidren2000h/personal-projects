# Product Requirements Document (PRD)

**Product Name:** Brick Breaker  
**Genre:** Arcade / Casual  
**Platform:** Web (HTML5 + JavaScript)  
**Target Audience:** Casual players, quick-play users, demo / learning projects

---

## 1. Overview

Brick Breaker is a classic arcade game inspired by Breakout / Arkanoid.  
The player controls a horizontal paddle at the bottom of the screen to bounce a ball upward and destroy bricks.  
The goal is to clear all bricks without losing all lives.  
This PRD defines the minimum viable product (MVP) and optional extensions.

---

## 2. Core Gameplay Loop

1. Game starts → ball rests on paddle
2. Player launches the ball
3. Ball moves and collides with:
   - Walls
   - Paddle
   - Bricks
4. Bricks are destroyed on collision
5. Player clears all bricks → win
6. Ball falls below paddle → lose one life
7. No lives left → game over

---

## 3. Game Objects

### 3.1 Paddle

- Moves horizontally only
- Controlled by:
  - Keyboard (Left / Right arrow or A / D)
  - Optional: mouse or touch
- Reflects the ball
- Reflection angle depends on hit position

**Properties:**
- Width
- Height
- Position (x, y)
- Speed

### 3.2 Ball

- Moves continuously with velocity vector
- Bounces off walls and paddle
- Destroys bricks on collision

**Properties:**
- Radius
- Position (x, y)
- Velocity (vx, vy)
- Speed (can increase per level)

### 3.3 Bricks

- Arranged in rows and columns
- Each brick is destroyed when hit (MVP)
- Optional: bricks with multiple hit points

**Properties:**
- Width
- Height
- Position
- Hit points (default = 1)
- Color (optional, based on strength)

### 3.4 Walls

- Left, right, and top boundaries
- Bottom boundary causes life loss

---

## 4. Game Rules

### 4.1 Win Condition

- All bricks are destroyed

### 4.2 Lose Condition

- Ball falls below the paddle
- Player loses one life
- Game ends when lives reach zero

### 4.3 Lives

- Default: 3 lives
- Remaining lives are displayed on screen

---

## 5. Controls

| Action            | Input              |
|-------------------|--------------------|
| Move paddle left  | Left Arrow / A     |
| Move paddle right | Right Arrow / D    |
| Launch ball       | Space              |
| Restart game      | R                  |

---

## 6. Scoring System

- Each brick destroyed: **+10 points**
- Optional:
  - Combo bonus for consecutive hits
  - Faster clear = higher score
- Score is displayed at the top of the screen.

---

## 7. Game States

The game must have a clear state machine:

| State       | Description                    |
|-------------|--------------------------------|
| INIT        | Game loaded, waiting to start  |
| READY       | Ball attached to paddle        |
| PLAYING     | Ball in motion                 |
| LIFE_LOST   | Ball lost, reset position      |
| WIN         | All bricks cleared             |
| GAME_OVER   | No lives left                  |

---

## 8. UI / HUD

- Score display
- Lives display
- Level indicator (optional)
- Messages:
  - "Press SPACE to start"
  - "Game Over"
  - "You Win!"

---

## 9. Technical Requirements

### 9.1 Architecture

- Single-page web app
- Game loop using `requestAnimationFrame`
- Canvas-based rendering

### 9.2 Core Systems

- Collision detection:
  - Ball ↔ Wall
  - Ball ↔ Paddle
  - Ball ↔ Brick
- Game loop (update → render)
- State management

---

## 10. Non-Goals (MVP)

The following are out of scope for the initial version:

- Multiplayer
- Sound effects
- Particle effects
- Physics engine
- Mobile optimization

---

## 11. Optional Extensions (Future)

- Power-ups:
  - Paddle expansion
  - Multi-ball
  - Slow motion
- Multiple levels
- Bricks with different strengths
- Sound effects & background music
- Touch / mobile support
- Level editor

---

## 12. Success Criteria

- Game runs smoothly at 60 FPS
- No collision glitches
- Player can clearly understand win / lose conditions
- Code is clean and easy to extend
