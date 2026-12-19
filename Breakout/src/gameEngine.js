// ── Game Engine ─────────────────────────────────────────────

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  POINTS_PER_BRICK,
  DEFAULT_LIVES,
  BALL_SPEED,
  BALL_SPEED_INCREMENT,
  STATE,
  COLORS,
} from './constants.js';
import { Input } from './input.js';
import { Paddle } from './paddle.js';
import { Ball } from './ball.js';
import { createBricks } from './brick.js';
import { circleRect } from './collision.js';
import { drawHUD, drawStateOverlay, BUTTONS } from './renderer.js';

export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    this.input = new Input(canvas);
    this.paddle = new Paddle();
    this.ball = new Ball();
    this.bricks = [];

    this.score = 0;
    this.lives = DEFAULT_LIVES;
    this.level = 1;
    this.state = STATE.INIT;

    this._boundLoop = this._loop.bind(this);
    this._lastTime = 0;

    this._initLevel();
  }

  // ── Lifecycle ──────────────────────────────────────────

  start() {
    this.state = STATE.READY;
    requestAnimationFrame(this._boundLoop);
  }

  _loop(timestamp) {
    // Fixed-step delta (capped to avoid spiral of death)
    const dt = Math.min((timestamp - this._lastTime) / 16.667, 2); // normalised to ~60fps
    this._lastTime = timestamp;

    this._update(dt);
    this._render();

    requestAnimationFrame(this._boundLoop);
  }

  // ── Init helpers ───────────────────────────────────────

  _initLevel() {
    this.bricks = createBricks(this.level);
    this.paddle.reset();
    this.ball.speed = BALL_SPEED + (this.level - 1) * BALL_SPEED_INCREMENT;
    this.ball.attachTo(this.paddle);
  }

  _resetAfterLifeLost() {
    this.paddle.reset();
    this.ball.attachTo(this.paddle);
    this.state = STATE.READY;
  }

  _restartGame() {
    this.score = 0;
    this.lives = DEFAULT_LIVES;
    this.level = 1;
    this._initLevel();
    this.state = STATE.READY;
  }

  // ── Update ─────────────────────────────────────────────

  _update(dt) {
    // Global restart key
    if (this.input.wasPressed('KeyR')) {
      this._restartGame();
      return;
    }

    switch (this.state) {
      case STATE.INIT:
      case STATE.READY:
        this.paddle.update(this.input);
        this.ball.attachTo(this.paddle);
        if (this.input.wasPressed('Space')) {
          this.ball.launch();
          this.state = STATE.PLAYING;
        }
        break;

      case STATE.PLAYING:
        this.paddle.update(this.input);
        this.ball.update();
        this._checkCollisions();
        this.ball.clampSpeed();

        // Ball fell
        if (this.ball.isBelowScreen()) {
          this.lives -= 1;
          if (this.lives <= 0) {
            this.state = STATE.GAME_OVER;
          } else {
            this.state = STATE.LIFE_LOST;
          }
        }

        // All bricks cleared
        if (this.bricks.every(b => !b.alive)) {
          this.state = STATE.WIN;
        }
        break;

      case STATE.LIFE_LOST:
        if (this.input.wasPressed('Space')) {
          this._resetAfterLifeLost();
        }
        break;

      case STATE.WIN:
        // Continue → next level
        if (this.input.wasClicked(BUTTONS.continue)) {
          this.level += 1;
          this._initLevel();
          this.state = STATE.READY;
        }
        // Quit → end game
        if (this.input.wasClicked(BUTTONS.quit)) {
          this.state = STATE.QUIT;
        }
        break;

      case STATE.GAME_OVER:
        // R to restart (handled above)
        break;

      case STATE.QUIT:
        // R to restart (handled above)
        break;
    }

    // Flush any unprocessed clicks at end of frame
    this.input.flushClicks();
  }

  // ── Collisions ─────────────────────────────────────────

  _checkCollisions() {
    const ball = this.ball;

    // Ball vs Paddle
    const side = circleRect(
      { x: ball.x, y: ball.y, radius: ball.radius },
      this.paddle.rect
    );
    if (side !== 'none' && ball.vy > 0) {
      ball.bounceOffPaddle(this.paddle);
    }

    // Ball vs Bricks
    for (const brick of this.bricks) {
      if (!brick.alive) continue;

      const hit = circleRect(
        { x: ball.x, y: ball.y, radius: ball.radius },
        brick.rect
      );
      if (hit === 'none') continue;

      brick.hit();
      if (!brick.alive) {
        this.score += POINTS_PER_BRICK;
      }

      // Reflect ball
      switch (hit) {
        case 'top':
        case 'bottom':
          ball.vy = -ball.vy;
          break;
        case 'left':
        case 'right':
          ball.vx = -ball.vx;
          break;
      }

      // Slight speed boost on hit
      const s = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
      const boost = 1.005;
      ball.vx = (ball.vx / s) * s * boost;
      ball.vy = (ball.vy / s) * s * boost;

      // Only handle one brick collision per frame to avoid tunnelling artefacts
      break;
    }
  }

  // ── Render ─────────────────────────────────────────────

  _render() {
    const ctx = this.ctx;

    // Background
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Bricks
    for (const brick of this.bricks) {
      brick.draw(ctx);
    }

    // Paddle
    this.paddle.draw(ctx);

    // Ball (don't draw when game over / quit)
    if (this.state !== STATE.GAME_OVER && this.state !== STATE.QUIT) {
      this.ball.draw(ctx);
    }

    // HUD
    drawHUD(ctx, this.score, this.lives, this.level);

    // State overlays
    if (this.state !== STATE.PLAYING) {
      drawStateOverlay(ctx, this.state, this.input.mousePos, this.score);
    }
  }
}
