// ── Ball ────────────────────────────────────────────────────

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  BALL_RADIUS,
  BALL_SPEED,
  BALL_MAX_SPEED,
  COLORS,
} from './constants.js';

export class Ball {
  constructor() {
    this.radius = BALL_RADIUS;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.speed = BALL_SPEED;
    this.active = false; // attached to paddle when false
  }

  /** Position the ball on top of the paddle, centred */
  attachTo(paddle) {
    this.active = false;
    this.x = paddle.x + paddle.width / 2;
    this.y = paddle.y - this.radius - 1;
    this.vx = 0;
    this.vy = 0;
  }

  /** Launch the ball upward with a slight random angle */
  launch() {
    if (this.active) return;
    this.active = true;
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * (Math.PI / 6); // ±15 degrees
    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;
  }

  /** Per-frame movement and wall bouncing */
  update() {
    if (!this.active) return;

    this.x += this.vx;
    this.y += this.vy;

    // Left wall
    if (this.x - this.radius <= 0) {
      this.x = this.radius;
      this.vx = Math.abs(this.vx);
    }
    // Right wall
    if (this.x + this.radius >= CANVAS_WIDTH) {
      this.x = CANVAS_WIDTH - this.radius;
      this.vx = -Math.abs(this.vx);
    }
    // Top wall
    if (this.y - this.radius <= 0) {
      this.y = this.radius;
      this.vy = Math.abs(this.vy);
    }
  }

  /** Returns true when the ball has fallen below the screen */
  isBelowScreen() {
    return this.y - this.radius > CANVAS_HEIGHT;
  }

  /**
   * Bounce off the paddle, varying angle by hit position.
   * @param {import('./paddle.js').Paddle} paddle
   */
  bounceOffPaddle(paddle) {
    // Normalised hit (-1 = left edge, +1 = right edge)
    const hitPos = (this.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
    const maxAngle = Math.PI / 3; // 60°
    const angle = hitPos * maxAngle;

    const currentSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    this.vx = Math.sin(angle) * currentSpeed;
    this.vy = -Math.abs(Math.cos(angle) * currentSpeed);

    // Keep ball above paddle
    this.y = paddle.y - this.radius - 1;
  }

  /** Cap speed */
  clampSpeed() {
    const s = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (s > BALL_MAX_SPEED) {
      const ratio = BALL_MAX_SPEED / s;
      this.vx *= ratio;
      this.vy *= ratio;
    }
  }

  draw(ctx) {
    ctx.fillStyle = COLORS.ball;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // Small highlight to look 3-D
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(this.x - 2, this.y - 2, this.radius * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}
