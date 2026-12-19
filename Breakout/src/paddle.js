// ── Paddle ──────────────────────────────────────────────────

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PADDLE_WIDTH,
  PADDLE_HEIGHT,
  PADDLE_SPEED,
  PADDLE_Y_OFFSET,
  COLORS,
} from './constants.js';

export class Paddle {
  constructor() {
    this.width = PADDLE_WIDTH;
    this.height = PADDLE_HEIGHT;
    this.speed = PADDLE_SPEED;
    this.x = (CANVAS_WIDTH - this.width) / 2;
    this.y = CANVAS_HEIGHT - PADDLE_Y_OFFSET;
  }

  /** Reset paddle to centre */
  reset() {
    this.x = (CANVAS_WIDTH - this.width) / 2;
  }

  /** Move based on input */
  update(input) {
    if (input.isDown('ArrowLeft') || input.isDown('KeyA')) {
      this.x -= this.speed;
    }
    if (input.isDown('ArrowRight') || input.isDown('KeyD')) {
      this.x += this.speed;
    }
    // Clamp within canvas
    this.x = Math.max(0, Math.min(CANVAS_WIDTH - this.width, this.x));
  }

  /** @returns {{ x: number, y: number, w: number, h: number }} */
  get rect() {
    return { x: this.x, y: this.y, w: this.width, h: this.height };
  }

  draw(ctx) {
    const r = 6; // corner radius
    ctx.fillStyle = COLORS.paddle;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.width, this.height, r);
    ctx.fill();

    // Glossy highlight
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.roundRect(this.x + 4, this.y + 2, this.width - 8, this.height / 2 - 1, r / 2);
    ctx.fill();
  }
}
