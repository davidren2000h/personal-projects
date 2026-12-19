// ============================================================
// Power-Up entity
// ============================================================
import { POWERUP_TYPES, POWERUP_DURATION, TILE_SIZE } from './constants.js';

let powerUpIdCounter = 0;

const ALL_TYPES = Object.values(POWERUP_TYPES);

export class PowerUp {
    constructor(col, row) {
        this.id = powerUpIdCounter++;
        this.col = col;
        this.row = row;
        this.x = col * TILE_SIZE + TILE_SIZE / 2;
        this.y = row * TILE_SIZE + TILE_SIZE / 2;
        this.type = ALL_TYPES[Math.floor(Math.random() * ALL_TYPES.length)];
        this.timer = POWERUP_DURATION;
        this.active = true;
        this.blinkTimer = 0;
    }

    update() {
        if (!this.active) return;
        this.timer--;
        this.blinkTimer++;
        if (this.timer <= 0) {
            this.active = false;
        }
    }

    /**
     * Check if a tank can pick up this power-up
     */
    collidesWithTank(tank) {
        if (!this.active || !tank.active) return false;
        const hs = TILE_SIZE / 2;
        return Math.abs(this.x - tank.x) < hs &&
               Math.abs(this.y - tank.y) < hs;
    }

    get isBlinking() {
        // Blink when about to expire
        if (this.timer < 120) {
            return Math.floor(this.blinkTimer / 8) % 2 === 0;
        }
        return true; // always visible when not expiring
    }
}
